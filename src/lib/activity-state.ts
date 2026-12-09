import {
  reminderIntervals,
  type DeadlineReminder,
} from "./deadline-reminders.ts";
import {
  activities,
  interestRecords,
  savedActivities,
  demoProfiles,
  demoUser,
} from "../data/demo.ts";

export interface ActivityState {
  savedIds: string[];
  interestedIds: string[];
  reminders?: DeadlineReminder[];
  leads?: Record<string, { at: string; contacted: boolean }>;
}
export const activityStorageKey = "active-dhaka:activities:v1";
const publicIds = new Set(
  activities.filter((a) => a.publicationState === "published").map((a) => a.id),
);
export const initialActivityState: ActivityState = {
  savedIds: savedActivities
    .filter((s) => s.userId === demoUser.id)
    .map((s) => s.activityId),
  interestedIds: interestRecords
    .filter((i) => i.status === "interested" && i.userId === demoUser.id)
    .map((i) => i.activityId),
};

export const profileActivityStorageKey = (profileId: string) =>
  `active-dhaka:activities:v2:${profileId}`;

export function readActivityState(
  storage: Pick<Storage, "getItem">,
  profileId = demoUser.id,
  knownIds = publicIds,
  validProfiles: { id: string }[] = demoProfiles,
): {
  state: ActivityState;
  warning: string;
} {
  try {
    if (!validProfiles.some((p) => p.id === profileId))
      throw Error("Unknown demo profile");
    // Keep Prompt 2's shared collection as the adult's legacy data; other profiles never read it.
    const raw =
      storage.getItem(profileActivityStorageKey(profileId)) ??
      (profileId === demoUser.id ? storage.getItem(activityStorageKey) : null);
    if (raw === null)
      return {
        state: {
          savedIds: savedActivities
            .filter((s) => s.userId === profileId)
            .map((s) => s.activityId),
          interestedIds: interestRecords
            .filter((i) => i.userId === profileId && i.status === "interested")
            .map((i) => i.activityId),
        },
        warning: "",
      };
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
          (id): id is string => typeof id === "string" && knownIds.has(id),
        ),
      ),
    ];
    return {
      state: {
        savedIds: clean(value.savedIds),
        interestedIds: clean(value.interestedIds),
        ...("reminders" in value && Array.isArray(value.reminders)
          ? {
              reminders: value.reminders.filter(
                (reminder): reminder is DeadlineReminder =>
                  reminder &&
                  knownIds.has(reminder.activityId) &&
                  Number.isFinite(reminder.deadline) &&
                  reminderIntervals.includes(reminder.interval) &&
                  (reminder.read === undefined ||
                    typeof reminder.read === "boolean") &&
                  (reminder.dismissed === undefined ||
                    typeof reminder.dismissed === "boolean"),
              ),
            }
          : {}),
        ...("leads" in value && value.leads && typeof value.leads === "object"
          ? {
              leads: Object.fromEntries(
                Object.entries(value.leads).filter(
                  ([id, lead]) =>
                    knownIds.has(id) &&
                    lead &&
                    typeof lead.at === "string" &&
                    typeof lead.contacted === "boolean",
                ),
              ),
            }
          : {}),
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
  profileId = demoUser.id,
  validProfiles: { id: string }[] = demoProfiles,
) {
  try {
    if (!validProfiles.some((p) => p.id === profileId)) return false;
    storage.setItem(
      profileActivityStorageKey(profileId),
      JSON.stringify(state),
    );
    return true;
  } catch {
    return false;
  }
}
export function toggleActivityId(
  ids: string[],
  id: string,
  knownIds = publicIds,
) {
  if (!knownIds.has(id)) return ids;
  return ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];
}
