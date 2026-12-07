import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { activities, organizers } from "@/data/demo";
import {
  ageRange,
  categoryLabels,
  formatDate,
  formatFee,
} from "@/lib/activities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DemoNote, EmptyState } from "@/components/page-parts";

export function ActivityDetailsPage() {
  const { activityId } = useParams();
  const activity = activities.find(
    (a) => a.id === activityId && a.publicationState === "published",
  );
  if (!activity)
    return (
      <div className="site-container page-content">
        <EmptyState
          title="This activity isn’t available."
          description="The link may be incorrect, or this sample listing is not published. Browse the published demo activities instead."
        />
      </div>
    );
  const organizer = organizers.find((o) => o.id === activity.organizerId)!;
  return (
    <div className="site-container page-content">
      <Link className="back-link" to="/explore">
        <ArrowLeft size={16} />
        Back to explore
      </Link>
      <div className="detail-heading">
        <Badge>{categoryLabels[activity.categoryId]}</Badge>
        <h1>{activity.title}</h1>
        <p>
          <MapPin size={16} />
          {activity.neighborhood}, Dhaka <span>·</span> Fictional listing
        </p>
      </div>
      <div className="detail-grid">
        <div>
          <img
            className="detail-image"
            src={activity.image}
            alt={activity.imageAlt}
            width="1200"
            height="800"
          />
          <p className="image-note">
            Illustrative stock photography. This is not a real event or venue.
          </p>
          <section className="detail-section">
            <h2>A little about this activity</h2>
            <p>{activity.description}</p>
          </section>
          <section className="detail-section">
            <h2>Who can take part?</h2>
            <div className="eligibility-row">
              <Badge>
                <Users size={14} />
                Ages {ageRange(activity)}
              </Badge>
              <Badge>
                {activity.guardianRequired
                  ? "Guardian required for under-18s"
                  : "No accompanying guardian specified"}
              </Badge>
            </div>
            <p>
              These are fictional organizer requirements. Personal age matching
              and guardian consent are planned for a later prototype phase.
            </p>
          </section>
          <section className="detail-section">
            <h2>Meet the organizer</h2>
            <div className="organizer-detail">
              <span className="organizer-avatar">
                {organizer.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <h3>{organizer.name}</h3>
                <p>
                  <ShieldCheck size={14} />
                  {organizer.verificationStatus === "verified"
                    ? "Sample verified status"
                    : "Sample verification pending"}
                </p>
              </div>
            </div>
            <p>
              {organizer.description} Verification is a display state for the
              demo and has not been checked in real life.
            </p>
          </section>
        </div>
        <aside>
          <Card className="detail-sidebar">
            <h2>Make a little room for something new.</h2>
            <dl className="detail-facts">
              <div>
                <CalendarDays size={18} />
                <dt>Date</dt>
                <dd>
                  {formatDate(activity.startsAt, {
                    weekday: "long",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div>
                <Clock3 size={18} />
                <dt>Time · Dhaka (UTC+6)</dt>
                <dd>
                  {formatDate(activity.startsAt, {
                    hour: "numeric",
                    minute: "2-digit",
                    day: undefined,
                    month: undefined,
                  })}{" "}
                  –{" "}
                  {formatDate(activity.endsAt, {
                    hour: "numeric",
                    minute: "2-digit",
                    day: undefined,
                    month: undefined,
                  })}
                </dd>
              </div>
              <div>
                <MapPin size={18} />
                <dt>Meeting place</dt>
                <dd>
                  {activity.venue}
                  <br />
                  {activity.neighborhood}
                </dd>
              </div>
              <div>
                <Users size={18} />
                <dt>Group size</dt>
                <dd>Up to {activity.capacity} people · sample capacity</dd>
              </div>
            </dl>
            <div className="detail-price">
              <strong>{formatFee(activity.fee)}</strong>
              <span>
                {activity.fee === 0
                  ? "No fee in this sample"
                  : "per person · sample fee"}
              </span>
            </div>
            <Button className="w-full" disabled>
              Registration coming later
            </Button>
            <p className="sidebar-note">
              No booking or payment is available in this prototype.
            </p>
            <Button variant="ghost" className="w-full" asChild>
              <Link to="/my-activities">
                Preview My activities <ArrowRight />
              </Link>
            </Button>
          </Card>
        </aside>
      </div>
      <DemoNote />
    </div>
  );
}
