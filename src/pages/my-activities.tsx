import { Bookmark, Heart } from "lucide-react";
import { ActivityCard } from "@/components/activity-card";
import { ComingNext, DemoNote, PageHeading } from "@/components/page-parts";
import {
  activities,
  demoUser,
  interestRecords,
  savedActivities,
} from "@/data/demo";

export function MyActivitiesPage() {
  const saved = activities.filter((a) =>
    savedActivities.some(
      (s) => s.userId === demoUser.id && s.activityId === a.id,
    ),
  );
  const interested = activities.filter((a) =>
    interestRecords.some(
      (i) =>
        i.userId === demoUser.id &&
        i.activityId === a.id &&
        i.status === "interested",
    ),
  );
  return (
    <>
      <PageHeading
        title="Your next chapter starts here."
        description="A preview of the activities you might keep close. These are fixed sample records."
      />
      <DemoNote>
        Showing fictional activity records for {demoUser.displayName}. There is
        no signed-in account, saved action, or real registration.
      </DemoNote>
      <section className="dashboard-section">
        <div className="dashboard-section-title">
          <h2>
            <Bookmark size={20} />
            Saved for later
          </h2>
          <span>{saved.length} sample activities</span>
        </div>
        <div className="activity-grid dashboard-card-grid">
          {saved.map((a) => (
            <ActivityCard key={a.id} activity={a} />
          ))}
        </div>
      </section>
      <section className="dashboard-section">
        <h2 className="icon-heading">
          <Heart size={20} />
          Interested in
        </h2>
        {interested.map((a) => (
          <div key={a.id} className="sample-interest">
            <strong>{a.title}</strong>
            <span>Sample interest recorded · {a.neighborhood}</span>
          </div>
        ))}
      </section>
      <ComingNext title="A home for your plans">
        Saving, expressing interest, registration, and status updates will be
        added in a later prompt. Explore and detail links are ready today.
      </ComingNext>
    </>
  );
}
