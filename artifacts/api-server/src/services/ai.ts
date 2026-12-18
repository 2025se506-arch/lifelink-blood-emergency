import type { MatchRequest, RankedDonor } from "./matching";

export interface AiPriority {
  level: "CRITICAL" | "URGENT" | "NORMAL";
  reason: string;
}

export function classifyEmergency(input: {
  emergencyLevel: string;
  units: number;
  requiredBy: string;
  notes?: string | null;
}): AiPriority {
  const hoursUntilNeeded = (new Date(input.requiredBy).getTime() - Date.now()) / 3_600_000;
  const text = `${input.notes ?? ""}`.toLowerCase();
  if (input.emergencyLevel === "CRITICAL" || hoursUntilNeeded <= 6 || /accident|bleeding|urgent|icu/.test(text)) {
    return { level: "CRITICAL", reason: "The request is time-sensitive or describes a high-risk emergency; review immediately." };
  }
  if (input.emergencyLevel === "URGENT" || hoursUntilNeeded <= 24 || input.units >= 4) {
    return { level: "URGENT", reason: "The requested units or timing suggest this should be coordinated soon." };
  }
  return { level: "NORMAL", reason: "The request does not currently show a critical time or volume signal." };
}

export function detectDuplicateRequest(
  patientName: string,
  hospitalName: string,
  city: string,
  requiredBy: string,
  existing: Array<{ patientName: string; hospitalName: string; city: string; requiredBy: Date }>,
): string | null {
  const targetTime = new Date(requiredBy).getTime();
  const possible = existing.some((request) => {
    const samePatient = request.patientName.trim().toLowerCase() === patientName.trim().toLowerCase();
    const sameHospital = request.hospitalName.trim().toLowerCase() === hospitalName.trim().toLowerCase();
    const sameCity = request.city === city;
    const closeTime = Math.abs(request.requiredBy.getTime() - targetTime) < 86_400_000;
    return samePatient && sameHospital && sameCity && closeTime;
  });
  return possible ? "Possible duplicate request detected — review required." : null;
}

export function donorRecommendationReason(donor: RankedDonor, request: MatchRequest): string {
  const match = donor.matchScore;
  return `${match}% match: rule-based screening found the required blood group, emergency availability, and ${donor.eligibilityStatus.toLowerCase()} status.`;
}
