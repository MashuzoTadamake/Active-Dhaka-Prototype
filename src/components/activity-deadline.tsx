import { CalendarClock } from "lucide-react";
import { formatDate, registrationStatus } from "@/lib/activities";
import type { Activity } from "@/types";

export function ActivityDeadline({ activity }: { activity: Activity }) {
  const status = registrationStatus(activity);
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
      {status && <p className="activity-availability">{status}</p>}
    </div>
  );
}
