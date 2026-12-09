import { dhakaDateKey, registrationStatus } from "./activities.ts";
import type { Activity } from "../types/index.ts";

export interface DeadlineReminder {
  activityId: string;
  deadline: number;
  interval: 7 | 3 | 1 | 0;
  read?: boolean;
  dismissed?: boolean;
}

export const reminderIntervals = [0, 1, 3, 7] as const;

function daysUntil(deadline: number, now: number) {
  return (
    (Date.parse(dhakaDateKey(new Date(deadline))) -
      Date.parse(dhakaDateKey(new Date(now)))) /
    86_400_000
  );
}

export function registrationClosed(activity: Activity, now: number) {
  return (
    activity.publicationState !== "published" ||
    Boolean(registrationStatus(activity, now))
  );
}

export function deadlineLabel(activity: Activity, now: number) {
  if (registrationClosed(activity, now)) return "Registration closed";
  if (!activity.registrationDeadline) return "";
  const days = daysUntil(Date.parse(activity.registrationDeadline), now);
  if (days === 0) return "Closing today";
  if (days === 1) return "Closing tomorrow";
  return `Closing in ${days} days`;
}

export function reminderId(reminder: DeadlineReminder) {
  return `${reminder.activityId}:${reminder.deadline}:${reminder.interval}`;
}

export function updateDeadlineReminders(
  previous: DeadlineReminder[],
  saved: Activity[],
  now: number,
) {
  const known = new Set(previous.map(reminderId));
  const additions = saved.flatMap((activity): DeadlineReminder[] => {
    if (!activity.registrationDeadline || registrationClosed(activity, now))
      return [];
    const deadline = Date.parse(activity.registrationDeadline);
    const days = daysUntil(deadline, now);
    // When the site was closed, show the current reminder instead of sending missed ones.
    const interval = reminderIntervals.find((value) => days <= value);
    if (interval === undefined) return [];
    const reminder = { activityId: activity.id, deadline, interval };
    return known.has(reminderId(reminder)) ? [] : [reminder];
  });
  return additions.length ? [...previous, ...additions] : previous;
}

export function visibleDeadlineReminders(
  history: DeadlineReminder[],
  saved: Activity[],
  now: number,
) {
  return saved
    .flatMap((activity) => {
      if (!activity.registrationDeadline || registrationClosed(activity, now))
        return [];
      const deadline = Date.parse(activity.registrationDeadline);
      const latest = history
        .filter(
          (item) =>
            item.activityId === activity.id && item.deadline === deadline,
        )
        .reduce<DeadlineReminder | undefined>(
          (current, item) =>
            !current || item.interval < current.interval ? item : current,
          undefined,
        );
      return latest && !latest.dismissed
        ? [
            {
              ...latest,
              title: activity.title,
              label: deadlineLabel(activity, now),
            },
          ]
        : [];
    })
    .sort((a, b) => a.deadline - b.deadline);
}
