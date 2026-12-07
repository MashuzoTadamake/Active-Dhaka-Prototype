import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ActivityCard } from "@/components/activity-card";
import { DemoNote, PageHeading } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/components/demo-context";
import { activities } from "@/data/demo";

type CollectionView = "upcoming" | "all" | "interested";
export function MyActivitiesPage() {
  const { savedIds, interestedIds } = useDemo();
  const [view, setView] = useState<CollectionView>("upcoming");
  const saved = activities
    .filter(
      (a) => a.publicationState === "published" && savedIds.includes(a.id),
    )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const upcoming = saved.filter((a) => Date.parse(a.startsAt) > Date.now());
  const interested = activities
    .filter(
      (a) => a.publicationState === "published" && interestedIds.includes(a.id),
    )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const displayed =
    view === "upcoming" ? upcoming : view === "all" ? saved : interested;
  return (
    <>
      <PageHeading
        title="Your next chapter starts here."
        description="Keep a good idea for later, or let your curiosity lead. Your plans start with a simple save."
      >
        <Button asChild>
          <Link to="/explore">
            Find an activity <ArrowRight />
          </Link>
        </Button>
      </PageHeading>
      <DemoNote>
        Your demo collection is shared across role previews in this browser. It
        starts with a few fictional examples. Saves and interest changes stay
        after refresh when browser storage is available; they do not register
        you or reserve a seat.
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
