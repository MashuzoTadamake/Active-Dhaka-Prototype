import type { Activity, CategoryId } from "../types/index.ts";

export function filterActivities(
  activities: Activity[],
  query = "",
  category = "",
  neighborhood = "",
) {
  const search = query.trim().toLowerCase();
  return activities.filter(
    (activity) =>
      activity.publicationState === "published" &&
      (!category || activity.categoryId === category) &&
      (!neighborhood || activity.neighborhood === neighborhood) &&
      (!search ||
        `${activity.title} ${activity.description} ${activity.neighborhood} ${categoryLabels[activity.categoryId]}`
          .toLowerCase()
          .includes(search)),
  );
}

export function ageRange(activity: Pick<Activity, "minAge" | "maxAge">) {
  return activity.maxAge === null
    ? `${activity.minAge}+`
    : `${activity.minAge}–${activity.maxAge}`;
}

export const categoryLabels: Record<CategoryId, string> = {
  sports: "Sports & fitness",
  arts: "Arts & creativity",
  learning: "Learning & skills",
  volunteering: "Volunteering",
  outdoors: "Nature & outdoors",
  community: "Community",
};

export function formatDate(date: string, options?: Intl.DateTimeFormatOptions) {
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
