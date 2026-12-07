import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useDemo } from "@/components/demo-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DemoNote, PageHeading } from "@/components/page-parts";
import { organizers } from "@/data/demo";
import {
  ageRange,
  categoryLabels,
  formatDate,
  formatFee,
} from "@/lib/activities";
import type { Activity } from "@/types";

const queues = [
  ["pending", "Pending submission queue"],
  ["published", "Approved listings"],
  ["rejected", "Rejected listings"],
  ["draft", "Draft listings"],
] as const;

function ListingReview({
  activity,
  onDecision,
}: {
  activity: Activity;
  onDecision: (decision: "published" | "rejected", reason?: string) => void;
}) {
  const [error, setError] = useState("");
  function reject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const reason = String(
      new FormData(event.currentTarget).get("reason") ?? "",
    ).trim();
    if (!reason) {
      setError("Enter a reason the organizer can act on.");
      return;
    }
    onDecision("rejected", reason);
  }
  const dateOptions = {
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  } as const;
  return (
    <Card className="workflow-panel">
      <div className="workflow-row">
        <div>
          <h3>{activity.title}</h3>
          <p>
            {
              organizers.find(
                (organizer) => organizer.id === activity.organizerId,
              )?.name
            }{" "}
            · {activity.neighborhood}
          </p>
        </div>
        <Badge
          className={`status-${activity.publicationState} workflow-status`}
        >
          {activity.publicationState}
        </Badge>
      </div>
      {activity.reviewNote && (
        <p className="workflow-reason">
          <strong>Rejection reason</strong> {activity.reviewNote}
        </p>
      )}
      <details className="workflow-details">
        <summary>Review listing details</summary>
        <p>{activity.description}</p>
        <dl className="workflow-facts">
          <div>
            <dt>Category</dt>
            <dd>{categoryLabels[activity.categoryId]}</dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>{activity.venue ?? "Not provided"}</dd>
          </div>
          <div>
            <dt>Starts (Dhaka time)</dt>
            <dd>{formatDate(activity.startsAt, dateOptions)}</dd>
          </div>
          <div>
            <dt>Ends (Dhaka time)</dt>
            <dd>{formatDate(activity.endsAt, dateOptions)}</dd>
          </div>
          <div>
            <dt>Registration deadline</dt>
            <dd>
              {activity.registrationDeadline
                ? formatDate(activity.registrationDeadline, dateOptions)
                : "Not provided"}
            </dd>
          </div>
          <div>
            <dt>Age eligibility</dt>
            <dd>
              {ageRange(activity)}
              {activity.guardianRequired &&
                " · Guardian required for under-18s"}
            </dd>
          </div>
          <div>
            <dt>Fee</dt>
            <dd>{formatFee(activity.fee)}</dd>
          </div>
          <div>
            <dt>Capacity</dt>
            <dd>{activity.capacity ?? "Not provided"}</dd>
          </div>
          <div>
            <dt>Organizer details</dt>
            <dd>
              {activity.organizerDetails ??
                organizers.find(
                  (organizer) => organizer.id === activity.organizerId,
                )?.description ??
                "Not provided"}
            </dd>
          </div>
        </dl>
        {activity.publicationState === "pending" && (
          <form className="workflow-form review-form" onSubmit={reject}>
            <label>
              Rejection reason
              <textarea
                name="reason"
                placeholder="Explain what needs to change"
                required
                maxLength={600}
                rows={2}
              />
            </label>
            {error && (
              <p className="filter-error" role="alert">
                {error}
              </p>
            )}
            <div className="workflow-actions">
              <Button type="button" onClick={() => onDecision("published")}>
                Approve and publish
              </Button>
              <Button type="submit" variant="outline">
                Reject listing
              </Button>
            </div>
          </form>
        )}
        {activity.publicationState === "published" && (
          <Button size="sm" variant="outline" asChild>
            <Link to={`/activities/${activity.id}`}>View public listing</Link>
          </Button>
        )}
      </details>
    </Card>
  );
}

export function AdminPage() {
  const { activities, moderateListing } = useDemo();
  const [queue, setQueue] = useState<Activity["publicationState"]>("pending");
  const [notice, setNotice] = useState("");
  const listings = activities.filter(
    (activity) => activity.publicationState === queue,
  );
  return (
    <>
      <PageHeading
        title="Admin dashboard"
        description="Review fictional submissions and decide what appears in public discovery."
      />
      <DemoNote>
        Demo Mode · Everyone can open this workspace for the presentation.
        Decisions change the listing in this browser.
      </DemoNote>
      <div className="workspace-stats">
        {queues.map(([status, label]) => (
          <div key={status}>
            <strong>
              {
                activities.filter(
                  (activity) => activity.publicationState === status,
                ).length
              }
            </strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div
        className="collection-views"
        role="group"
        aria-label="Listing status"
      >
        {queues.map(([status, label]) => (
          <Button
            size="sm"
            key={status}
            variant={status === queue ? "default" : "outline"}
            aria-pressed={status === queue}
            onClick={() => setQueue(status)}
          >
            {label}
          </Button>
        ))}
      </div>
      {notice && (
        <p className="workflow-notice" role="status">
          {notice}
        </p>
      )}
      <section className="dashboard-section">
        <h2>{queues.find(([status]) => status === queue)?.[1]}</h2>
        <div className="workflow-list">
          {listings.length === 0 && (
            <p className="profile-section-empty">No listings in this queue.</p>
          )}
          {listings.map((activity) => (
            <ListingReview
              key={activity.id}
              activity={activity}
              onDecision={(decision, reason) => {
                moderateListing(activity.id, decision, reason);
                setNotice(`${activity.title} was ${decision}.`);
              }}
            />
          ))}
        </div>
      </section>
      <section className="dashboard-section">
        <h2>Organizer verification preview</h2>
        <div className="organizer-list">
          {organizers.map((organizer) => (
            <div key={organizer.id}>
              <div>
                <strong>{organizer.name}</strong>
                <span>{organizer.neighborhood} · Fictional organizer</span>
              </div>
              <Badge className={`status-${organizer.verificationStatus}`}>
                {organizer.verificationStatus} · sample
              </Badge>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
