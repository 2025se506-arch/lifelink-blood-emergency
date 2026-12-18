import {
  boolean,
  date,
  integer,
  index,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
};

export const donorsTable = pgTable("donors", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: text("clerk_user_id"),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  city: text("city").notNull(),
  province: text("province").notNull(),
  area: text("area").notNull(),
  bloodGroup: text("blood_group").notNull(),
  gender: text("gender"),
  age: integer("age").notNull(),
  dateOfBirth: date("date_of_birth", { mode: "string" }),
  lastDonationDate: date("last_donation_date", { mode: "string" }),
  preferredContact: text("preferred_contact").notNull().default("Phone"),
  availableForEmergency: boolean("available_for_emergency").notNull().default(true),
  verificationStatus: text("verification_status").notNull().default("Unverified"),
  verificationDate: date("verification_date", { mode: "string" }),
  eligibilityStatus: text("eligibility_status").notNull().default("Possibly Eligible"),
  eligibilityReason: text("eligibility_reason").notNull().default("Complete the screening to confirm your current status."),
  totalDonations: integer("total_donations").notNull().default(0),
  emergencyDonations: integer("emergency_donations").notNull().default(0),
  responseRate: integer("response_rate").notNull().default(0),
  ...timestamps,
});

export const bloodRequestsTable = pgTable("blood_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  requesterClerkUserId: text("requester_clerk_user_id"),
  requestCode: text("request_code").notNull().unique(),
  patientName: text("patient_name").notNull(),
  bloodGroup: text("blood_group").notNull(),
  units: integer("units").notNull(),
  hospitalName: text("hospital_name").notNull(),
  city: text("city").notNull(),
  area: text("area").notNull(),
  emergencyLevel: text("emergency_level").notNull(),
  requiredBy: timestamp("required_by", { withTimezone: true }).notNull(),
  attendantName: text("attendant_name").notNull(),
  attendantPhone: text("attendant_phone").notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("PENDING"),
  priorityScore: integer("priority_score").notNull().default(0),
  aiPriority: text("ai_priority").notNull().default("NORMAL"),
  aiPriorityReason: text("ai_priority_reason").notNull().default("Rule-based assessment pending."),
  ...timestamps,
});

export const donationsTable = pgTable("donations", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull(),
  donorId: uuid("donor_id").notNull(),
  date: date("date", { mode: "string" }).notNull(),
  hospitalName: text("hospital_name").notNull(),
  bloodGroup: text("blood_group").notNull(),
  units: integer("units").notNull(),
  status: text("status").notNull().default("COMPLETED"),
  emergency: boolean("emergency").notNull().default(true),
  ...timestamps,
});

export const emergencyAlertsTable = pgTable("emergency_alerts", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull(),
  donorId: uuid("donor_id").notNull(),
  requestCode: text("request_code").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("SENT"),
  ...timestamps,
});

export const donorResponsesTable = pgTable("donor_responses", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull(),
  donorId: uuid("donor_id").notNull(),
  status: text("status").notNull(),
  respondedAt: timestamp("responded_at", { withTimezone: true }).notNull().defaultNow(),
});

export const notificationsTable = pgTable("app_notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: text("clerk_user_id").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  link: text("link"),
  readAt: timestamp("read_at", { withTimezone: true }),
  emailStatus: text("email_status").notNull().default("PENDING"),
  ...timestamps,
}, (table) => ({
  userIndex: index("app_notifications_user_idx").on(table.clerkUserId, table.createdAt),
  unreadIndex: index("app_notifications_unread_idx").on(table.clerkUserId, table.readAt),
}));

export const matchRoomsTable = pgTable("match_rooms", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull(),
  donorId: uuid("donor_id").notNull(),
  requesterClerkUserId: text("requester_clerk_user_id").notNull(),
  donorClerkUserId: text("donor_clerk_user_id").notNull(),
  status: text("status").notNull().default("ACTIVE"),
  ...timestamps,
}, (table) => ({
  requestDonorUnique: uniqueIndex("match_rooms_request_donor_unique").on(table.requestId, table.donorId),
  requesterIndex: index("match_rooms_requester_idx").on(table.requesterClerkUserId, table.status),
  donorIndex: index("match_rooms_donor_idx").on(table.donorClerkUserId, table.status),
}));

export const matchMessagesTable = pgTable("match_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  roomId: uuid("room_id").notNull(),
  senderClerkUserId: text("sender_clerk_user_id").notNull(),
  body: text("body").notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({
  roomChronologyIndex: index("match_messages_room_chronology_idx").on(table.roomId, table.sentAt),
}));

export const matchContactSharesTable = pgTable("match_contact_shares", {
  id: uuid("id").primaryKey().defaultRandom(),
  roomId: uuid("room_id").notNull(),
  sharedByClerkUserId: text("shared_by_clerk_user_id").notNull(),
  contactType: text("contact_type").notNull(),
  contactValue: text("contact_value").notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  ...timestamps,
}, (table) => ({
  roomContactIndex: index("match_contacts_room_idx").on(table.roomId, table.revokedAt),
}));

export const matchLocationSharesTable = pgTable("match_location_shares", {
  id: uuid("id").primaryKey().defaultRandom(),
  roomId: uuid("room_id").notNull(),
  sharedByClerkUserId: text("shared_by_clerk_user_id").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  accuracy: real("accuracy"),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  ...timestamps,
}, (table) => ({
  roomSharerUnique: uniqueIndex("match_locations_room_sharer_unique").on(table.roomId, table.sharedByClerkUserId),
  activeLocationIndex: index("match_locations_active_idx").on(table.roomId, table.expiresAt, table.revokedAt),
}));

export const locationsTable = pgTable("locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  country: text("country").notNull().default("Pakistan"),
  province: text("province").notNull(),
  city: text("city").notNull(),
  area: text("area").notNull(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  ...timestamps,
});

export const eligibilityRulesTable = pgTable("eligibility_rules", {
  id: uuid("id").primaryKey().defaultRandom(),
  ruleKey: text("rule_key").notNull().unique(),
  minimumAge: integer("minimum_age").notNull().default(18),
  maximumAge: integer("maximum_age").notNull().default(65),
  minimumDaysBetweenDonations: integer("minimum_days_between_donations").notNull().default(56),
  active: boolean("active").notNull().default(true),
  ...timestamps,
});

export const verificationRecordsTable = pgTable("verification_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  donorId: uuid("donor_id").notNull(),
  level: text("level").notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  verifiedBy: text("verified_by"),
  notes: text("notes"),
  ...timestamps,
});

export const aiRecommendationsTable = pgTable("ai_recommendations", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").notNull(),
  donorId: uuid("donor_id"),
  recommendationType: text("recommendation_type").notNull(),
  reason: text("reason").notNull(),
  model: text("model").notNull().default("rule-based-assist"),
  ...timestamps,
});

export const auditLogsTable = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id"),
  metadata: text("metadata"),
  ...timestamps,
});

export const hospitalsTable = pgTable("hospitals", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  kind: text("kind").notNull().default("HOSPITAL"),
  city: text("city").notNull(),
  area: text("area").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  emergencyPhone: text("emergency_phone"),
  mapsQuery: text("maps_query").notNull(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  services: text("services").notNull().default("Emergency, Blood bank"),
  bedsAvailable: integer("beds_available"),
  oxygenAvailable: boolean("oxygen_available"),
  availabilityUpdatedAt: timestamp("availability_updated_at", { withTimezone: true }),
  verified: boolean("verified").notNull().default(false),
  ...timestamps,
});

export const medicineRemindersTable = pgTable("medicine_reminders", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerClerkUserId: text("owner_clerk_user_id").notNull(),
  name: text("name").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull().default("Daily"),
  scheduleTime: text("schedule_time").notNull(),
  notes: text("notes"),
  active: boolean("active").notNull().default(true),
  lastTakenAt: timestamp("last_taken_at", { withTimezone: true }),
  takenCount: integer("taken_count").notNull().default(0),
  ...timestamps,
}, (table) => ({
  ownerIndex: index("medicine_reminders_owner_idx").on(table.ownerClerkUserId, table.active),
}));

export const medicineLogsTable = pgTable("medicine_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  reminderId: uuid("reminder_id").notNull(),
  ownerClerkUserId: text("owner_clerk_user_id").notNull(),
  takenAt: timestamp("taken_at", { withTimezone: true }).notNull().defaultNow(),
  status: text("status").notNull().default("TAKEN"),
}, (table) => ({
  reminderIndex: index("medicine_logs_reminder_idx").on(table.reminderId, table.takenAt),
}));

export const familyMembersTable = pgTable("family_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerClerkUserId: text("owner_clerk_user_id").notNull(),
  name: text("name").notNull(),
  relation: text("relation").notNull(),
  phone: text("phone"),
  email: text("email"),
  status: text("status").notNull().default("INVITED"),
  alertsEnabled: boolean("alerts_enabled").notNull().default(true),
  locationAllowed: boolean("location_allowed").notNull().default(false),
  ...timestamps,
}, (table) => ({
  ownerIndex: index("family_members_owner_idx").on(table.ownerClerkUserId, table.status),
}));

export const familyAlertsTable = pgTable("family_alerts", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerClerkUserId: text("owner_clerk_user_id").notNull(),
  familyMemberId: uuid("family_member_id"),
  type: text("type").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("SENT"),
  ...timestamps,
}, (table) => ({
  ownerIndex: index("family_alerts_owner_idx").on(table.ownerClerkUserId, table.createdAt),
}));

export const sosEventsTable = pgTable("sos_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerClerkUserId: text("owner_clerk_user_id").notNull(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  locationShared: boolean("location_shared").notNull().default(false),
  status: text("status").notNull().default("TRIGGERED"),
  groupCallStartedAt: timestamp("group_call_started_at", { withTimezone: true }),
  ...timestamps,
}, (table) => ({
  ownerIndex: index("sos_events_owner_idx").on(table.ownerClerkUserId, table.createdAt),
}));

export const insertDonorSchema = createInsertSchema(donorsTable);
export const insertBloodRequestSchema = createInsertSchema(bloodRequestsTable);
export const insertDonationSchema = createInsertSchema(donationsTable);
export const insertEmergencyAlertSchema = createInsertSchema(emergencyAlertsTable);
export const insertHospitalSchema = createInsertSchema(hospitalsTable);
export const insertMedicineReminderSchema = createInsertSchema(medicineRemindersTable);
export const insertFamilyMemberSchema = createInsertSchema(familyMembersTable);

export type Donor = typeof donorsTable.$inferSelect;
export type BloodRequest = typeof bloodRequestsTable.$inferSelect;
export type Donation = typeof donationsTable.$inferSelect;
export type EmergencyAlert = typeof emergencyAlertsTable.$inferSelect;
export type MatchRoom = typeof matchRoomsTable.$inferSelect;
export type MatchMessage = typeof matchMessagesTable.$inferSelect;
export type MatchContactShare = typeof matchContactSharesTable.$inferSelect;
export type MatchLocationShare = typeof matchLocationSharesTable.$inferSelect;
export type Hospital = typeof hospitalsTable.$inferSelect;
export type MedicineReminder = typeof medicineRemindersTable.$inferSelect;
export type MedicineLog = typeof medicineLogsTable.$inferSelect;
export type FamilyMember = typeof familyMembersTable.$inferSelect;
export type FamilyAlert = typeof familyAlertsTable.$inferSelect;
export type SosEvent = typeof sosEventsTable.$inferSelect;
export type InsertDonor = z.infer<typeof insertDonorSchema>;
export type InsertBloodRequest = z.infer<typeof insertBloodRequestSchema>;
export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type InsertEmergencyAlert = z.infer<typeof insertEmergencyAlertSchema>;
export type InsertHospital = z.infer<typeof insertHospitalSchema>;
export type InsertMedicineReminder = z.infer<typeof insertMedicineReminderSchema>;
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;