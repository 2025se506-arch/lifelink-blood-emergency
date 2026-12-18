const origin = process.env.LIFELINK_SMOKE_ORIGIN ?? "http://localhost:80";

async function request(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${origin}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

async function expectStatus(path: string, expected: number, init?: RequestInit) {
  const response = await request(path, init);
  if (response.status !== expected) {
    throw new Error(`${init?.method ?? "GET"} ${path}: expected ${expected}, received ${response.status}`);
  }
  return response;
}

async function expectJsonArray(path: string) {
  const response = await expectStatus(path, 200);
  const body: unknown = await response.json();
  if (!Array.isArray(body)) {
    throw new Error(`${path}: expected an array response`);
  }
  return body as Array<Record<string, unknown>>;
}

async function main() {
  await expectStatus("/api/healthz/database", 200);

  const requests = await expectJsonArray("/api/requests");
  const donors = await expectJsonArray("/api/donors?available=true");

  for (const donor of donors) {
    const phone = donor.phone;
    if (typeof phone === "string" && /\d{7,}/.test(phone.replace(/\D/g, "")) && !phone.includes("XXX")) {
      throw new Error("Public donor response contains an unmasked phone number");
    }
  }

  await expectStatus("/api/donors/me", 401);
  await expectStatus("/api/admin/overview", 401);
  await expectStatus("/api/donors", 401, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  await expectStatus("/api/requests", 401, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  const protectedMatchRoomPaths = [
    "/api/match-rooms",
    "/api/match-rooms/00000000-0000-0000-0000-000000000000",
    "/api/match-rooms/00000000-0000-0000-0000-000000000000/messages",
    "/api/match-rooms/00000000-0000-0000-0000-000000000000/events",
  ];
  for (const path of protectedMatchRoomPaths) {
    await expectStatus(path, 401);
  }
  await expectStatus("/api/match-rooms/00000000-0000-0000-0000-000000000000/messages", 401, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body: "unauthenticated probe" }),
  });
  await expectStatus("/api/match-rooms/00000000-0000-0000-0000-000000000000/contacts", 401, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "PHONE" }),
  });
  await expectStatus("/api/match-rooms/00000000-0000-0000-0000-000000000000/contacts/00000000-0000-0000-0000-000000000000", 401, {
    method: "DELETE",
  });
  await expectStatus("/api/match-rooms/00000000-0000-0000-0000-000000000000/location", 401, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ latitude: 24.86, longitude: 67.01, expiresInMinutes: 15 }),
  });
  await expectStatus("/api/match-rooms/00000000-0000-0000-0000-000000000000/location", 401, {
    method: "DELETE",
  });

  console.log(
    `LifeLink smoke passed: health 200, ${requests.length} public requests, ${donors.length} masked donors, protected blood + match-room actions 401`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});