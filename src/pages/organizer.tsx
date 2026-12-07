import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Plus, ShieldCheck } from "lucide-react";
import { useDemo } from "@/components/demo-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DemoNote, PageHeading } from "@/components/page-parts";
import { categories, demoGuardian, demoProfiles } from "@/data/demo";
import { formatDate } from "@/lib/activities";
import { organizerInformation } from "@/lib/demo-role";
import { demoOrganizer, parseListingForm } from "@/lib/listings";
import type { Activity } from "@/types";

function ActivityForm({
  activity,
  onSave,
  onCancel,
}: {
  activity?: Activity;
  onSave: (activity: Activity) => void;
  onCancel: () => void;
}) {
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => formRef.current?.querySelector("input")?.focus(), []);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = parseListingForm(
      new FormData(event.currentTarget),
      activity,
    );
    if (result.activity) onSave(result.activity);
    else setError(result.error);
  }
  return (
    <Card className="workflow-panel">
      <form ref={formRef} className="workflow-form" onSubmit={submit}>
        <h2>{activity ? "Edit activity" : "Create activity"}</h2>
        <p>
          Use fictional details. Each submission goes to the admin queue before
          it appears in Explore. Dates and times use Dhaka time.
        </p>
        <div className="workflow-fields">
          <label>
            Title
            <Input
              name="title"
              defaultValue={activity?.title}
              required
              maxLength={100}
            />
          </label>
          <div className="workflow-select">
            <label htmlFor="listing-category">Category</label>
            <select
              id="listing-category"
              name="category"
              defaultValue={activity?.categoryId ?? ""}
              required
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <label className="workflow-wide">
            Description
            <textarea
              name="description"
              defaultValue={activity?.description}
              required
              rows={3}
              maxLength={2000}
            />
          </label>
          <label>
            Dhaka area
            <Input
              name="neighborhood"
              defaultValue={activity?.neighborhood}
              required
              maxLength={70}
            />
          </label>
          <label>
            Venue
            <Input
              name="venue"
              defaultValue={activity?.venue}
              required
              maxLength={120}
            />
          </label>
          <label>
            Starts at
            <Input
              name="startsAt"
              type="datetime-local"
              defaultValue={activity?.startsAt.slice(0, 16)}
              required
            />
          </label>
          <label>
            Ends at
            <Input
              name="endsAt"
              type="datetime-local"
              defaultValue={activity?.endsAt.slice(0, 16)}
              required
            />
          </label>
          <label>
            Registration deadline
            <Input
              name="registrationDeadline"
              type="datetime-local"
              defaultValue={activity?.registrationDeadline?.slice(0, 16)}
              required
            />
          </label>
          <label>
            Capacity
            <Input
              name="capacity"
              type="number"
              min="1"
              step="1"
              defaultValue={activity?.capacity}
              required
            />
          </label>
          <label>
            Minimum age
            <Input
              name="minAge"
              type="number"
              min="0"
              max="120"
              defaultValue={activity?.minAge}
              required
            />
          </label>
          <label>
            Maximum age (optional)
            <Input
              name="maxAge"
              type="number"
              min="0"
              max="120"
              defaultValue={activity?.maxAge ?? ""}
            />
          </label>
          <label>
            Fee (৳)
            <Input
              name="fee"
              type="number"
              min="0"
              step="0.01"
              defaultValue={activity?.fee ?? 0}
              required
            />
          </label>
          <label className="workflow-check">
            <input
              name="guardianRequired"
              type="checkbox"
              defaultChecked={activity?.guardianRequired}
            />{" "}
            Guardian must accompany participants under 18
          </label>
          <label className="workflow-wide">
            Organizer details for {demoOrganizer.name}
            <textarea
              name="organizerDetails"
              defaultValue={
                activity?.organizerDetails ?? demoOrganizer.description
              }
              required
              rows={2}
              maxLength={600}
            />
          </label>
        </div>
        {error && (
          <p className="filter-error" role="alert">
            {error}
          </p>
        )}
        <div className="workflow-actions">
          <Button type="submit">
            {activity ? "Resubmit for review" : "Submit for review"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function OrganizerPage() {
  const { activities, collections, shareAdultDetails, submitListing } =
    useDemo();
  const [editing, setEditing] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const listings = activities.filter(
    (activity) => activity.organizerId === demoOrganizer.id,
  );
  const interestedIn = (id: string) =>
    demoProfiles.filter((profile) =>
      collections[profile.id].interestedIds.includes(id),
    );
  const visibleListings = listings.filter(
    (activity) => activity.publicationState === "published",
  );
  const interestCount = visibleListings.reduce(
    (total, activity) => total + interestedIn(activity.id).length,
    0,
  );
  return (
    <>
      <PageHeading
        title="Organizer dashboard"
        description="Submit activities for review and see who has marked interest in your published listings."
      >
        <Button
          onClick={() => {
            setNotice("");
            setEditing("new");
          }}
        >
          <Plus />
          Create activity
        </Button>
      </PageHeading>
      <DemoNote>
        Demo Mode · Use fictional details only. All workspaces are open for the
        presentation. Interest is a browser preview and never sends a message or
        makes a booking.
      </DemoNote>
      <Card className="organizer-overview">
        <div className="organizer-avatar">NC</div>
        <div>
          <h2>{demoOrganizer.name}</h2>
          <p>{demoOrganizer.neighborhood}, Dhaka · Fictional organizer</p>
        </div>
        <Badge className="status-pending">
          <ShieldCheck size={13} />
          Sample verification pending
        </Badge>
      </Card>
      <div className="workspace-stats">
        <div>
          <strong>{listings.length}</strong>
          <span>My listings</span>
        </div>
        <div>
          <strong>
            {
              listings.filter(
                (activity) => activity.publicationState === "pending",
              ).length
            }
          </strong>
          <span>Pending review</span>
        </div>
        <div>
          <strong>{visibleListings.length}</strong>
          <span>Published</span>
        </div>
        <div>
          <strong>{interestCount}</strong>
          <span>Interest records</span>
        </div>
      </div>
      {editing && (
        <section className="dashboard-section">
          <ActivityForm
            key={editing}
            activity={listings.find((activity) => activity.id === editing)}
            onCancel={() => setEditing(null)}
            onSave={(activity) => {
              submitListing(activity);
              setEditing(null);
              setNotice(`${activity.title} is pending review.`);
            }}
          />
        </section>
      )}
      {notice && (
        <p className="workflow-notice" role="status">
          {notice}
        </p>
      )}
      <section className="dashboard-section">
        <h2>My submitted activities</h2>
        <div className="workflow-list">
          {listings.map((activity) => (
            <Card className="workflow-panel" key={activity.id}>
              <div className="workflow-row">
                <div>
                  <h3>{activity.title}</h3>
                  <p>
                    {activity.neighborhood} ·{" "}
                    {formatDate(activity.startsAt, { year: "numeric" })}
                  </p>
                </div>
                <div className="workflow-actions">
                  <Badge
                    className={`status-${activity.publicationState} workflow-status`}
                  >
                    {activity.publicationState}
                  </Badge>
                  {activity.publicationState === "published" && (
                    <Button size="sm" variant="ghost" asChild>
                      <Link to={`/activities/${activity.id}`}>
                        Public listing
                      </Link>
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Edit ${activity.title}`}
                    onClick={() => {
                      setNotice("");
                      setEditing(activity.id);
                    }}
                  >
                    Edit
                  </Button>
                </div>
              </div>
              {activity.reviewNote && (
                <p className="workflow-reason">
                  <strong>Rejection reason</strong> {activity.reviewNote}
                </p>
              )}
              {activity.publicationState === "published" && (
                <details className="workflow-details">
                  <summary>
                    Interested users preview ({interestedIn(activity.id).length}
                    )
                  </summary>
                  {interestedIn(activity.id).length === 0 && (
                    <p>No interest recorded for this demo listing yet.</p>
                  )}
                  {interestedIn(activity.id).map((profile, index) => {
                    const { fields, rule } = organizerInformation(
                      profile,
                      shareAdultDetails,
                      demoGuardian,
                    );
                    return (
                      <div className="workflow-interest" key={profile.id}>
                        <h4>Interest {index + 1}</h4>
                        <p>{rule}</p>
                        {fields.length ? (
                          <dl>
                            {fields.map(([label, value]) => (
                              <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                              </div>
                            ))}
                          </dl>
                        ) : (
                          <p>
                            This participant chose to share no personal details.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </details>
              )}
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
