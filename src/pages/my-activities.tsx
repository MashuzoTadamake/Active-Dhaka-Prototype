import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ActivityCard } from "@/components/activity-card";
import { PageHeading } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useDemo } from "@/components/demo-context";
import { registrationClosed } from "@/lib/deadline-reminders";

const labels = {
  saved: "Saved Programs",
  interested: "Interested Programs",
  upcoming: "Upcoming Deadlines",
  expired: "Expired Programs",
};
type CollectionView = keyof typeof labels;

export function MyActivitiesPage() {
  const {
    activities,
    savedIds,
    savedPrograms,
    interestedIds,
    profile,
    deadlineNow,
    canParticipate,
    toggleSave,
  } = useDemo();
  const [view, setView] = useState<CollectionView>("saved");

  if (!canParticipate)
    return (
      <>
        <PageHeading
          title="My activities"
          description="Sign in as a participant or guardian to view saved programs."
        />
        <Button asChild>
          <Link to="/login">Sign In</Link>
        </Button>
      </>
    );

  const unavailable = savedIds.filter(
    (id) => !savedPrograms.some((activity) => activity.id === id),
  );
  const groups = {
    saved: savedPrograms,
    interested: activities.filter(
      (activity) =>
        (activity.publicationState === "published" ||
          activity.publicationState === "closed") &&
        interestedIds.includes(activity.id),
    ),
    upcoming: savedPrograms
      .filter(
        (activity) =>
          activity.registrationDeadline &&
          !registrationClosed(activity, deadlineNow),
      )
      .sort(
        (a, b) =>
          Date.parse(a.registrationDeadline!) -
          Date.parse(b.registrationDeadline!),
      ),
    expired: savedPrograms.filter((activity) =>
      registrationClosed(activity, deadlineNow),
    ),
  };
  const visible = groups[view];
  const showUnavailable = view === "saved" || view === "expired";
  return (
    <>
      <PageHeading
        title="My activities"
        description={`Programs for ${profile.displayName}, age ${profile.age}.`}
      >
        <Button asChild>
          <Link to="/explore">
            Explore activities <ArrowRight />
          </Link>
        </Button>
      </PageHeading>
      <div className="collection-views" aria-label="Program collections">
        {(Object.keys(labels) as CollectionView[]).map((value) => (
          <Button
            key={value}
            size="sm"
            variant={view === value ? "default" : "outline"}
            aria-pressed={view === value}
            onClick={() => setView(value)}
          >
            {labels[value]} (
            {groups[value].length +
              (value === "saved" || value === "expired"
                ? unavailable.length
                : 0)}
            )
          </Button>
        ))}
      </div>
      <section className="dashboard-section" aria-label={labels[view]}>
        {view === "upcoming" && (
          <p className="collection-summary">
            Soonest registration deadlines first. Reminders appear while Active
            Dhaka is open.
          </p>
        )}
        {view === "expired" && (
          <p className="collection-summary">
            Remove closed or unavailable programs from your saved list.
          </p>
        )}
        {visible.length > 0 && (
          <div className="activity-grid dashboard-card-grid">
            {visible.map((activity) => (
              <ActivityCard
                activity={activity}
                key={activity.id}
                showDeadlineCountdown
              />
            ))}
          </div>
        )}
        {showUnavailable && unavailable.length > 0 && (
          <div className="workflow-list">
            {unavailable.map((id) => (
              <Card className="workflow-panel" key={id}>
                <p>Unavailable saved program</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleSave(id)}
                >
                  Remove from saved programs
                </Button>
              </Card>
            ))}
          </div>
        )}
        {!visible.length && !(showUnavailable && unavailable.length) && (
          <div className="empty-state">
            <h2>
              {
                {
                  saved: "No saved programs yet",
                  interested: "No interested programs yet",
                  upcoming: "No upcoming deadlines",
                  expired: "No expired programs",
                }[view]
              }
            </h2>
            <p>
              Explore activities and save programs to keep track of them here.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
