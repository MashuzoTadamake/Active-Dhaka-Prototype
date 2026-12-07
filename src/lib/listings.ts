import {
  activities,
  categories,
  organizers,
  submissions,
} from "../data/demo.ts";
import type { Activity } from "../types/index.ts";

export const demoOrganizer = organizers.find(
  (organizer) => organizer.id === "o5",
)!;
export const listingStorageKey = "active-dhaka:listings:v1";

const seedListings = activities.map((activity) => ({
  ...activity,
  reviewNote: submissions.find(
    (submission) => submission.activityId === activity.id,
  )?.reviewNote,
}));

export function mergeListings(changes: Activity[]): Activity[] {
  const catalog = new Map<string, Activity>(
    seedListings.map((activity) => [activity.id, activity]),
  );
  for (const activity of changes) catalog.set(activity.id, activity);
  return [...catalog.values()];
}

export function readListingChanges(
  storage: Pick<Storage, "getItem">,
): Activity[] {
  const value: unknown = JSON.parse(storage.getItem(listingStorageKey) ?? "[]");
  if (!Array.isArray(value)) throw Error("Invalid demo listings");
  return value.filter((activity): activity is Activity => {
    if (!activity || typeof activity !== "object") return false;
    return (
      activity.isDemo === true &&
      activity.organizerId === demoOrganizer.id &&
      ["pending", "published", "rejected"].includes(
        activity.publicationState,
      ) &&
      categories.some((category) => category.id === activity.categoryId) &&
      [
        "id",
        "title",
        "description",
        "neighborhood",
        "venue",
        "image",
        "imageAlt",
      ].every((key) => typeof activity[key] === "string") &&
      [activity.startsAt, activity.endsAt].every(
        (date) => typeof date === "string" && Number.isFinite(Date.parse(date)),
      ) &&
      (activity.registrationDeadline === undefined ||
        (typeof activity.registrationDeadline === "string" &&
          Number.isFinite(Date.parse(activity.registrationDeadline)))) &&
      Number.isFinite(activity.fee) &&
      activity.fee >= 0 &&
      Number.isInteger(activity.minAge) &&
      (activity.maxAge === null || Number.isInteger(activity.maxAge)) &&
      (activity.capacity === undefined ||
        Number.isInteger(activity.capacity)) &&
      (activity.availableSeats === undefined ||
        Number.isInteger(activity.availableSeats)) &&
      typeof activity.guardianRequired === "boolean" &&
      activity.currency === "BDT" &&
      (activity.organizerDetails === undefined ||
        typeof activity.organizerDetails === "string") &&
      (activity.reviewNote === undefined ||
        typeof activity.reviewNote === "string") &&
      !activities.some(
        (seed) =>
          seed.id === activity.id && seed.organizerId !== demoOrganizer.id,
      )
    );
  });
}

export function reviewListing(
  activity: Activity,
  decision: "published" | "rejected",
  reason = "",
) {
  const reviewNote = reason.trim();
  if (
    activity.publicationState !== "pending" ||
    (decision === "rejected" && !reviewNote)
  )
    return null;
  return {
    ...activity,
    publicationState: decision,
    reviewNote: decision === "rejected" ? reviewNote : undefined,
  };
}

export function parseListingForm(form: FormData, previous?: Activity) {
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const title = field("title");
  const description = field("description");
  const neighborhood = field("neighborhood");
  const venue = field("venue");
  const organizerDetails = field("organizerDetails");
  const category = categories.find((item) => item.id === field("category"));
  const date = (name: string) => {
    const value = field(name);
    return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)
      ? `${value}:00+06:00`
      : "";
  };
  const startsAt = date("startsAt");
  const endsAt = date("endsAt");
  const registrationDeadline = date("registrationDeadline");
  const minAge = Number(field("minAge"));
  const maxAge = field("maxAge") ? Number(field("maxAge")) : null;
  const fee = Number(field("fee"));
  const capacity = Number(field("capacity"));
  if (
    !title ||
    !description ||
    !neighborhood ||
    !venue ||
    !organizerDetails ||
    !category
  )
    return {
      error:
        "Enter a title, description, category, area, venue, and organizer details.",
    } as const;
  if (
    ![startsAt, endsAt, registrationDeadline].every((value) =>
      Number.isFinite(Date.parse(value)),
    )
  )
    return {
      error: "Enter a valid start, end, and registration deadline.",
    } as const;
  if (Date.parse(endsAt) <= Date.parse(startsAt))
    return { error: "End time must be after the start time." } as const;
  if (Date.parse(registrationDeadline) > Date.parse(startsAt))
    return {
      error: "Registration deadline must be on or before the start time.",
    } as const;
  if (
    !field("minAge") ||
    !Number.isInteger(minAge) ||
    minAge < 0 ||
    minAge > 120 ||
    (maxAge !== null &&
      (!Number.isInteger(maxAge) || maxAge < minAge || maxAge > 120))
  )
    return {
      error:
        "Enter a minimum age from 0 to 120 and an optional maximum at least as high.",
    } as const;
  if (!field("fee") || !Number.isFinite(fee) || fee < 0)
    return {
      error: "Enter a non-negative fee. Use 0 for a free activity.",
    } as const;
  if (!field("capacity") || !Number.isSafeInteger(capacity) || capacity < 1)
    return { error: "Enter a whole-number capacity of at least 1." } as const;
  const activity: Activity = {
    id: previous?.id ?? `activity-${crypto.randomUUID()}`,
    title,
    description,
    neighborhood,
    venue,
    categoryId: category.id,
    startsAt,
    endsAt,
    fee,
    capacity,
    availableSeats: Math.max(
      0,
      capacity -
        ((previous?.capacity ?? capacity) -
          (previous?.availableSeats ?? previous?.capacity ?? capacity)),
    ),
    registrationDeadline,
    minAge,
    maxAge,
    guardianRequired: form.has("guardianRequired"),
    organizerId: demoOrganizer.id,
    organizerDetails,
    publicationState: "pending",
    currency: "BDT",
    image: previous?.image ?? "/images/community.jpg",
    imageAlt: previous?.imageAlt ?? "Illustrative group outdoors",
    isDemo: true,
  };
  return { activity } as const;
}
