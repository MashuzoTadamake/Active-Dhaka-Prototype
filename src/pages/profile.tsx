import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Bookmark, Heart, MapPin, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DemoNote, PageHeading } from "@/components/page-parts";
import { ActivityCard } from "@/components/activity-card";
import { accountStatusLabels, ageBracket } from "@/lib/accounts";
import { formatDate } from "@/lib/activities";
import { useDemo } from "@/components/demo-context";

export function ProfilePage() {
  const {
    activities,
    role,
    account,
    profile,
    childProfiles,
    teenRequests,
    reviewTeenConsent,
    activeChildId,
    setActiveChild,
    saveChild,
    savedIds,
    interestedIds,
  } = useDemo();
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const { hash } = useLocation();
  const consentHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (hash === "#teen-consent" && role === "guardian")
      consentHeading.current?.focus();
  }, [hash, role]);
  const [consentNotice, setConsentNotice] = useState("");
  const child = childProfiles.find((person) => person.id === editing);
  if (!account)
    return (
      <>
        <PageHeading
          title="Demo profiles"
          description="Log in to browse and manage your fictional profile."
        />
        <Button asChild>
          <Link to="/login">Demo login</Link>
        </Button>
      </>
    );
  const guard = role === "guardian";
  const saved = activities.filter(
    (item) =>
      ["published", "closed"].includes(item.publicationState) &&
      savedIds.includes(item.id),
  );
  const interested = activities.filter(
    (item) =>
      ["published", "closed"].includes(item.publicationState) &&
      interestedIds.includes(item.id),
  );
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = saveChild(new FormData(event.currentTarget), child?.id);
    setError(result);
    if (!result) {
      setEditing(null);
      setNotice("Child profile saved and selected.");
    }
  }
  return (
    <>
      <PageHeading
        title={guard ? "Guardian dashboard" : "My profile"}
        description={
          guard
            ? "Manage fictional child profiles and decide which activities to save or show interest in on their behalf."
            : "Your fictional profile determines your activity matches."
        }
      />
      <DemoNote>
        Demo Mode · Use fictional information only. Guardian access and
        participation controls are simulated.
      </DemoNote>
      <Card className="profile-card">
        <div className="profile-top">
          <div className="profile-avatar">
            {profile.firstName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2>{profile.displayName}</h2>
            <p>
              <MapPin size={14} />
              {profile.neighborhood}
            </p>
          </div>
          <Badge>
            {ageBracket(profile.age)} · age {profile.age}
          </Badge>
        </div>
      </Card>
      {guard && (
        <section className="dashboard-section">
          <div className="dashboard-section-title">
            <h2>
              <Users size={20} />
              Linked child profiles
            </h2>
            <Button
              size="sm"
              onClick={() => {
                setEditing("new");
                setError("");
              }}
            >
              Add child profile
            </Button>
          </div>
          <div className="workflow-list">
            {childProfiles.length === 0 && (
              <p>No child profiles yet. Add a fictional child to start.</p>
            )}
            {childProfiles.map((person) => (
              <Card className="dependent-card" key={person.id}>
                <div>
                  <span className="child-avatar">{person.firstName[0]}</span>
                  <div>
                    <h3>{person.firstName}</h3>
                    <p>
                      Age {person.age} · {person.dateOfBirth ?? "Demo profile"}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={activeChildId === person.id ? "default" : "outline"}
                  aria-pressed={activeChildId === person.id}
                  onClick={() => setActiveChild(person.id)}
                >
                  Explore for {person.firstName}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditing(person.id);
                    setError("");
                  }}
                >
                  Edit {person.firstName}
                </Button>
              </Card>
            ))}
          </div>
          {editing && (
            <Card className="workflow-panel account-panel">
              <form className="workflow-form" onSubmit={submit} key={editing}>
                <h2>{child ? "Edit child profile" : "Add child profile"}</h2>
                <div className="workflow-fields">
                  <label>
                    Fictional first name
                    <Input
                      name="firstName"
                      required
                      defaultValue={child?.firstName}
                      maxLength={40}
                    />
                  </label>
                  <label>
                    Date of birth
                    <Input
                      name="dateOfBirth"
                      type="date"
                      required
                      defaultValue={child?.dateOfBirth}
                    />
                  </label>
                </div>
                {error && (
                  <p className="filter-error" role="alert">
                    {error}
                  </p>
                )}
                <div className="workflow-actions">
                  <Button type="submit">Save child profile</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditing(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          )}
          {notice && (
            <p className="workflow-notice" role="status">
              {notice}
            </p>
          )}
        </section>
      )}
      {guard && (
        <section className="dashboard-section" id="teen-consent">
          <h2 ref={consentHeading} tabIndex={-1}>
            Teen consent requests
          </h2>
          <p className="guardian-intro">
            Review requests sent to your fictional guardian account. Decisions
            only update Demo Mode in this browser.
          </p>
          {consentNotice && (
            <p className="workflow-notice" role="status">
              {consentNotice}
            </p>
          )}
          {!teenRequests.length && <p>No teen consent requests yet.</p>}
          <div className="workflow-list">
            {[...teenRequests].reverse().map((teen) => {
              const consent = teen.teenConsent!;
              return (
                <Card key={teen.id} className="workflow-panel">
                  <div className="workflow-row">
                    <div>
                      <h3>{teen.displayName}</h3>
                      <p>
                        {teen.email} · Age {teen.age}
                      </p>
                    </div>
                    <Badge>
                      {consent.status === "approved"
                        ? "Approved"
                        : accountStatusLabels[consent.status]}
                    </Badge>
                  </div>
                  <p>
                    Requested{" "}
                    {formatDate(consent.requestedAt, {
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {consent.decidedAt &&
                      ` · Reviewed ${formatDate(consent.decidedAt, { year: "numeric", hour: "2-digit", minute: "2-digit" })}`}
                  </p>
                  {teen.suspended && <p>This account is suspended.</p>}
                  {consent.status === "pending" && !teen.suspended && (
                    <div className="workflow-actions">
                      <Button
                        size="sm"
                        onClick={() =>
                          setConsentNotice(
                            reviewTeenConsent(teen.id, "approved")
                              ? `Consent approved for ${teen.firstName}. They can now sign in.`
                              : "This request is no longer available.",
                          )
                        }
                      >
                        Approve request
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setConsentNotice(
                            reviewTeenConsent(teen.id, "rejected")
                              ? `Consent rejected for ${teen.firstName}. Their account remains inactive.`
                              : "This request is no longer available.",
                          )
                        }
                      >
                        Reject request
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </section>
      )}
      <div className="profile-discovery-links">
        <Button asChild>
          <Link to="/explore">
            Explore age-suitable activities <ArrowUpRight />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/my-activities">View saved activities</Link>
        </Button>
      </div>
      {guard && activeChildId && (
        <>
          <section className="dashboard-section">
            <h2 className="icon-heading">
              <Bookmark size={20} />
              Saved for {profile.firstName}
            </h2>
            {saved.length ? (
              <div className="activity-grid dashboard-card-grid">
                {saved.map((activity) => (
                  <ActivityCard key={activity.id} activity={activity} />
                ))}
              </div>
            ) : (
              <p>No saved activities for this child.</p>
            )}
          </section>
          <section className="dashboard-section">
            <h2 className="icon-heading">
              <Heart size={20} />
              Participation interest
            </h2>
            <p className="guardian-intro">
              You can add or withdraw interest for this child. The organizer
              sees the child’s first name and age and your fictional contact
              details.
            </p>
            {interested.length ? (
              <div className="activity-grid dashboard-card-grid">
                {interested.map((activity) => (
                  <ActivityCard key={activity.id} activity={activity} />
                ))}
              </div>
            ) : (
              <p>No participation interest for this child.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}
