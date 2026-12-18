import { and, desc, eq, ilike } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { Router, type IRouter, type NextFunction, type Request, type Response } from "express";
import { db, bloodRequestsTable, donationsTable, donorResponsesTable, donorsTable, emergencyAlertsTable } from "@workspace/db";
import {
  CheckEligibilityBody,
  CheckEligibilityResponse,
  CompleteDonationParams,
  CompleteDonationResponse,
  CreateBloodRequestBody,
  CreateBloodRequestResponse,
  CreateDonorBody,
  CreateDonorResponse,
  GetAdminOverviewResponse,
  GetBloodRequestParams,
  GetBloodRequestResponse,
  GetDashboardResponse,
  GetDonorParams,
  GetDonorResponse,
  ListAlertsResponse,
  ListBloodRequestsQueryParams,
  ListBloodRequestsResponse,
  ListDonorsQueryParams,
  ListDonorsResponse,
  RespondToBloodRequestBody,
  RespondToBloodRequestParams,
  RespondToBloodRequestResponse,
  UpdateDonorBody,
  UpdateDonorParams,
  UpdateDonorResponse,
} from "@workspace/api-zod";
import { checkDonorEligibility } from "../services/eligibility";
import { classifyEmergency, detectDuplicateRequest, donorRecommendationReason } from "../services/ai";
import { ensureDemoData } from "../services/demo-data";
import { explainDonorMatch, rankDonors, type RankedDonor } from "../services/matching";
import { ensureMatchRoom } from "./match-rooms";

const router: IRouter = Router();
const DISCLAIMER = "Screening guidance only. Final eligibility is determined by qualified blood-bank or medical staff.";

function dateOnly(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value === "string") return value.slice(0, 10);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return null;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return "Contact available after acceptance";
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} XXX ${digits.slice(-4)}`;
}

function requestCode(): string {
  const suffix = String(Date.now()).slice(-6);
  return `SL-BLD-${new Date().getFullYear()}-${suffix}`;
}

function donorView(donor: typeof donorsTable.$inferSelect, ranked?: Partial<RankedDonor>) {
  return {
    id: donor.id,
    name: donor.name,
    phone: maskPhone(donor.phone),
    email: null,
    city: donor.city,
    province: donor.province,
    area: donor.area,
    bloodGroup: donor.bloodGroup,
    gender: donor.gender,
    age: donor.age,
    lastDonationDate: donor.lastDonationDate,
    preferredContact: donor.preferredContact,
    availableForEmergency: donor.availableForEmergency,
    verificationStatus: donor.verificationStatus,
    verificationDate: donor.verificationDate,
    eligibilityStatus: donor.eligibilityStatus,
    eligibilityReason: donor.eligibilityReason,
    matchScore: ranked?.matchScore ?? 0,
    totalDonations: donor.totalDonations,
    emergencyDonations: donor.emergencyDonations,
    distanceKm: ranked?.distanceKm ?? 0,
    responseRate: donor.responseRate,
  };
}

async function donorsForRequest(request: typeof bloodRequestsTable.$inferSelect): Promise<ReturnType<typeof donorView>[]> {
  const donors = await db.select().from(donorsTable);
  const ranked = rankDonors(request, donors);
  return ranked.map((donor) => donorView(donor, donor));
}

function aiPriorityView(level: string, reason: string) {
  return { level: level as "CRITICAL" | "URGENT" | "NORMAL", reason };
}

function countBy<T>(rows: T[], key: (row: T) => string) {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(key(row), (counts.get(key(row)) ?? 0) + 1);
  return [...counts.entries()].map(([value, count]) => ({ value, count }));
}

function requireSignedIn(req: Request, res: Response, next: NextFunction): void {
  if (!getAuth(req).userId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  next();
}

async function getCurrentDonor(req: Request) {
  const userId = getAuth(req).userId;
  if (!userId) return null;
  const [donor] = await db.select().from(donorsTable).where(eq(donorsTable.clerkUserId, userId)).limit(1);
  return donor ?? null;
}

async function requestView(request: typeof bloodRequestsTable.$inferSelect) {
  return {
    id: request.id,
    requestId: request.requestCode,
    patientName: request.patientName,
    bloodGroup: request.bloodGroup,
    units: request.units,
    hospitalName: request.hospitalName,
    city: request.city,
    area: request.area,
    emergencyLevel: request.emergencyLevel,
    requiredBy: request.requiredBy,
    attendantName: request.attendantName,
    attendantPhone: maskPhone(request.attendantPhone),
    notes: request.notes,
    status: request.status,
    createdAt: request.createdAt,
    priorityScore: request.priorityScore,
    aiPriority: aiPriorityView(request.aiPriority, request.aiPriorityReason),
    matches: await donorsForRequest(request),
  };
}

router.get("/dashboard", requireSignedIn, async (req, res): Promise<void> => {
  await ensureDemoData();
  const donor = await getCurrentDonor(req);
  if (!donor) {
    res.status(404).json({ error: "No donor profile found. Complete donor registration first." });
    return;
  }
  const donations = await db.select().from(donationsTable).where(eq(donationsTable.donorId, donor.id)).orderBy(desc(donationsTable.date));
  const alerts = await db.select().from(emergencyAlertsTable).where(eq(emergencyAlertsTable.donorId, donor.id)).orderBy(desc(emergencyAlertsTable.createdAt));
  const requestRows = await Promise.all((await db.select().from(bloodRequestsTable).orderBy(desc(bloodRequestsTable.createdAt)).limit(4)).map(requestView));
  const donorAlerts = await Promise.all(alerts.slice(0, 5).map(async (alert) => {
    const [request] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, alert.requestId)).limit(1);
    return {
      id: alert.id, requestId: alert.requestId, requestCode: alert.requestCode, title: alert.title, message: alert.message,
      status: alert.status, createdAt: alert.createdAt, donor: donorView(donor), hospitalName: request?.hospitalName ?? "Hospital",
      city: request?.city ?? donor.city, bloodGroup: request?.bloodGroup ?? donor.bloodGroup, units: request?.units ?? 1,
      emergencyLevel: request?.emergencyLevel ?? "URGENT",
    };
  }));
  res.json(GetDashboardResponse.parse({
    donor: donorView(donor),
    stats: {
      totalDonations: donor.totalDonations,
      emergencyDonations: donor.emergencyDonations,
      currentEligibility: donor.eligibilityStatus,
      lastDonation: donor.lastDonationDate,
    },
    alerts: donorAlerts,
    upcoming: donations.slice(0, 4).map((donation) => ({
      id: donation.id, requestId: donation.requestId, date: donation.date, hospitalName: donation.hospitalName,
      bloodGroup: donation.bloodGroup, units: donation.units, status: donation.status, emergency: donation.emergency,
    })),
  }));
});

router.get("/admin/overview", requireSignedIn, async (_req, res): Promise<void> => {
  await ensureDemoData();
  const donors = await db.select().from(donorsTable);
  const requests = await db.select().from(bloodRequestsTable);
  const donations = await db.select().from(donationsTable);
  const alerts = await db.select().from(emergencyAlertsTable).orderBy(desc(emergencyAlertsTable.createdAt)).limit(5);
  const cityCounts = countBy(donors, (donor) => donor.city).map(({ value, count }) => ({ city: value, count }));
  const groupCounts = countBy(donors.filter((donor) => donor.availableForEmergency), (donor) => donor.bloodGroup)
    .map(({ value, count }) => ({ bloodGroup: value, count }));
  const recentAlerts = await Promise.all(alerts.map(async (alert) => {
    const [donor] = await db.select().from(donorsTable).where(eq(donorsTable.id, alert.donorId)).limit(1);
    const [request] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, alert.requestId)).limit(1);
    return {
      id: alert.id, requestId: alert.requestId, requestCode: alert.requestCode, title: alert.title, message: alert.message,
      status: alert.status, createdAt: alert.createdAt, donor: donorView(donor ?? donors[0]), hospitalName: request?.hospitalName ?? "Hospital",
      city: request?.city ?? "Pakistan", bloodGroup: request?.bloodGroup ?? "O+", units: request?.units ?? 1,
      emergencyLevel: request?.emergencyLevel ?? "URGENT",
    };
  }));
  res.json(GetAdminOverviewResponse.parse({
    totalDonors: donors.length,
    verifiedDonors: donors.filter((donor) => donor.verificationStatus !== "Unverified").length,
    activeRequests: requests.filter((request) => !["COMPLETED", "CANCELLED"].includes(request.status)).length,
    criticalRequests: requests.filter((request) => request.emergencyLevel === "CRITICAL" && !["COMPLETED", "CANCELLED"].includes(request.status)).length,
    successfulMatches: requests.filter((request) => ["ACCEPTED", "COMPLETED"].includes(request.status)).length,
    pendingRequests: requests.filter((request) => request.status === "PENDING").length,
    donationsCompleted: donations.filter((donation) => donation.status === "COMPLETED").length,
    donorsByCity: cityCounts,
    bloodGroupAvailability: groupCounts,
    recentAlerts,
  }));
});

router.get("/donors", async (req, res): Promise<void> => {
  await ensureDemoData();
  const parsed = ListDonorsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const conditions = [];
  if (parsed.data.bloodGroup) conditions.push(eq(donorsTable.bloodGroup, parsed.data.bloodGroup));
  if (parsed.data.city) conditions.push(ilike(donorsTable.city, parsed.data.city));
  if (parsed.data.available !== undefined) conditions.push(eq(donorsTable.availableForEmergency, parsed.data.available));
  const donors = await db.select().from(donorsTable).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(donorsTable.createdAt));
  res.json(ListDonorsResponse.parse(donors.map((donor) => donorView(donor))));
});

router.post("/donors", requireSignedIn, async (req, res): Promise<void> => {
  const clerkUserId = getAuth(req).userId;
  if (!clerkUserId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const [existingDonor] = await db.select({ id: donorsTable.id }).from(donorsTable)
    .where(eq(donorsTable.clerkUserId, clerkUserId)).limit(1);
  if (existingDonor) {
    res.status(409).json({ error: "A donor profile already exists for this account." });
    return;
  }
  const parsed = CreateDonorBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const eligibility = checkDonorEligibility({
    age: parsed.data.age,
    lastDonationDate: dateOnly(parsed.data.lastDonationDate),
    gender: parsed.data.gender,
  });
  const [donor] = await db.insert(donorsTable).values({
    clerkUserId,
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email ?? null,
    city: parsed.data.city,
    province: parsed.data.province,
    area: parsed.data.area,
    bloodGroup: parsed.data.bloodGroup,
    gender: parsed.data.gender ?? null,
    age: parsed.data.age,
    dateOfBirth: dateOnly(parsed.data.dateOfBirth),
    lastDonationDate: dateOnly(parsed.data.lastDonationDate),
    preferredContact: parsed.data.preferredContact,
    availableForEmergency: parsed.data.availableForEmergency,
    eligibilityStatus: eligibility.status,
    eligibilityReason: eligibility.reason,
  }).returning();
  res.status(201).json(CreateDonorResponse.parse(donorView(donor)));
});

router.post("/eligibility/check", async (req, res): Promise<void> => {
  const parsed = CheckEligibilityBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  res.json(CheckEligibilityResponse.parse(checkDonorEligibility({
    age: parsed.data.age,
    lastDonationDate: dateOnly(parsed.data.lastDonationDate),
    gender: parsed.data.gender,
  })));
});

router.get("/donors/me", requireSignedIn, async (req, res): Promise<void> => {
  const donor = await getCurrentDonor(req);
  if (!donor) {
    res.status(404).json({ error: "No donor profile found. Complete donor registration first." });
    return;
  }
  res.json(GetDonorResponse.parse(donorView(donor)));
});

router.get("/donors/:donorId", async (req, res): Promise<void> => {
  const params = GetDonorParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [donor] = await db.select().from(donorsTable).where(eq(donorsTable.id, params.data.donorId)).limit(1);
  if (!donor) { res.status(404).json({ error: "Donor not found" }); return; }
  res.json(GetDonorResponse.parse(donorView(donor)));
});

router.patch("/donors/:donorId", requireSignedIn, async (req, res): Promise<void> => {
  const clerkUserId = getAuth(req).userId;
  if (!clerkUserId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const params = UpdateDonorParams.safeParse(req.params);
  const parsed = UpdateDonorBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [donor] = await db.update(donorsTable).set({
    ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
    ...(parsed.data.email !== undefined ? { email: parsed.data.email } : {}),
    ...(parsed.data.city !== undefined ? { city: parsed.data.city } : {}),
    ...(parsed.data.province !== undefined ? { province: parsed.data.province } : {}),
    ...(parsed.data.area !== undefined ? { area: parsed.data.area } : {}),
    ...(parsed.data.preferredContact !== undefined ? { preferredContact: parsed.data.preferredContact } : {}),
    ...(parsed.data.availableForEmergency !== undefined ? { availableForEmergency: parsed.data.availableForEmergency } : {}),
    ...(parsed.data.lastDonationDate !== undefined ? { lastDonationDate: dateOnly(parsed.data.lastDonationDate) } : {}),
  }).where(and(
    eq(donorsTable.id, params.data.donorId),
    eq(donorsTable.clerkUserId, clerkUserId),
  )).returning();
  if (!donor) { res.status(404).json({ error: "Donor not found" }); return; }
  res.json(UpdateDonorResponse.parse(donorView(donor)));
});

router.get("/requests", async (req, res): Promise<void> => {
  await ensureDemoData();
  const parsed = ListBloodRequestsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const conditions = [];
  if (parsed.data.city) conditions.push(ilike(bloodRequestsTable.city, parsed.data.city));
  if (parsed.data.emergencyLevel) conditions.push(eq(bloodRequestsTable.emergencyLevel, parsed.data.emergencyLevel));
  const requests = await db.select().from(bloodRequestsTable).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(bloodRequestsTable.createdAt));
  res.json(ListBloodRequestsResponse.parse(await Promise.all(requests.map(requestView))));
});

router.post("/requests", requireSignedIn, async (req, res): Promise<void> => {
  const requesterClerkUserId = getAuth(req).userId;
  if (!requesterClerkUserId) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const parsed = CreateBloodRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const duplicateRows = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.city, parsed.data.city));
  const duplicateWarning = detectDuplicateRequest(parsed.data.patientName, parsed.data.hospitalName, parsed.data.city, parsed.data.requiredBy.toISOString(), duplicateRows);
  const aiPriority = classifyEmergency({
    emergencyLevel: parsed.data.emergencyLevel,
    units: parsed.data.units,
    requiredBy: parsed.data.requiredBy.toISOString(),
    notes: parsed.data.notes,
  });
  const priorityScore = aiPriority.level === "CRITICAL" ? 100 : aiPriority.level === "URGENT" ? 70 : 40;
  const [request] = await db.insert(bloodRequestsTable).values({
    requesterClerkUserId,
    requestCode: requestCode(),
    patientName: parsed.data.patientName,
    bloodGroup: parsed.data.bloodGroup,
    units: parsed.data.units,
    hospitalName: parsed.data.hospitalName,
    city: parsed.data.city,
    area: parsed.data.area,
    emergencyLevel: parsed.data.emergencyLevel,
    requiredBy: parsed.data.requiredBy,
    attendantName: parsed.data.attendantName,
    attendantPhone: parsed.data.attendantPhone,
    notes: duplicateWarning ? `${parsed.data.notes ?? ""}\n${duplicateWarning}`.trim() : parsed.data.notes ?? null,
    status: "PENDING",
    priorityScore,
    aiPriority: aiPriority.level,
    aiPriorityReason: aiPriority.reason,
  }).returning();
  const matches = await donorsForRequest(request);
  if (matches.length) {
    await db.update(bloodRequestsTable).set({ status: "MATCHED" }).where(eq(bloodRequestsTable.id, request.id));
  }
  if (parsed.data.emergencyLevel === "CRITICAL") {
    const ranked = await db.select().from(donorsTable);
    const selected = rankDonors(request, ranked).slice(0, 5);
    if (selected.length) {
      await db.insert(emergencyAlertsTable).values(selected.map((donor) => ({
        requestId: request.id,
        donorId: donor.id,
        requestCode: request.requestCode,
        title: `Critical ${request.bloodGroup} blood request`,
        message: explainDonorMatch(donor, request),
        status: "SENT",
      })));
    }
  }
  const [fresh] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, request.id)).limit(1);
  res.status(201).json(CreateBloodRequestResponse.parse(await requestView(fresh ?? request)));
});

router.get("/requests/:requestId", async (req, res): Promise<void> => {
  const params = GetBloodRequestParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [request] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, params.data.requestId)).limit(1);
  if (!request) { res.status(404).json({ error: "Blood request not found" }); return; }
  res.json(GetBloodRequestResponse.parse(await requestView(request)));
});

router.get("/alerts", requireSignedIn, async (req, res): Promise<void> => {
  await ensureDemoData();
  const donor = await getCurrentDonor(req);
  if (!donor) {
    res.status(404).json({ error: "No donor profile found. Complete donor registration first." });
    return;
  }
  const alerts = await db.select().from(emergencyAlertsTable)
    .where(eq(emergencyAlertsTable.donorId, donor.id))
    .orderBy(desc(emergencyAlertsTable.createdAt));
  const rows = await Promise.all(alerts.map(async (alert) => {
    const [request] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, alert.requestId)).limit(1);
    const [donor] = await db.select().from(donorsTable).where(eq(donorsTable.id, alert.donorId)).limit(1);
    return {
      id: alert.id, requestId: alert.requestId, requestCode: alert.requestCode, title: alert.title, message: alert.message,
      status: alert.status, createdAt: alert.createdAt, donor: donorView(donor), hospitalName: request?.hospitalName ?? "Hospital",
      city: request?.city ?? "Pakistan", bloodGroup: request?.bloodGroup ?? "O+", units: request?.units ?? 1, emergencyLevel: request?.emergencyLevel ?? "CRITICAL",
    };
  }));
  res.json(ListAlertsResponse.parse(rows));
});

router.post("/requests/:requestId/respond", requireSignedIn, async (req, res): Promise<void> => {
  const params = RespondToBloodRequestParams.safeParse(req.params);
  const parsed = RespondToBloodRequestBody.safeParse(req.body);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const currentDonor = await getCurrentDonor(req);
  if (!currentDonor) {
    res.status(404).json({ error: "No donor profile found. Complete donor registration first." });
    return;
  }
  const [alert] = await db.select().from(emergencyAlertsTable).where(and(
    eq(emergencyAlertsTable.requestId, params.data.requestId),
    eq(emergencyAlertsTable.donorId, currentDonor.id),
  )).orderBy(desc(emergencyAlertsTable.createdAt)).limit(1);
  if (!alert) { res.status(404).json({ error: "Emergency alert not found" }); return; }
  await db.update(emergencyAlertsTable).set({ status: parsed.data.status }).where(eq(emergencyAlertsTable.id, alert.id));
  await db.insert(donorResponsesTable).values({ requestId: alert.requestId, donorId: alert.donorId, status: parsed.data.status });
  if (parsed.data.status === "ACCEPTED") {
    await db.update(bloodRequestsTable).set({ status: "ACCEPTED" }).where(eq(bloodRequestsTable.id, alert.requestId));
    await ensureMatchRoom(alert.requestId, alert.donorId);
  }
  const [request] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, alert.requestId)).limit(1);
  const [donorRow] = await db.select().from(donorsTable).where(eq(donorsTable.id, alert.donorId)).limit(1);
  const [updated] = await db.select().from(emergencyAlertsTable).where(eq(emergencyAlertsTable.id, alert.id)).limit(1);
  res.json(RespondToBloodRequestResponse.parse({
    id: updated.id, requestId: updated.requestId, requestCode: updated.requestCode, title: updated.title, message: updated.message,
    status: updated.status, createdAt: updated.createdAt, donor: donorView(donorRow), hospitalName: request?.hospitalName ?? "Hospital",
    city: request?.city ?? donorRow.city, bloodGroup: request?.bloodGroup ?? donorRow.bloodGroup, units: request?.units ?? 1, emergencyLevel: request?.emergencyLevel ?? "URGENT",
  }));
});

router.post("/requests/:requestId/complete", requireSignedIn, async (req, res): Promise<void> => {
  const params = CompleteDonationParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const currentDonor = await getCurrentDonor(req);
  if (!currentDonor) {
    res.status(404).json({ error: "No donor profile found. Complete donor registration first." });
    return;
  }
  const [request] = await db.select().from(bloodRequestsTable).where(eq(bloodRequestsTable.id, params.data.requestId)).limit(1);
  const [alert] = await db.select().from(emergencyAlertsTable).where(and(
    eq(emergencyAlertsTable.requestId, params.data.requestId),
    eq(emergencyAlertsTable.donorId, currentDonor.id),
  )).orderBy(desc(emergencyAlertsTable.createdAt)).limit(1);
  if (!request || !alert) { res.status(404).json({ error: "Accepted request not found" }); return; }
  const [donation] = await db.insert(donationsTable).values({
    requestId: request.id,
    donorId: alert.donorId,
    date: new Date().toISOString().slice(0, 10),
    hospitalName: request.hospitalName,
    bloodGroup: request.bloodGroup,
    units: request.units,
    status: "COMPLETED",
    emergency: request.emergencyLevel === "CRITICAL",
  }).returning();
  await db.update(bloodRequestsTable).set({ status: "COMPLETED" }).where(eq(bloodRequestsTable.id, request.id));
  await db.update(emergencyAlertsTable).set({ status: "COMPLETED" }).where(eq(emergencyAlertsTable.id, alert.id));
  const [donorRow] = await db.select().from(donorsTable).where(eq(donorsTable.id, alert.donorId)).limit(1);
  if (donorRow) {
    await db.update(donorsTable).set({
      totalDonations: donorRow.totalDonations + 1,
      emergencyDonations: donorRow.emergencyDonations + (request.emergencyLevel === "CRITICAL" ? 1 : 0),
      lastDonationDate: donation.date,
    }).where(eq(donorsTable.id, donorRow.id));
  }
  res.json(CompleteDonationResponse.parse({
    id: donation.id, requestId: donation.requestId, date: donation.date, hospitalName: donation.hospitalName,
    bloodGroup: donation.bloodGroup, units: donation.units, status: donation.status, emergency: donation.emergency,
  }));
});

export default router;
