import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useDemo } from "@/components/demo-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DemoNote, PageHeading } from "@/components/page-parts";
import { categories } from "@/data/demo";
import { accountStatus, accountStatusLabels, ageBracket } from "@/lib/accounts";
import { listingStatus } from "@/lib/listings";
import { ActivityImage } from "@/components/activity-image";
import { Input } from "@/components/ui/input";
import {
  ageRange,
  categoryLabels,
  formatDate,
  costLabel,
} from "@/lib/activities";
import { activityPosition } from "@/lib/map";
import type { Activity } from "@/types";

const queues = [
  ["pending", "Pending submission queue"],
  ["published", "Approved listings"],
  ["rejected", "Rejected listings"],
  ["closed", "Closed listings"],
  ["deactivated", "Deactivated listings"],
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
  const { organizers } = useDemo();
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
            · {categoryLabels[activity.categoryId]} · Submitted{" "}
            {activity.submittedAt
              ? formatDate(activity.submittedAt, { year: "numeric" })
              : "date unavailable"}
          </p>
        </div>
        <Badge
          className={`status-${activity.publicationState} workflow-status`}
        >
          {listingStatus(activity.publicationState)}
        </Badge>
      </div>
      {activity.reviewNote && (
        <p className="workflow-reason">
          <strong>Rejection reason</strong> {activity.reviewNote}
        </p>
      )}
      <details className="workflow-details">
        <summary>Review listing details</summary>
        <ActivityImage
          src={activity.image}
          alt="Listing cover"
          className="listing-cover-preview"
        />
        <p>{activity.description}</p>
        <dl className="workflow-facts">
          <div>
            <dt>Activity type</dt>
            <dd>{categoryLabels[activity.categoryId]}</dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>{activity.venue ?? "Not provided"}</dd>
          </div>
          <div>
            <dt>Map location</dt>
            <dd>
              {activityPosition(activity)?.exact
                ? `${activity.latitude}, ${activity.longitude}`
                : activityPosition(activity)
                  ? `Centre of ${activity.neighborhood} (no exact venue)`
                  : "Not shown on the map"}
            </dd>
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
            <dt>Cost</dt>
            <dd>{costLabel(activity)}</dd>
          </div>
          <div>
            <dt>Seats remaining</dt>
            <dd>{activity.availableSeats ?? "Not provided"}</dd>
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
  const { catalog: activities, role, organizers, moderateListing } = useDemo();
  const [queue, setQueue] = useState<Activity["publicationState"]>("pending");
  const [notice, setNotice] = useState("");
  if (role !== "admin")
    return (
      <>
        <PageHeading
          title="Admin dashboard"
          description="Log in as the demo administrator to review submissions and accounts."
        />
        <Button asChild>
          <Link to="/login">Go to demo login</Link>
        </Button>
      </>
    );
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
        Demo Mode · This workspace uses a simulated administrator account.
        Decisions change the listing in this browser.
      </DemoNote>
      <div className="workspace-stats listing-status-stats">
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
      <AccountManagement />
      <PlatformStatistics />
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

function AccountManagement() {
  const { accounts, account, audit, setSuspended } = useDemo();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const filtered = accounts.filter(
    (person) =>
      (!role ||
        (role === "user"
          ? person.role !== "organizer" && person.role !== "admin"
          : person.role === role)) &&
      (!status || accountStatus(person) === status) &&
      `${person.displayName} ${person.email ?? ""} ${person.organization?.name ?? ""}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <section className="dashboard-section">
      <h2>Account management</h2>
      <div className="workflow-fields">
        <label>
          Search accounts
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name or email"
          />
        </label>
        <div className="workflow-select">
          <label htmlFor="account-filter-role">Account group</label>
          <select
            id="account-filter-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="">All accounts</option>
            <option value="user">Users</option>
            <option value="organizer">Organizers</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
        <div className="workflow-select">
          <label htmlFor="account-filter-status">Account status</label>
          <select
            id="account-filter-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="pending">Pending Guardian Approval</option>
            <option value="rejected">Guardian Consent Rejected</option>
          </select>
        </div>
      </div>
      <div className="workflow-list">
        <p role="status">{filtered.length} matching accounts</p>
        {!filtered.length && (
          <p>
            No matching accounts. Try a different name or clear the filters.
          </p>
        )}
        {filtered.map((person) => (
          <Card className="workflow-panel" key={person.id}>
            <details className="workflow-details">
              <summary>
                {person.displayName} ·{" "}
                {accountStatusLabels[accountStatus(person)]}
              </summary>
              <dl className="workflow-facts">
                <div>
                  <dt>Email</dt>
                  <dd>{person.email ?? "No independent login"}</dd>
                </div>
                <div>
                  <dt>Area</dt>
                  <dd>{person.neighborhood}</dd>
                </div>
                <div>
                  <dt>Account type</dt>
                  <dd>{person.guardianId ? "Managed child" : person.role}</dd>
                </div>
                <div>
                  <dt>Age bracket</dt>
                  <dd>{ageBracket(person.age)}</dd>
                </div>
                {person.teenConsent && (
                  <div>
                    <dt>Guardian consent</dt>
                    <dd>
                      {person.teenConsent.status === "approved"
                        ? "Approved"
                        : accountStatusLabels[person.teenConsent.status]}
                    </dd>
                  </div>
                )}
                {person.organization && (
                  <div>
                    <dt>Organization</dt>
                    <dd>{person.organization.name}</dd>
                  </div>
                )}
              </dl>
              {person.id !== account?.id && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const action = person.suspended ? "Reactivate" : "Suspend";
                    if (
                      window.confirm(
                        `${action} ${person.displayName}’s demo account?`,
                      )
                    )
                      setSuspended(person.id, !person.suspended);
                  }}
                >
                  {person.suspended ? "Reactivate account" : "Suspend account"}
                </Button>
              )}
            </details>
          </Card>
        ))}
      </div>
      <Card className="workflow-panel">
        <h3>Simulated audit history</h3>
        {audit.length ? (
          <ul className="workflow-list">
            {[...audit].reverse().map((entry, index) => (
              <li key={index}>
                {entry.administrator}{" "}
                {entry.suspended ? "suspended" : "reactivated"}{" "}
                {accounts.find((person) => person.id === entry.accountId)
                  ?.displayName ?? "an account"}{" "}
                ·{" "}
                {formatDate(entry.at, {
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </li>
            ))}
          </ul>
        ) : (
          <p>No account changes yet.</p>
        )}
      </Card>
    </section>
  );
}

function PlatformStatistics() {
  const { accounts, catalog, leadsFor } = useDemo();
  const users = accounts.filter(
    (person) => person.role !== "organizer" && person.role !== "admin",
  );
  const areas = Array.from(
    new Set(catalog.map((listing) => listing.neighborhood)),
  ).sort();
  const interest = catalog.map((listing) => ({
    listing,
    leads: leadsFor(listing.id),
  }));
  const brackets = ["Child", "Teen", "Adult"];
  return (
    <section className="dashboard-section">
      <h2>Platform statistics</h2>
      <div className="workspace-stats">
        <div>
          <strong>{users.length}</strong>
          <span>Total users</span>
        </div>
        <div>
          <strong>
            {accounts.filter((person) => person.role === "organizer").length}
          </strong>
          <span>Organizers</span>
        </div>
        <div>
          <strong>{catalog.length}</strong>
          <span>Total listings</span>
        </div>
        <div>
          <strong>
            {interest.reduce((count, entry) => count + entry.leads.length, 0)}
          </strong>
          <span>Interests recorded</span>
        </div>
      </div>
      <p className="profile-section-empty">
        Teen consent · Pending{" "}
        {
          users.filter((person) => person.teenConsent?.status === "pending")
            .length
        }{" "}
        · Approved{" "}
        {
          users.filter((person) => person.teenConsent?.status === "approved")
            .length
        }{" "}
        · Rejected{" "}
        {
          users.filter((person) => person.teenConsent?.status === "rejected")
            .length
        }
      </p>
      <Card className="workflow-panel">
        <h3>Users and most popular activity type by age bracket</h3>
        <dl className="workflow-facts">
          {brackets.map((bracket) => {
            const popularity = categories
              .map((type) => ({
                name: type.name,
                count: interest
                  .filter((entry) => entry.listing.categoryId === type.id)
                  .reduce(
                    (sum, entry) =>
                      sum +
                      entry.leads.filter(
                        (lead) => ageBracket(lead.person.age) === bracket,
                      ).length,
                    0,
                  ),
              }))
              .sort((a, b) => b.count - a.count);
            const top = popularity[0]?.count;
            return (
              <div key={bracket}>
                <dt>{bracket}</dt>
                <dd>
                  {
                    users.filter((person) => ageBracket(person.age) === bracket)
                      .length
                  }{" "}
                  users
                </dd>
                <dd>
                  {top
                    ? popularity
                        .filter((type) => type.count === top)
                        .map((type) => type.name)
                        .join(", ")
                    : "No recorded interest"}
                </dd>
              </div>
            );
          })}
        </dl>
      </Card>
      <Card className="workflow-panel">
        <h3>Listings by activity type</h3>
        <dl className="workflow-facts">
          {categories.map((type) => (
            <div key={type.id}>
              <dt>{type.name}</dt>
              <dd>
                {
                  catalog.filter((listing) => listing.categoryId === type.id)
                    .length
                }
              </dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card className="workflow-panel">
        <h3>Listings by area</h3>
        <dl className="workflow-facts">
          {areas.map((area) => (
            <div key={area}>
              <dt>{area}</dt>
              <dd>
                {
                  catalog.filter((listing) => listing.neighborhood === area)
                    .length
                }
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </section>
  );
}
