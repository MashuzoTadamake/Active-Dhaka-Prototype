import { activities, interestRecords, savedActivities } from "../data/demo.ts";

export interface ActivityState {
  savedIds: string[];
  interestedIds: string[];
}
export const activityStorageKey = "active-dhaka:activities:v1";
const publicIds = new Set(
  activities.filter((a) => a.publicationState === "published").map((a) => a.id),
);
export const initialActivityState: ActivityState = {
  savedIds: savedActivities.map((s) => s.activityId),
  interestedIds: interestRecords
    .filter((i) => i.status === "interested")
    .map((i) => i.activityId),
};

export function readActivityState(storage: Pick<Storage, "getItem">): {
  state: ActivityState;
  warning: string;
} {
  try {
    const raw = storage.getItem(activityStorageKey);
    if (raw === null) return { state: initialActivityState, warning: "" };
    const value: unknown = JSON.parse(raw);
    if (
      !value ||
      typeof value !== "object" ||
      !("savedIds" in value) ||
      !("interestedIds" in value) ||
      !Array.isArray(value.savedIds) ||
      !Array.isArray(value.interestedIds)
    )
      throw Error("Invalid demo collection");
    const clean = (ids: unknown[]) => [
      ...new Set(
        ids.filter(
          (id): id is string => typeof id === "string" && publicIds.has(id),
        ),
      ),
    ];
    return {
      state: {
        savedIds: clean(value.savedIds),
        interestedIds: clean(value.interestedIds),
      },
      warning: "",
    };
  } catch {
    return {
      state: { savedIds: [], interestedIds: [] },
      warning:
        "Saved demo data could not be read. Your collection is empty for this visit; you can save activities again.",
    };
  }
}
export function writeActivityState(
  storage: Pick<Storage, "setItem">,
  state: ActivityState,
) {
  try {
    storage.setItem(activityStorageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
export function toggleActivityId(ids: string[], id: string) {
  if (!publicIds.has(id)) return ids;
  return ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];
}
