import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { organizers } from "@/data/demo";
import {
  ageRange,
  categoryLabels,
  formatDate,
  formatFee,
} from "@/lib/activities";
import type { Activity } from "@/types";

export function ActivityCard({ activity }: { activity: Activity }) {
  const organizer = organizers.find((o) => o.id === activity.organizerId)!;
  return (
    <Card className="activity-card group">
      <Link
        to={`/activities/${activity.id}`}
        className="activity-image-link"
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={activity.image}
          alt=""
          loading="lazy"
          width="600"
          height="400"
        />
        <Badge className={`category-badge category-${activity.categoryId}`}>
          {categoryLabels[activity.categoryId]}
        </Badge>
        <span className="image-corner-label">Sample listing</span>
      </Link>
      <div className="activity-card-body">
        <p className="card-location">
          <MapPin size={13} />
          {activity.neighborhood}, Dhaka
        </p>
        <h3>
          <Link to={`/activities/${activity.id}`}>
            {activity.title}
            <ArrowUpRight size={17} />
          </Link>
        </h3>
        <div className="activity-meta">
          <span>
            <CalendarDays size={14} />
            {formatDate(activity.startsAt)} ·{" "}
            {formatDate(activity.startsAt, {
              hour: "numeric",
              minute: "2-digit",
              day: undefined,
              month: undefined,
            })}
          </span>
          <span>
            <Users size={14} />
            Ages {ageRange(activity)}
          </span>
        </div>
        <div className="card-bottom">
          <span
            className="organizer-name"
            title={`${organizer.name} — fictional organizer`}
          >
            <ShieldCheck size={15} />
            {organizer.name}
          </span>
          <span className={activity.fee === 0 ? "fee-free" : "fee"}>
            {formatFee(activity.fee)}
            {activity.fee > 0 && <small> / person</small>}
          </span>
        </div>
      </div>
    </Card>
  );
}
