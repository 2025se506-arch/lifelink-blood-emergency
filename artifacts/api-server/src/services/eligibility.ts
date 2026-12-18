export type EligibilityStatus = "Eligible" | "Possibly Eligible" | "Not Currently Eligible";

export interface EligibilityInput {
  age: number;
  lastDonationDate: string | null;
  gender?: string | null;
}

export interface EligibilityResult {
  status: EligibilityStatus;
  reason: string;
  nextEligibleDate: string | null;
  disclaimer: string;
}

const MINIMUM_AGE = 18;
const MAXIMUM_AGE = 65;
const MINIMUM_DAYS_BETWEEN_DONATIONS = 56;

export function checkDonorEligibility(input: EligibilityInput): EligibilityResult {
  const disclaimer = "Screening guidance only. Final eligibility is determined by qualified blood-bank or medical staff.";

  if (input.age < MINIMUM_AGE || input.age > MAXIMUM_AGE) {
    return {
      status: "Not Currently Eligible",
      reason: `Donors should generally be between ${MINIMUM_AGE} and ${MAXIMUM_AGE} years old.`,
      nextEligibleDate: null,
      disclaimer,
    };
  }

  if (!input.lastDonationDate) {
    return {
      status: "Possibly Eligible",
      reason: "No previous donation date was provided. A blood-bank team should complete the screening.",
      nextEligibleDate: null,
      disclaimer,
    };
  }

  const lastDonation = new Date(input.lastDonationDate);
  const nextEligible = new Date(lastDonation);
  nextEligible.setDate(nextEligible.getDate() + MINIMUM_DAYS_BETWEEN_DONATIONS);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(lastDonation.getTime())) {
    return {
      status: "Possibly Eligible",
      reason: "The last donation date needs to be checked by a blood-bank team.",
      nextEligibleDate: null,
      disclaimer,
    };
  }

  if (nextEligible > today) {
    return {
      status: "Not Currently Eligible",
      reason: `A ${MINIMUM_DAYS_BETWEEN_DONATIONS}-day interval is recommended between donations.`,
      nextEligibleDate: nextEligible.toISOString().slice(0, 10),
      disclaimer,
    };
  }

  return {
    status: "Eligible",
    reason: "The basic age and donation-interval screening looks clear.",
    nextEligibleDate: null,
    disclaimer,
  };
}
