import type { Donor } from "@workspace/db";

const CITY_COORDINATES: Record<string, [number, number]> = {
  Lahore: [31.5204, 74.3587],
  Karachi: [24.8607, 67.0011],
  Islamabad: [33.6844, 73.0479],
  Rawalpindi: [33.5651, 73.0169],
  Faisalabad: [31.4504, 73.135],
  Multan: [30.1575, 71.5249],
  Peshawar: [34.0151, 71.5249],
  Quetta: [30.1798, 66.975],
  Gujranwala: [32.1877, 74.1945],
  Sialkot: [32.4945, 74.5229],
  Hyderabad: [25.396, 68.3578],
  Bahawalpur: [29.3956, 71.6836],
};

function distanceBetweenCities(from: string, to: string): number {
  if (from === to) return 3.2;
  const first = CITY_COORDINATES[from] ?? CITY_COORDINATES.Lahore;
  const second = CITY_COORDINATES[to] ?? CITY_COORDINATES.Lahore;
  const latDelta = (first[0] - second[0]) * 111;
  const lonDelta = (first[1] - second[1]) * 96;
  return Math.round(Math.sqrt(latDelta ** 2 + lonDelta ** 2) * 10) / 10;
}

export interface MatchRequest {
  bloodGroup: string;
  city: string;
  emergencyLevel: string;
}

export interface RankedDonor extends Donor {
  matchScore: number;
  distanceKm: number;
}

export function rankDonors(request: MatchRequest, donors: Donor[]): RankedDonor[] {
  return donors
    .filter((donor) => donor.bloodGroup === request.bloodGroup)
    .filter((donor) => donor.availableForEmergency)
    .filter((donor) => donor.eligibilityStatus !== "Not Currently Eligible")
    .map((donor) => {
      const distanceKm = distanceBetweenCities(request.city, donor.city);
      let score = 58;
      if (donor.city === request.city) score += 18;
      else if (distanceKm < 250) score += 10;
      if (donor.verificationStatus === "Phone Verified") score += 5;
      if (donor.verificationStatus === "Identity Verified") score += 9;
      if (donor.verificationStatus === "Blood Donation Verified") score += 12;
      if (donor.verificationStatus === "Trusted Donor") score += 15;
      if (donor.eligibilityStatus === "Eligible") score += 7;
      if (donor.totalDonations > 0) score += 3;
      if (donor.emergencyDonations > 0) score += 2;
      if (donor.responseRate >= 80) score += 2;
      score -= Math.min(18, Math.floor(distanceKm / 80));
      if (request.emergencyLevel === "CRITICAL") score += 1;

      return { ...donor, distanceKm, matchScore: Math.max(1, Math.min(99, score)) };
    })
    .sort((a, b) => b.matchScore - a.matchScore || a.distanceKm - b.distanceKm)
    .slice(0, 8);
}

export function explainDonorMatch(donor: RankedDonor, request: MatchRequest): string {
  const location = donor.city === request.city ? "located in the same city" : `${donor.distanceKm} km away`;
  return `Recommended because this donor appears ${donor.eligibilityStatus.toLowerCase()}, has the required ${request.bloodGroup} blood group, is available for emergencies, and is ${location}.`;
}
