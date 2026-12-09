import { CalendarClock } from "lucide-react";
import { formatDate, registrationStatus } from "@/lib/activities";
import { deadlineLabel } from "@/lib/deadline-reminders";
import { useDemo } from "./demo-context";
import type { Activity } from "@/types";

export function ActivityDeadline({
  activity,
  showCountdown,
}: {
  activity: Activity;
  showCountdown?: boolean;
}) {
  const { deadlineNow } = useDemo();
  const status = registrationStatus(activity, deadlineNow);
  const label = showCountdown ? deadlineLabel(activity, deadlineNow) : "";
  return (
    <div className="activity-deadline-group">
      <p className="activity-deadline">
        <CalendarClock size={13} aria-hidden="true" />
        <span>
          {activity.registrationDeadline
            ? `Deadline: ${formatDate(activity.registrationDeadline, { hour: "2-digit", minute: "2-digit" })} (Dhaka)`
            : "Registration deadline not provided"}
        </span>
      </p>
      {label && <p className="activity-availability">{label}</p>}
      {status && (!label || status !== "Closed") && (
        <p className="activity-availability">{status}</p>
      )}
    </div>
  );
}
