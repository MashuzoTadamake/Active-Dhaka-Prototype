import type { Activity, CategoryId, UserProfile } from "../types/index.ts";

export interface DiscoveryFilters {
  q?: string;
  category?: string;
  neighborhood?: string;
  age?: string;
  fee?: string;
  maxFee?: string;
  from?: string;
  to?: string;
  sort?: string;
  day?: string;
}

export interface DiscoveryPreferences {
  age?: number;
  interests: CategoryId[];
  neighborhood?: string;
  budget?: number;
  selectedInterest?: boolean;
}

export const lowCostLimit = 300;
export const categoryLabels: Record<CategoryId, string> = {
  sports: "Sports and Fitness",
  arts: "Arts and Music",
  learning: "Class",
  volunteering: "Volunteering",
  outdoors: "Wellness Session",
  community: "Leadership Program",
  internship: "Internship",
  career: "Career Event",
  competition: "Competition",
};
export const weekDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export function costTypeOf(activity: Activity) {
  return activity.costType ?? (activity.fee > 0 ? "Paid" : "Free");
}
export function costLabel(activity: Activity) {
  const costType = costTypeOf(activity);
  if (costType === "Paid") return `Paid · ${formatFee(activity.fee)}`;
  if (costType === "Stipend" && activity.stipend)
    return `Stipend · ${formatFee(activity.stipend)}`;
  return costType;
}

export function isAgeEligible(
  activity: Pick<Activity, "minAge" | "maxAge">,
  age: number,
) {
  return (
    Number.isInteger(age) &&
    age >= activity.minAge &&
    (activity.maxAge === null || age <= activity.maxAge)
  );
}

export function dhakaDateKey(date: string | Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Dhaka",
  }).formatToParts(new Date(date));
  return ["year", "month", "day"]
    .map((type) => parts.find((p) => p.type === type)!.value)
    .join("-");
}

function isDateKey(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

export function filterError(filters: DiscoveryFilters) {
  if (
    filters.age &&
    (!/^\d{1,3}$/.test(filters.age) || Number(filters.age) > 120)
  )
    return "Enter a whole age between 0 and 120.";
  if (filters.maxFee && !/^\d{1,7}(\.\d{1,2})?$/.test(filters.maxFee))
    return "Enter a budget from ৳0 to ৳9,999,999.99.";
  if (
    (filters.from && !isDateKey(filters.from)) ||
    (filters.to && !isDateKey(filters.to))
  )
    return "Choose valid start and end dates.";
  if (filters.from && filters.to && filters.from > filters.to)
    return "The end date must be on or after the start date.";
  if (
    filters.fee &&
    !["free", "paid", "stipend", "low-cost"].includes(filters.fee)
  )
    return "Choose a price option or clear your filters.";
  if (
    filters.sort &&
    ![
      "date",
      "date-desc",
      "price",
      "price-desc",
      "newest",
      "deadline",
      "seats",
    ].includes(filters.sort)
  )
    return "Choose a sort option or clear your filters.";
  return "";
}

export function filterActivities(
  activities: Activity[],
  filters: DiscoveryFilters = {},
) {
  if (filterError(filters)) return [];
  const search = (filters.q ?? "").trim().toLowerCase();
  return activities
    .filter((activity) => {
      if (activity.publicationState !== "published") return false;
      if (filters.category && activity.categoryId !== filters.category)
        return false;
      if (
        filters.neighborhood &&
        activity.neighborhood !== filters.neighborhood
      )
        return false;
      if (
        search &&
        !`${activity.title} ${activity.description} ${activity.neighborhood} ${activity.venue ?? ""} ${categoryLabels[activity.categoryId]}`
          .toLowerCase()
          .includes(search)
      )
        return false;
      if (filters.age && !isAgeEligible(activity, Number(filters.age)))
        return false;
      if (
        filters.fee &&
        filters.fee !== "low-cost" &&
        costTypeOf(activity).toLowerCase() !== filters.fee
      )
        return false;
      if (
        filters.day &&
        new Intl.DateTimeFormat("en-GB", {
          weekday: "long",
          timeZone: "Asia/Dhaka",
        }).format(new Date(activity.startsAt)) !== filters.day
      )
        return false;
      if (
        filters.fee === "low-cost" &&
        (activity.fee <= 0 || activity.fee > lowCostLimit)
      )
        return false;
      if (filters.maxFee && activity.fee > Number(filters.maxFee)) return false;
      const day = dhakaDateKey(activity.startsAt);
      return (
        (!filters.from || day >= filters.from) &&
        (!filters.to || day <= filters.to)
      );
    })
    .sort((a, b) => {
      const dateOrder = Date.parse(a.startsAt) - Date.parse(b.startsAt);
      const newest =
        Date.parse(b.approvedAt ?? b.submittedAt ?? "2026-12-05") -
        Date.parse(a.approvedAt ?? a.submittedAt ?? "2026-12-05");
      if (filters.sort === "newest") return newest;
      if (filters.sort === "deadline")
        return (
          (a.registrationDeadline
            ? Date.parse(a.registrationDeadline)
            : Infinity) -
            (b.registrationDeadline
              ? Date.parse(b.registrationDeadline)
              : Infinity) || newest
        );
      if (filters.sort === "seats")
        return (b.availableSeats ?? -1) - (a.availableSeats ?? -1) || newest;
      if (filters.sort === "price") return a.fee - b.fee || dateOrder;
      if (filters.sort === "price-desc") return b.fee - a.fee || dateOrder;
      return filters.sort === "date-desc" ? -dateOrder : dateOrder;
    });
}

export function discoveryReasons(
  activity: Activity,
  preferences: DiscoveryPreferences,
) {
  const reasons: string[] = [];
  if (preferences.age !== undefined && isAgeEligible(activity, preferences.age))
    reasons.push(`Suitable for age ${preferences.age}`);
  if (preferences.interests.includes(activity.categoryId))
    reasons.push(
      preferences.selectedInterest
        ? "Matches your selected interest"
        : "Matches sample profile interests",
    );
  if (preferences.budget !== undefined && activity.fee <= preferences.budget)
    reasons.push("Within your selected budget");
  if (preferences.neighborhood === activity.neighborhood)
    reasons.push("In your preferred area");
  return reasons;
}

export function registrationStatus(activity: Activity, now = Date.now()) {
  if (activity.publicationState === "closed") return "Closed";
  if (Date.parse(activity.endsAt) <= now) return "This activity has ended.";
  if (Date.parse(activity.startsAt) <= now)
    return "This activity has already started.";
  if (
    activity.registrationDeadline &&
    Date.parse(activity.registrationDeadline) <= now
  )
    return "The sample registration deadline has passed.";
  if (activity.availableSeats === 0)
    return "This sample activity has no seats available.";
  return "";
}

export function ageRange(activity: Pick<Activity, "minAge" | "maxAge">) {
  return activity.maxAge === null
    ? `${activity.minAge}+`
    : `${activity.minAge}–${activity.maxAge}`;
}
export function formatDate(date: string, options?: Intl.DateTimeFormatOptions) {
  if (!date || Number.isNaN(Date.parse(date))) return "Date not provided";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Dhaka",
    ...options,
  }).format(new Date(date));
}
export function formatFee(fee: number) {
  return fee === 0 ? "Free" : `৳${fee.toLocaleString("en-BD")}`;
}

export function activityEligibility(activity: Activity, profile: UserProfile) {
  const eligible = isAgeEligible(activity, profile.age);
  const reason = eligible
    ? `Age-suitable for ${profile.firstName} (${profile.age}). Accepted ages: ${ageRange(activity)}.`
    : profile.age < activity.minAge
      ? `Not age-eligible: ${profile.firstName} is ${profile.age}; the minimum age is ${activity.minAge}.`
      : `Not age-eligible: ${profile.firstName} is ${profile.age}; the maximum age is ${activity.maxAge}.`;
  const guardianNotice =
    profile.age < 18 && activity.guardianRequired
      ? "A guardian must accompany this profile. This demo records no consent."
      : "";
  return { eligible, reason, guardianNotice };
}
