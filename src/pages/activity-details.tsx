import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  Clock3,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { listingStatus } from "@/lib/listings";
import {
  ageRange,
  activityEligibility,
  categoryLabels,
  formatDate,
  costLabel,
  registrationStatus,
} from "@/lib/activities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DemoNote, EmptyState } from "@/components/page-parts";
import { ActivityActions } from "@/components/activity-actions";
import { ActivityImage } from "@/components/activity-image";
import { DiscoveryReasons } from "@/components/discovery-reasons";
import { useDemo } from "@/components/demo-context";

export function ActivityDetailsPage() {
  const { activityId } = useParams();
  const { state } = useLocation();
  const exploreSearch =
    typeof state?.exploreSearch === "string" ? `?${state.exploreSearch}` : "";
  const [previewOpen, setPreviewOpen] = useState(false);
  const {
    profile,
    activities,
    catalog,
    organizers,
    account,
    leadsFor,
    discoveryAge,
  } = useDemo();
  useEffect(() => setPreviewOpen(false), [profile.id, activityId]);
  const candidate = catalog.find((item) => item.id === activityId);
  const canReview =
    account &&
    (account.role === "admin" || account.id === candidate?.organizerId);
  const activity = canReview
    ? candidate
    : activities.find(
        (item) =>
          item.id === activityId &&
          ["published", "closed"].includes(item.publicationState),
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
  const duration = Math.round(
    (Date.parse(activity.endsAt) - Date.parse(activity.startsAt)) / 60_000,
  );
  const organizer = organizers.find((o) => o.id === activity.organizerId);
  const eligibility = activityEligibility(
    activity,
    account
      ? profile
      : { ...profile, age: discoveryAge ? Number(discoveryAge) : -1 },
  );
  const status =
    (activity.publicationState !== "published"
      ? listingStatus(activity.publicationState)
      : registrationStatus(activity)) ||
    (!account && !discoveryAge
      ? "Enter a guest age above to check eligibility."
      : !eligibility.eligible
        ? eligibility.reason
        : "");
  return (
    <div className="site-container page-content">
      <Link
        className="back-link"
        to={{ pathname: "/explore", search: exploreSearch }}
      >
        <ArrowLeft size={16} />
        Back to explore
      </Link>
      <div className="detail-heading">
        <Badge>{categoryLabels[activity.categoryId]}</Badge>
        <h1>{activity.title}</h1>
        <Badge>
          {status && registrationStatus(activity)
            ? registrationStatus(activity)
            : listingStatus(activity.publicationState)}
        </Badge>
        <p>
          <MapPin size={16} />
          {activity.neighborhood || "Area not provided"}, Dhaka <span>·</span>{" "}
          Fictional listing
        </p>
      </div>
      <div className="detail-grid">
        <div>
          <ActivityImage
            key={activity.id}
            className="detail-image"
            src={activity.image}
            alt={activity.imageAlt}
            lazy={false}
          />
          <p className="image-note">Cover image for a fictional listing.</p>
          <section className="detail-section">
            <h2>A little about this activity</h2>
            <p>
              {activity.description ||
                "The organizer has not provided a description yet."}
            </p>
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
              Age suitability uses the listed age range only. It does not
              confirm guardian consent, supervision, or a place at this
              fictional event.
            </p>
          </section>
          <section className="detail-section detail-match">
            <h2>Why this could fit</h2>
            <p>
              Compared with the fictional profile of {profile.displayName}, age{" "}
              {profile.age}, in {profile.neighborhood}. These are simple rules,
              not an AI score.
            </p>
            <DiscoveryReasons
              activity={activity}
              preferences={{
                age: profile.age,
                interests: profile.interests,
                neighborhood: profile.neighborhood,
              }}
            />
          </section>
          <section className="detail-section">
            <h2>Where you’ll meet</h2>
            <p>
              {activity.venue ||
                "Venue details have not been provided. Check with the organizer before making any real plan."}
              <br />
              {activity.neighborhood}, Dhaka
            </p>
            {activity.neighborhood ? (
              <>
                <a
                  className="text-link map-link"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${activity.neighborhood}, Dhaka, Bangladesh`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View the area on Google Maps <ExternalLink size={14} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <p className="map-note">
                  The map shows the real neighborhood only. The demo venue is
                  fictional. If the map is unavailable, use the area and venue
                  text above.
                </p>
              </>
            ) : (
              <p>No map is available because the area has not been provided.</p>
            )}
          </section>
          <section className="detail-section">
            <h2>Meet the organizer</h2>
            {organizer ? (
              <>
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
                      {organizer.type}
                      {organizer.phone
                        ? ` · ${organizer.phone} · Fictional phone`
                        : ""}
                    </p>
                    <p>
                      <ShieldCheck size={14} />
                      {organizer.verificationStatus === "verified"
                        ? "Sample verified status"
                        : organizer.verificationStatus === "pending"
                          ? "Sample verification pending"
                          : "Not verified · sample"}
                    </p>
                  </div>
                </div>
                <p>
                  {activity.organizerDetails || organizer.description} Based in{" "}
                  {organizer.neighborhood}. Verification is a display state and
                  has not been checked in real life.
                </p>
              </>
            ) : (
              <p>
                Organizer information has not been provided for this sample
                listing.
              </p>
            )}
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
                <CalendarClock size={18} />
                <dt>Registration deadline · Dhaka</dt>
                <dd>
                  {activity.registrationDeadline
                    ? formatDate(activity.registrationDeadline, {
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Not provided by the sample organizer"}
                </dd>
              </div>
              <div>
                <MapPin size={18} />
                <dt>Meeting place</dt>
                <dd>
                  {activity.venue || "Venue to be confirmed"}
                  <br />
                  {activity.neighborhood}
                </dd>
              </div>
              <div>
                <Users size={18} />
                <dt>Sample availability</dt>
                <dd>
                  {activity.availableSeats === undefined
                    ? "Available seats not provided"
                    : `${activity.availableSeats} ${activity.availableSeats === 1 ? "seat" : "seats"} available`}
                  {activity.capacity !== undefined && (
                    <>
                      <br />
                      Group capacity: {activity.capacity}
                    </>
                  )}
                </dd>
              </div>
              <div>
                <Clock3 size={18} />
                <dt>Duration</dt>
                <dd>{duration} minutes</dd>
              </div>
              <div>
                <Users size={18} />
                <dt>Interested profiles</dt>
                <dd>{leadsFor(activity.id).length}</dd>
              </div>
            </dl>
            <div className="detail-price">
              <strong>{costLabel(activity)}</strong>
              <span>Fictional cost</span>
            </div>
            <ActivityActions activity={activity} />
            {eligibility.guardianNotice && (
              <p className="guardian-requirement">
                {eligibility.guardianNotice}
              </p>
            )}
            {status && <p className="registration-status">{status}</p>}
            <Button
              className="w-full"
              disabled={!account || Boolean(status)}
              aria-expanded={previewOpen}
              aria-controls="registration-preview"
              onClick={() => setPreviewOpen(!previewOpen)}
            >
              {previewOpen
                ? "Close registration preview"
                : "Preview demo registration"}
            </Button>
            {previewOpen && (
              <div
                id="registration-preview"
                className="registration-preview"
                role="status"
              >
                <h3>This is a preview, not a booking.</h3>
                <p>
                  A real registration would be handled by the organizer. No
                  details were sent, no seat was reserved, and no payment was
                  made.
                </p>
                <p>
                  You can use Interested above to keep this activity in your
                  browser’s demo collection.
                </p>
              </div>
            )}
            <p className="sidebar-note">
              No real registration or payment is available.
            </p>
            <Button variant="ghost" className="w-full" asChild>
              <Link to="/my-activities">
                View My activities <ArrowRight />
              </Link>
            </Button>
          </Card>
        </aside>
      </div>
      <DemoNote />
    </div>
  );
}
