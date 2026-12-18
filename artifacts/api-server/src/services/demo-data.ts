import { and, eq } from "drizzle-orm";
import { db, donorsTable, eligibilityRulesTable, locationsTable } from "@workspace/db";
import { checkDonorEligibility } from "./eligibility";

const donors = [
  {
    name: "Ayesha Khan",
    phone: "+92 300 1234567",
    email: "ayesha.khan@example.com",
    city: "Lahore",
    province: "Punjab",
    area: "Gulberg III",
    bloodGroup: "O+",
    gender: "Female",
    age: 27,
    lastDonationDate: "2025-12-01",
    preferredContact: "WhatsApp",
    availableForEmergency: true,
    verificationStatus: "Trusted Donor",
    totalDonations: 7,
    emergencyDonations: 3,
    responseRate: 96,
  },
  {
    name: "Hamza Ali",
    phone: "+92 321 7654321",
    email: "hamza.ali@example.com",
    city: "Lahore",
    province: "Punjab",
    area: "Johar Town",
    bloodGroup: "O+",
    gender: "Male",
    age: 31,
    lastDonationDate: "2026-01-12",
    preferredContact: "Phone",
    availableForEmergency: true,
    verificationStatus: "Blood Donation Verified",
    totalDonations: 4,
    emergencyDonations: 1,
    responseRate: 82,
  },
  {
    name: "Bilal Ahmed",
    phone: "+92 333 9876543",
    email: null,
    city: "Islamabad",
    province: "Islamabad Capital Territory",
    area: "F-8",
    bloodGroup: "A+",
    gender: "Male",
    age: 25,
    lastDonationDate: null,
    preferredContact: "WhatsApp",
    availableForEmergency: true,
    verificationStatus: "Identity Verified",
    totalDonations: 2,
    emergencyDonations: 0,
    responseRate: 74,
  },
  {
    name: "Sana Raza",
    phone: "+92 301 2468135",
    email: null,
    city: "Karachi",
    province: "Sindh",
    area: "Clifton",
    bloodGroup: "B+",
    gender: "Female",
    age: 29,
    lastDonationDate: "2025-11-20",
    preferredContact: "Phone",
    availableForEmergency: true,
    verificationStatus: "Phone Verified",
    totalDonations: 3,
    emergencyDonations: 1,
    responseRate: 88,
  },
  {
    name: "Usman Tariq",
    phone: "+92 322 1357902",
    email: null,
    city: "Rawalpindi",
    province: "Punjab",
    area: "Saddar",
    bloodGroup: "AB+",
    gender: "Male",
    age: 38,
    lastDonationDate: "2026-02-03",
    preferredContact: "WhatsApp",
    availableForEmergency: false,
    verificationStatus: "Blood Donation Verified",
    totalDonations: 5,
    emergencyDonations: 2,
    responseRate: 91,
  },
  {
    name: "Hira Javed",
    phone: "+92 315 1122334",
    email: null,
    city: "Faisalabad",
    province: "Punjab",
    area: "D Ground",
    bloodGroup: "O-",
    gender: "Female",
    age: 24,
    lastDonationDate: "2025-10-10",
    preferredContact: "Phone",
    availableForEmergency: true,
    verificationStatus: "Phone Verified",
    totalDonations: 1,
    emergencyDonations: 0,
    responseRate: 67,
  },
];

const cities: Array<[string, string]> = [
  ["Punjab", "Lahore"], ["Sindh", "Karachi"], ["Islamabad Capital Territory", "Islamabad"],
  ["Punjab", "Rawalpindi"], ["Punjab", "Faisalabad"], ["Punjab", "Multan"],
  ["Khyber Pakhtunkhwa", "Peshawar"], ["Balochistan", "Quetta"], ["Punjab", "Gujranwala"],
  ["Punjab", "Sialkot"], ["Sindh", "Hyderabad"], ["Punjab", "Bahawalpur"],
];

export async function ensureDemoData(): Promise<void> {
  const [existing] = await db.select({ id: donorsTable.id }).from(donorsTable).limit(1);
  if (!existing) {
    for (const donor of donors) {
      const eligibility = checkDonorEligibility({ age: donor.age, lastDonationDate: donor.lastDonationDate });
      await db.insert(donorsTable).values({ ...donor, eligibilityStatus: eligibility.status, eligibilityReason: eligibility.reason });
    }
  }

  const [rule] = await db
    .select({ id: eligibilityRulesTable.id })
    .from(eligibilityRulesTable)
    .where(eq(eligibilityRulesTable.ruleKey, "standard-whole-blood"))
    .limit(1);
  if (!rule) {
    await db.insert(eligibilityRulesTable).values({
      ruleKey: "standard-whole-blood",
      minimumAge: 18,
      maximumAge: 65,
      minimumDaysBetweenDonations: 56,
      active: true,
    });
  }

  const [location] = await db.select({ id: locationsTable.id }).from(locationsTable).limit(1);
  if (!location) {
    await db.insert(locationsTable).values(cities.map(([province, city]) => ({
      province,
      city,
      area: "City-wide",
      country: "Pakistan",
    })));
  }
}
