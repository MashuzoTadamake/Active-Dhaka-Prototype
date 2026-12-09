import {
  activities,
  categories,
  organizers,
  originalActivities,
  submissions,
} from "../data/demo.ts";
import { expandDemoActivities } from "../data/demo-expansion.ts";
import { dhakaDateKey } from "./activities.ts";
import { isDhakaPoint } from "./map.ts";
import type { Activity, CategoryId } from "../types/index.ts";

export const demoOrganizer = organizers.find(
  (organizer) => organizer.id === "o5",
)!;
export const listingStorageKey = "active-dhaka:listings:v1";

const seedListings = originalActivities.map((activity) => ({
  ...activity,
  submittedAt:
    submissions.find((s) => s.activityId === activity.id)?.submittedAt ??
    "2026-12-05T10:00:00+06:00",
  reviewNote: submissions.find(
    (submission) => submission.activityId === activity.id,
  )?.reviewNote,
}));

export function mergeListings(changes: Activity[]): Activity[] {
  const catalog = new Map<string, Activity>(
    [...seedListings, ...expandDemoActivities()].map((activity) => [
      activity.id,
      activity,
    ]),
  );
  for (const activity of changes) {
    // Listings stored before map support keep their seeded venue location.
    const seed = catalog.get(activity.id);
    catalog.set(
      activity.id,
      isDhakaPoint(activity.latitude, activity.longitude)
        ? activity
        : { ...activity, latitude: seed?.latitude, longitude: seed?.longitude },
    );
  }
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
      typeof activity.organizerId === "string" &&
      ["pending", "published", "rejected", "closed", "deactivated"].includes(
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
      (activity.stipend === undefined ||
        (Number.isFinite(activity.stipend) && activity.stipend > 0)) &&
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
          seed.id === activity.id && seed.organizerId !== activity.organizerId,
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
    approvedAt: decision === "published" ? new Date().toISOString() : undefined,
    reviewNote: decision === "rejected" ? reviewNote : undefined,
  };
}

export function parseListingForm(
  form: FormData,
  previous?: Activity,
  organizerId = demoOrganizer.id,
  now = new Date(),
) {
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const title = field("title");
  const description = field("description");
  const neighborhood = field("neighborhood");
  const venue = field("venue");
  const organizerDetails = field("organizerDetails");
  const category = categories.find((item) => item.id === field("category"));
  const date = (name: string) => {
    const value = field(name);
    const parsed = new Date(`${value}:00Z`);
    return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) &&
      Number.isFinite(+parsed) &&
      parsed.toISOString().slice(0, 16) === value
      ? `${value}:00+06:00`
      : "";
  };
  const startsAt = date("startsAt");
  const endsAt = date("endsAt");
  const registrationDeadline = date("registrationDeadline");
  const minAge = Number(field("minAge"));
  const maxAge = field("maxAge") ? Number(field("maxAge")) : null;
  const costType = field("costType");
  const fee = costType === "Paid" ? Number(field("fee")) : 0;
  const availableSeats = Number(field("capacity"));
  const latitude = field("latitude");
  const longitude = field("longitude");
  if (!title || !description || !neighborhood || !venue || !category)
    return {
      error: "Enter a title, description, category, area and venue.",
    } as const;
  if (
    ![startsAt, endsAt].every((value) => Number.isFinite(Date.parse(value))) ||
    (field("registrationDeadline") &&
      !Number.isFinite(Date.parse(registrationDeadline)))
  )
    return {
      error: "Enter a valid start, end and optional registration deadline.",
    } as const;
  if (Date.parse(endsAt) <= Date.parse(startsAt))
    return { error: "End time must be after the start time." } as const;
  if (
    registrationDeadline &&
    dhakaDateKey(registrationDeadline) < dhakaDateKey(now)
  )
    return { error: "Registration deadline cannot be before today." } as const;
  if (Date.parse(registrationDeadline) > Date.parse(startsAt))
    return {
      error: "Registration deadline must be on or before the start time.",
    } as const;
  if (
    !field("minAge") ||
    !Number.isInteger(minAge) ||
    minAge < 0 ||
    minAge > 120 ||
    maxAge === null ||
    !Number.isInteger(maxAge) ||
    maxAge < minAge ||
    maxAge > 120
  )
    return {
      error:
        "Enter a minimum age from 0 to 120 and a maximum at least as high.",
    } as const;
  if (costType !== "Free" && costType !== "Paid" && costType !== "Stipend")
    return { error: "Choose Free, Paid or Stipend." } as const;
  if (
    costType === "Paid" &&
    (!field("fee") || !Number.isFinite(fee) || fee <= 0)
  )
    return {
      error: "Enter a Paid amount greater than 0 BDT.",
    } as const;
  if (
    field("capacity") &&
    (!Number.isSafeInteger(availableSeats) || availableSeats < 0)
  )
    return {
      error: "Enter a whole number of available seats, 0 or more.",
    } as const;
  if (
    (latitude || longitude) &&
    !isDhakaPoint(Number(latitude), Number(longitude))
  )
    return {
      error:
        "Choose the venue on the map, or enter a latitude from 23.6 to 24 and a longitude from 90.2 to 90.6.",
    } as const;
  const activity: Activity = {
    id: previous?.id ?? `activity-${crypto.randomUUID()}`,
    title,
    description,
    neighborhood,
    venue,
    latitude: latitude ? +Number(latitude).toFixed(6) : undefined,
    longitude: longitude ? +Number(longitude).toFixed(6) : undefined,
    categoryId: category.id,
    startsAt,
    endsAt,
    fee,
    stipend: costType === "Stipend" ? previous?.stipend : undefined,
    costType,
    capacity: field("capacity")
      ? Math.max(availableSeats, previous?.capacity ?? 0)
      : previous?.capacity,
    availableSeats: field("capacity") ? availableSeats : undefined,
    registrationDeadline: registrationDeadline || undefined,
    submittedAt: now.toISOString(),
    minAge,
    maxAge,
    guardianRequired: form.has("guardianRequired"),
    organizerId,
    organizerDetails,
    publicationState: "pending",
    currency: "BDT",
    image: previous?.image ?? defaultCover(category.id),
    imageAlt: previous?.imageAlt ?? "Illustrative group outdoors",
    isDemo: true,
  };
  return { activity } as const;
}

export function defaultCover(type: CategoryId) {
  if (type === "sports" || type === "competition")
    return "/images/basketball.jpg";
  if (type === "arts" || type === "learning" || type === "internship")
    return "/images/workshop.jpg";
  if (type === "outdoors" || type === "volunteering")
    return "/images/nature.jpg";
  return "/images/community.jpg";
}
export function canCloseListing(activity: Activity, now = Date.now()) {
  return (
    activity.publicationState === "published" &&
    (activity.availableSeats === 0 ||
      Boolean(
        activity.registrationDeadline &&
        Date.parse(activity.registrationDeadline) <= now,
      ))
  );
}
export function listingStatus(status: Activity["publicationState"]) {
  return status === "published"
    ? "Approved"
    : status[0].toUpperCase() + status.slice(1);
}
