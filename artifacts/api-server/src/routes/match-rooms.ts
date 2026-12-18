import { and, asc, eq, gt, isNull, lt, or } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import {
  db,
  bloodRequestsTable,
  donorsTable,
  matchContactSharesTable,
  matchLocationSharesTable,
  matchMessagesTable,
  matchRoomsTable,
} from "@workspace/db";
import {
  GetMatchRoomParams,
  GetMatchRoomResponse,
  ListMatchRoomsResponse,
  ListMatchMessagesParams,
  ListMatchMessagesResponse,
  SendMatchMessageBody,
  SendMatchMessageParams,
  SendMatchMessageResponse,
  ShareMatchContactBody,
  ShareMatchContactParams,
  ShareMatchContactResponse,
  ShareMatchLocationBody,
  ShareMatchLocationParams,
  ShareMatchLocationResponse,
  RevokeMatchContactParams,
  StopMatchLocationParams,
} from "@workspace/api-zod";

const router: IRouter = Router();
type MatchRole = "DONOR" | "REQUESTER";
type RoomEvent = "message_created" | "contact_shared" | "contact_revoked" | "location_updated" | "location_stopped";
type RoomSubscriber = (event: RoomEvent, payload: unknown) => void;

const subscribers = new Map<string, Set<RoomSubscriber>>();

function requireSignedIn(req: Request, res: Response, next: NextFunction): void {
  if (!getAuth(req).userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

function roleForUser(room: typeof matchRoomsTable.$inferSelect, userId: string): MatchRole {
  return room.donorClerkUserId === userId ? "DONOR" : "REQUESTER";
}

function broadcast(roomId: string, event: RoomEvent, payload: unknown): void {
  subscribers.get(roomId)?.forEach((subscriber) => subscriber(event, payload));
}

function subscribe(roomId: string, subscriber: RoomSubscriber): () => void {
  const roomSubscribers = subscribers.get(roomId) ?? new Set<RoomSubscriber>();
  roomSubscribers.add(subscriber);
  subscribers.set(roomId, roomSubscribers);
  return () => {
    roomSubscribers.delete(subscriber);
    if (!roomSubscribers.size) subscribers.delete(roomId);
  };
}

function iso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

async function expireLocations(roomId: string): Promise<void> {
  await db.update(matchLocationSharesTable)
    .set({ revokedAt: new Date(), updatedAt: new Date() })
    .where(and(
      eq(matchLocationSharesTable.roomId, roomId),
      isNull(matchLocationSharesTable.revokedAt),
      lt(matchLocationSharesTable.expiresAt, new Date()),
    ));
}

async function getRoomForUser(roomId: string, userId: string) {
  const [room] = await db.select().from(matchRoomsTable).where(and(
    eq(matchRoomsTable.id, roomId),
    or(
      eq(matchRoomsTable.requesterClerkUserId, userId),
      eq(matchRoomsTable.donorClerkUserId, userId),
    ),
  )).limit(1);
  if (!room) return null;

  const [request] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, room.requestId)).limit(1);
  const [donor] = await db.select().from(donorsTable).where(eq(donorsTable.id, room.donorId)).limit(1);
  if (!request || !donor) return null;

  await expireLocations(room.id);
  const role = roleForUser(room, userId);
  const counterpart = role === "REQUESTER"
    ? { name: donor.name, role: "DONOR" as const, city: donor.city }
    : { name: request.attendantName, role: "REQUESTER" as const, city: request.city };

  const messages = await db.select().from(matchMessagesTable)
    .where(eq(matchMessagesTable.roomId, room.id))
    .orderBy(asc(matchMessagesTable.sentAt))
    .limit(200);
  const contacts = await db.select().from(matchContactSharesTable)
    .where(and(eq(matchContactSharesTable.roomId, room.id), isNull(matchContactSharesTable.revokedAt)))
    .orderBy(asc(matchContactSharesTable.createdAt));
  const locations = await db.select().from(matchLocationSharesTable)
    .where(and(
      eq(matchLocationSharesTable.roomId, room.id),
      isNull(matchLocationSharesTable.revokedAt),
      gt(matchLocationSharesTable.expiresAt, new Date()),
    ));
  const lastMessage = messages.at(-1);

  const base = {
    id: room.id,
    requestId: request.id,
    requestCode: request.requestCode,
    patientName: request.patientName,
    bloodGroup: request.bloodGroup,
    units: request.units,
    hospitalName: request.hospitalName,
    city: request.city,
    area: request.area,
    emergencyLevel: request.emergencyLevel,
    requiredBy: request.requiredBy,
    status: room.status,
    role,
    counterpart,
    lastMessageAt: lastMessage?.sentAt ?? null,
    createdAt: room.createdAt,
  };

  return {
    room,
    request,
    donor,
    role,
    base,
    messages: messages.map((message) => ({
      id: message.id,
      roomId: message.roomId,
      senderRole: roleForUser(room, message.senderClerkUserId),
      body: message.body,
      createdAt: message.sentAt,
    })),
    contacts: contacts.map((contact) => ({
      id: contact.id,
      type: contact.contactType,
      value: contact.contactValue,
      sharedByRole: roleForUser(room, contact.sharedByClerkUserId),
      createdAt: contact.createdAt,
    })),
    locations: locations.map((location) => ({
      id: location.id,
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy,
      expiresAt: location.expiresAt,
      sharedByRole: roleForUser(room, location.sharedByClerkUserId),
      updatedAt: location.updatedAt,
    })),
  };
}

export async function ensureMatchRoom(requestId: string, donorId: string) {
  const [request] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, requestId)).limit(1);
  const [donor] = await db.select().from(donorsTable).where(eq(donorsTable.id, donorId)).limit(1);
  if (!request?.requesterClerkUserId || !donor?.clerkUserId) return null;

  const [existing] = await db.select().from(matchRoomsTable).where(and(
    eq(matchRoomsTable.requestId, requestId),
    eq(matchRoomsTable.donorId, donorId),
  )).limit(1);
  if (existing) return existing;

  const [created] = await db.insert(matchRoomsTable).values({
    requestId,
    donorId,
    requesterClerkUserId: request.requesterClerkUserId,
    donorClerkUserId: donor.clerkUserId,
    status: "ACTIVE",
  }).onConflictDoNothing({
    target: [matchRoomsTable.requestId, matchRoomsTable.donorId],
  }).returning();
  if (created) return created;
  const [raced] = await db.select().from(matchRoomsTable).where(and(
    eq(matchRoomsTable.requestId, requestId),
    eq(matchRoomsTable.donorId, donorId),
  )).limit(1);
  return raced ?? null;
}

router.get("/match-rooms", requireSignedIn, async (req, res): Promise<void> => {
  const userId = getAuth(req).userId;
  if (!userId) return;
  const rooms = await db.select().from(matchRoomsTable).where(and(
    or(eq(matchRoomsTable.requesterClerkUserId, userId), eq(matchRoomsTable.donorClerkUserId, userId)),
    eq(matchRoomsTable.status, "ACTIVE"),
  ));
  const views = await Promise.all(rooms.map(async (room) => {
    const view = await getRoomForUser(room.id, userId);
    return view?.base ?? null;
  }));
  res.json(ListMatchRoomsResponse.parse(views.filter(Boolean)));
});

router.get("/match-rooms/:roomId", requireSignedIn, async (req, res): Promise<void> => {
  const params = GetMatchRoomParams.safeParse(req.params);
  const userId = getAuth(req).userId;
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  if (!userId) { res.status(401).json({ error: "Authentication required" }); return; }
  const view = await getRoomForUser(params.data.roomId, userId);
  if (!view) { res.status(404).json({ error: "Match room not found" }); return; }
  res.json(GetMatchRoomResponse.parse({
    ...view.base,
    messages: view.messages,
    contacts: view.contacts,
    locations: view.locations,
  }));
});

router.get("/match-rooms/:roomId/messages", requireSignedIn, async (req, res): Promise<void> => {
  const params = ListMatchMessagesParams.safeParse(req.params);
  const userId = getAuth(req).userId;
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  if (!userId) { res.status(401).json({ error: "Authentication required" }); return; }
  const view = await getRoomForUser(params.data.roomId, userId);
  if (!view) { res.status(404).json({ error: "Match room not found" }); return; }
  res.json(ListMatchMessagesResponse.parse(view.messages));
});

router.post("/match-rooms/:roomId/messages", requireSignedIn, async (req, res): Promise<void> => {
  const params = SendMatchMessageParams.safeParse(req.params);
  const parsed = SendMatchMessageBody.safeParse(req.body);
  const userId = getAuth(req).userId;
  if (!params.success || !parsed.success) {
    const error = params.success ? parsed.error?.message : params.error.message;
    res.status(400).json({ error: error ?? "Invalid request" });
    return;
  }
  if (!userId) { res.status(401).json({ error: "Authentication required" }); return; }
  const view = await getRoomForUser(params.data.roomId, userId);
  if (!view) { res.status(404).json({ error: "Match room not found" }); return; }
  const body = parsed.data.body.trim();
  if (!body) { res.status(400).json({ error: "Message cannot be empty" }); return; }
  const [message] = await db.insert(matchMessagesTable).values({
    roomId: view.room.id,
    senderClerkUserId: userId,
    body,
  }).returning();
  if (!message) { res.status(500).json({ error: "Message could not be saved" }); return; }
  const response = {
    id: message.id,
    roomId: message.roomId,
    senderRole: view.role,
    body: message.body,
    createdAt: message.sentAt,
  };
  broadcast(view.room.id, "message_created", response);
  res.status(201).json(SendMatchMessageResponse.parse(response));
});

router.get("/match-rooms/:roomId/events", requireSignedIn, async (req, res): Promise<void> => {
  const params = GetMatchRoomParams.safeParse(req.params);
  const userId = getAuth(req).userId;
  if (!params.success) { res.status(400).end(); return; }
  if (!userId) { res.status(401).end(); return; }
  const view = await getRoomForUser(params.data.roomId, userId);
  if (!view) { res.status(404).end(); return; }

  res.status(200);
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();
  res.write(`event: ready\ndata: ${JSON.stringify({ roomId: view.room.id })}\n\n`);

  const send = (event: RoomEvent, payload: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
  };
  const unsubscribe = subscribe(view.room.id, send);
  const heartbeat = setInterval(() => res.write(": keep-alive\n\n"), 25000);
  req.on("close", () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
});

router.post("/match-rooms/:roomId/contacts", requireSignedIn, async (req, res): Promise<void> => {
  const params = ShareMatchContactParams.safeParse(req.params);
  const parsed = ShareMatchContactBody.safeParse(req.body);
  const userId = getAuth(req).userId;
  if (!params.success || !parsed.success) {
    const error = params.success ? parsed.error?.message : params.error.message;
    res.status(400).json({ error: error ?? "Invalid request" });
    return;
  }
  if (!userId) { res.status(401).json({ error: "Authentication required" }); return; }
  const view = await getRoomForUser(params.data.roomId, userId);
  if (!view) { res.status(404).json({ error: "Match room not found" }); return; }
  const contactValue = view.role === "DONOR" ? view.donor.phone : view.request.attendantPhone;
  await db.update(matchContactSharesTable).set({ revokedAt: new Date(), updatedAt: new Date() }).where(and(
    eq(matchContactSharesTable.roomId, view.room.id),
    eq(matchContactSharesTable.sharedByClerkUserId, userId),
    eq(matchContactSharesTable.contactType, parsed.data.type),
    isNull(matchContactSharesTable.revokedAt),
  ));
  const [contact] = await db.insert(matchContactSharesTable).values({
    roomId: view.room.id,
    sharedByClerkUserId: userId,
    contactType: parsed.data.type,
    contactValue,
  }).returning();
  if (!contact) { res.status(500).json({ error: "Contact could not be shared" }); return; }
  const response = {
    id: contact.id,
    type: contact.contactType,
    value: contact.contactValue,
    sharedByRole: view.role,
    createdAt: contact.createdAt,
  };
  broadcast(view.room.id, "contact_shared", response);
  res.status(201).json(ShareMatchContactResponse.parse(response));
});

router.delete("/match-rooms/:roomId/contacts/:shareId", requireSignedIn, async (req, res): Promise<void> => {
  const params = RevokeMatchContactParams.safeParse(req.params);
  const userId = getAuth(req).userId;
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  if (!userId) { res.status(401).json({ error: "Authentication required" }); return; }
  const view = await getRoomForUser(params.data.roomId, userId);
  if (!view) { res.status(404).json({ error: "Match room not found" }); return; }
  const [updated] = await db.update(matchContactSharesTable)
    .set({ revokedAt: new Date(), updatedAt: new Date() })
    .where(and(
      eq(matchContactSharesTable.id, params.data.shareId),
      eq(matchContactSharesTable.roomId, view.room.id),
      eq(matchContactSharesTable.sharedByClerkUserId, userId),
      isNull(matchContactSharesTable.revokedAt),
    ))
    .returning();
  if (!updated) { res.status(404).json({ error: "Active contact share not found" }); return; }
  broadcast(view.room.id, "contact_revoked", { id: updated.id });
  res.status(204).end();
});

router.post("/match-rooms/:roomId/location", requireSignedIn, async (req, res): Promise<void> => {
  const params = ShareMatchLocationParams.safeParse(req.params);
  const parsed = ShareMatchLocationBody.safeParse(req.body);
  const userId = getAuth(req).userId;
  if (!params.success || !parsed.success) {
    const error = params.success ? parsed.error?.message : params.error.message;
    res.status(400).json({ error: error ?? "Invalid request" });
    return;
  }
  if (!userId) { res.status(401).json({ error: "Authentication required" }); return; }
  const view = await getRoomForUser(params.data.roomId, userId);
  if (!view) { res.status(404).json({ error: "Match room not found" }); return; }
  const expiresAt = new Date(Date.now() + parsed.data.expiresInMinutes * 60_000);
  const [location] = await db.insert(matchLocationSharesTable).values({
    roomId: view.room.id,
    sharedByClerkUserId: userId,
    latitude: parsed.data.latitude,
    longitude: parsed.data.longitude,
    accuracy: parsed.data.accuracy ?? null,
    expiresAt,
    revokedAt: null,
  }).onConflictDoUpdate({
    target: [matchLocationSharesTable.roomId, matchLocationSharesTable.sharedByClerkUserId],
    set: {
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      accuracy: parsed.data.accuracy ?? null,
      expiresAt,
      revokedAt: null,
      updatedAt: new Date(),
    },
  }).returning();
  if (!location) { res.status(500).json({ error: "Location could not be shared" }); return; }
  const response = {
    id: location.id,
    latitude: location.latitude,
    longitude: location.longitude,
    accuracy: location.accuracy,
    expiresAt: location.expiresAt,
    sharedByRole: view.role,
    updatedAt: location.updatedAt,
  };
  broadcast(view.room.id, "location_updated", response);
  res.json(ShareMatchLocationResponse.parse(response));
});

router.delete("/match-rooms/:roomId/location", requireSignedIn, async (req, res): Promise<void> => {
  const params = StopMatchLocationParams.safeParse(req.params);
  const userId = getAuth(req).userId;
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  if (!userId) { res.status(401).json({ error: "Authentication required" }); return; }
  const view = await getRoomForUser(params.data.roomId, userId);
  if (!view) { res.status(404).json({ error: "Match room not found" }); return; }
  const [updated] = await db.update(matchLocationSharesTable)
    .set({ revokedAt: new Date(), updatedAt: new Date() })
    .where(and(
      eq(matchLocationSharesTable.roomId, view.room.id),
      eq(matchLocationSharesTable.sharedByClerkUserId, userId),
      isNull(matchLocationSharesTable.revokedAt),
    ))
    .returning();
  if (updated) broadcast(view.room.id, "location_stopped", { id: updated.id });
  res.status(204).end();
});

export default router;