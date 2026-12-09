import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ActivityCard } from "@/components/activity-card";
import { DemoNote, PageHeading } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/components/demo-context";

type CollectionView = "upcoming" | "all" | "interested";
export function MyActivitiesPage() {
  const {
    activities,
    savedIds,
    interestedIds,
    profile,
    identity,
    canParticipate,
  } = useDemo();
  const [view, setView] = useState<CollectionView>("upcoming");
  if (!canParticipate)
    return (
      <>
        <PageHeading
          title="My activities"
          description="Log in as a demo participant or guardian to manage saved activities and interest."
        />
        <Button asChild>
          <Link to="/login">Go to demo login</Link>
        </Button>
      </>
    );
  const saved = activities
    .filter(
      (a) =>
        ["published", "closed"].includes(a.publicationState) &&
        savedIds.includes(a.id),
    )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const upcoming = saved.filter((a) => Date.parse(a.startsAt) > Date.now());
  const interested = activities
    .filter(
      (a) =>
        ["published", "closed"].includes(a.publicationState) &&
        interestedIds.includes(a.id),
    )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const displayed =
    view === "upcoming" ? upcoming : view === "all" ? saved : interested;
  return (
    <>
      <PageHeading
        title={
          identity === "guardian"
            ? `Plans for ${profile.firstName}.`
            : "Your next chapter starts here."
        }
        description={`Saved activities and participation interest for ${profile.displayName}, age ${profile.age}. Switch demo profiles to compare separate collections.`}
      >
        <Button asChild>
          <Link to="/explore">
            Find an activity <ArrowRight />
          </Link>
        </Button>
      </PageHeading>
      <DemoNote>
        This collection belongs to the fictional profile of {profile.firstName},
        age {profile.age}. A guardian sees the same collection when managing
        this profile. Saves and interest changes stay after refresh when browser
        storage is available; they do not register this profile or record
        guardian consent.
      </DemoNote>
      <div className="collection-views" aria-label="Activity collection view">
        {(
          [
            ["upcoming", `Upcoming saved (${upcoming.length})`],
            ["all", `All saved (${saved.length})`],
            ["interested", `Interested (${interested.length})`],
          ] as [CollectionView, string][]
        ).map(([value, label]) => (
          <Button
            key={value}
            size="sm"
            variant={view === value ? "default" : "outline"}
            aria-pressed={view === value}
            onClick={() => setView(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      <p className="collection-summary" role="status">
        {displayed.length} {displayed.length === 1 ? "activity" : "activities"}{" "}
        ·{" "}
        {view === "upcoming"
          ? "Yet to start · soonest first"
          : view === "interested"
            ? "Interest only, not a registration"
            : "Includes past and upcoming saves"}
      </p>
      {displayed.length ? (
        <div className="activity-grid dashboard-card-grid">
          {displayed.map((a) => (
            <ActivityCard key={a.id} activity={a} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>
            {view === "upcoming"
              ? "A little space for your next plan."
              : view === "all"
                ? "Your saved list is a fresh start."
                : "Follow something that interests you."}
          </h2>
          <p>
            {view === "upcoming" && saved.length
              ? "Your saved activities have already started. View all saved activities or find something new."
              : "Explore the sample activities and use Save or Interested to keep them here."}
          </p>
          {view === "upcoming" && saved.length > 0 && (
            <Button variant="outline" onClick={() => setView("all")}>
              View all saved
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to="/explore">
              Explore activities <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}
