import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bookmark,
  Heart,
  LockKeyhole,
  MapPin,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoNote, PageHeading } from "@/components/page-parts";
import { ActivityCard } from "@/components/activity-card";
import { demoGuardian, demoProfiles } from "@/data/demo";
import { categoryLabels } from "@/lib/activities";
import { identityLabels, organizerInformation } from "@/lib/demo-role";
import { useDemo } from "@/components/demo-context";
import type { DemoIdentity } from "@/types";

export function ProfilePage() {
  const {
    activities,
    identity,
    setIdentity,
    profile,
    activeChildId,
    setActiveChild,
    savedIds,
    interestedIds,
    shareAdultDetails,
    setAdultSharing,
  } = useDemo();
  const isGuardian = identity === "guardian";
  const person = isGuardian ? demoGuardian : profile;
  const preview = organizerInformation(
    profile,
    shareAdultDetails,
    demoGuardian,
  );
  const saved = activities.filter(
    (a) => a.publicationState === "published" && savedIds.includes(a.id),
  );
  const interested = activities.filter(
    (a) => a.publicationState === "published" && interestedIds.includes(a.id),
  );
  return (
    <>
      <PageHeading
        title={
          isGuardian
            ? "A little discovery, together."
            : "A profile that feels like you."
        }
        description={
          isGuardian
            ? `Samira’s guardian dashboard · currently managing ${profile.firstName}, age ${profile.age}.`
            : "Compare age suitability and proposed sharing rules using fictional demo identities."
        }
      />
      <DemoNote>
        Every identity, relationship, and contact detail here is fictional.
        Switching profiles simulates an experience; it is not sign-in,
        permission enforcement, or a private account. Do not enter real personal
        or child information.
      </DemoNote>
      <div className="identity-options" aria-label="Choose a demo identity">
        {(Object.entries(identityLabels) as [DemoIdentity, string][]).map(
          ([value, label]) => (
            <Button
              key={value}
              size="sm"
              variant={identity === value ? "default" : "outline"}
              aria-pressed={identity === value}
              onClick={() => setIdentity(value)}
            >
              {label}
            </Button>
          ),
        )}
      </div>
      <Card className="profile-card">
        <div className="profile-top">
          <div className="profile-avatar">
            {person.displayName
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")}
          </div>
          <div>
            <h2>{person.displayName}</h2>
            <p>
              <MapPin size={14} />
              {person.neighborhood}, Dhaka
            </p>
          </div>
          <Badge>Fictional {identity}</Badge>
        </div>
        <dl className="profile-facts">
          <div>
            <dt>Age</dt>
            <dd>{person.age} years</dd>
          </div>
          <div>
            <dt>{isGuardian ? "Relationship" : "Profile type"}</dt>
            <dd>
              {isGuardian
                ? demoGuardian.relationship
                : profile.age < 18
                  ? "Linked minor demo profile"
                  : "Adult demo profile"}
            </dd>
          </div>
          <div>
            <dt>Account status</dt>
            <dd>Simulation only</dd>
          </div>
        </dl>
        <h3>
          {isGuardian
            ? `Activity interests for ${profile.firstName}`
            : "Interests to explore"}
        </h3>
        <div className="interest-tags">
          {profile.interests.map((id) => (
            <Link to={`/explore?category=${id}`} key={id}>
              {categoryLabels[id]}
              <ArrowUpRight size={13} />
            </Link>
          ))}
        </div>
        {!isGuardian && profile.guardianId && (
          <p className="profile-link-note">
            Linked guardian: {demoGuardian.displayName} · fictional
            relationship. No consent or secure guardianship has been
            established.
          </p>
        )}
      </Card>
      {isGuardian && (
        <section className="dashboard-section">
          <div className="dashboard-section-title">
            <h2>
              <Users size={20} />
              Linked child profiles
            </h2>
            <Badge>Fictional family</Badge>
          </div>
          <p className="guardian-intro">
            Choose who you’re exploring for. Their age, saved activities, and
            interest list update together. This relationship is sample data, not
            a verified permission.
          </p>
          <div className="linked-profile-grid">
            {demoProfiles
              .filter((p) => demoGuardian.dependentIds.includes(p.id))
              .map((child) => (
                <Card className="dependent-card" key={child.id}>
                  <div>
                    <span className="child-avatar">{child.firstName[0]}</span>
                    <div>
                      <h3>{child.displayName}</h3>
                      <p>
                        Age {child.age} · {child.neighborhood}
                      </p>
                    </div>
                  </div>
                  <div className="dependent-interests">
                    {child.interests.map((i) => (
                      <Badge key={i}>{categoryLabels[i]}</Badge>
                    ))}
                  </div>
                  <Button
                    size="sm"
                    variant={activeChildId === child.id ? "default" : "outline"}
                    aria-pressed={activeChildId === child.id}
                    onClick={() => setActiveChild(child.id)}
                  >
                    {activeChildId === child.id
                      ? `Managing ${child.firstName}`
                      : `Manage ${child.firstName}`}
                  </Button>
                </Card>
              ))}
          </div>
          <div className="guardian-active-summary">
            <div>
              <strong>
                Exploring for {profile.firstName}, age {profile.age}
              </strong>
              <p>
                Age-suitable discovery still checks each activity’s guardian
                requirements.
              </p>
            </div>
            <Button asChild>
              <Link to="/explore">
                Explore for {profile.firstName} <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </section>
      )}
      {!isGuardian && (
        <div className="profile-discovery-links">
          <Button asChild>
            <Link to="/explore">
              Explore age-suitable activities <ArrowUpRight />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/my-activities">
              View {profile.firstName}’s activities <ArrowUpRight />
            </Link>
          </Button>
        </div>
      )}
      <section
        className="dashboard-section privacy-preview"
        id="organizer-preview"
      >
        <h2>Organizer-facing information preview</h2>
        <p className="privacy-preview-intro">
          If participation interest is marked for {profile.firstName}, the
          proposed rules would show the following fields. This preview sends
          nothing to an organizer.
        </p>
        <Card className="privacy-preview-card">
          <p className="privacy-rule">{preview.rule}</p>
          {identity === "adult" && (
            <label className="adult-sharing-choice">
              <input
                type="checkbox"
                checked={shareAdultDetails}
                onChange={(e) => setAdultSharing(e.target.checked)}
              />
              Include my fictional name, email, and phone in organizer previews
            </label>
          )}
          {preview.fields.length ? (
            <dl className="organizer-fields">
              {preview.fields.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="no-shared-details">
              No adult details shared. Use the optional checkbox to demonstrate
              voluntary sharing of the fictional details.
            </p>
          )}
          <p className="privacy-proposal-note">
            Proposed prototype rules only. This is not a claim of legal
            compliance, real consent, or secure privacy protection. Example
            emails use .invalid and phone placeholders cannot be called.
          </p>
        </Card>
      </section>
      {isGuardian && (
        <>
          <section className="dashboard-section">
            <div className="dashboard-section-title">
              <h2>
                <Bookmark size={19} />
                Saved for {profile.firstName}
              </h2>
              <span>
                {saved.length} {saved.length === 1 ? "activity" : "activities"}
              </span>
            </div>
            {saved.length ? (
              <div className="activity-grid dashboard-card-grid">
                {saved.map((a) => (
                  <ActivityCard key={a.id} activity={a} />
                ))}
              </div>
            ) : (
              <div className="profile-section-empty">
                <p>No saved activities for {profile.firstName} yet.</p>
                <Button asChild variant="outline">
                  <Link to="/explore">
                    Explore for {profile.firstName} <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            )}
          </section>
          <section className="dashboard-section">
            <div className="dashboard-section-title">
              <h2>
                <Heart size={19} />
                Review participation interest
              </h2>
              <span>
                {interested.length} for {profile.firstName}
              </span>
            </div>
            <p className="guardian-intro">
              Review {profile.firstName}’s interest and the activity’s age and
              guardian requirements. Interest is not registration, approval, or
              guardian consent. You can remove an interest using its Interested
              button.
            </p>
            {interested.length ? (
              <div className="activity-grid dashboard-card-grid">
                {interested.map((a) => (
                  <ActivityCard key={a.id} activity={a} />
                ))}
              </div>
            ) : (
              <div className="profile-section-empty">
                <p>
                  No participation interest recorded for {profile.firstName}.
                </p>
              </div>
            )}
          </section>
        </>
      )}
      <div className="privacy-note">
        <LockKeyhole size={20} />
        <div>
          <h3>Clear expectations for every demo profile.</h3>
          <p>
            The selected identity, active child, sharing choice, saves, and
            interests are stored in this browser. A guardian and the linked
            child see the same child collection. localStorage provides no
            authentication or privacy protection. All routes and sample profiles
            remain publicly accessible.
          </p>
        </div>
      </div>
    </>
  );
}
