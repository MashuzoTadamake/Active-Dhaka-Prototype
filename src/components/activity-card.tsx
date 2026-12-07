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
import { ActivityActions } from "./activity-actions";
import { ActivityDeadline } from "./activity-deadline";
import { ActivityImage } from "./activity-image";
import { DiscoveryReasons } from "./discovery-reasons";
import { useDiscoveryProfile } from "./demo-context";
import type { DiscoveryPreferences } from "@/lib/activities";
import { organizers } from "@/data/demo";
import {
  ageRange,
  categoryLabels,
  formatDate,
  formatFee,
} from "@/lib/activities";
import type { Activity } from "@/types";

export function ActivityCard({
  activity,
  preferences,
  exploreSearch,
}: {
  activity: Activity;
  preferences?: DiscoveryPreferences;
  exploreSearch?: string;
}) {
  const profile = useDiscoveryProfile();
  const organizer = organizers.find((o) => o.id === activity.organizerId);
  return (
    <Card className="activity-card group">
      <Link
        to={`/activities/${activity.id}`}
        state={{ exploreSearch }}
        className="activity-image-link"
        tabIndex={-1}
        aria-hidden="true"
      >
        <ActivityImage src={activity.image} alt="" />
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
          <Link to={`/activities/${activity.id}`} state={{ exploreSearch }}>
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
        <ActivityDeadline activity={activity} />
        <DiscoveryReasons
          activity={activity}
          preferences={
            preferences ?? {
              age: profile.age,
              interests: profile.interests,
              neighborhood: profile.neighborhood,
            }
          }
        />
        <div className="card-bottom">
          <span
            className="organizer-name"
            title={`${organizer?.name ?? "Organizer not provided"} — demo listing`}
          >
            {organizer?.verificationStatus === "verified" && (
              <ShieldCheck size={15} />
            )}
            {organizer?.name ?? "Organizer not provided"}
          </span>
          <span className={activity.fee === 0 ? "fee-free" : "fee"}>
            {formatFee(activity.fee)}
            {activity.fee > 0 && <small> / person</small>}
          </span>
        </div>
        <ActivityActions activity={activity} />
      </div>
    </Card>
  );
}
