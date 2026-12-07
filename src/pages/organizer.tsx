import { CalendarDays, ClipboardList, Plus, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ComingNext, DemoNote, PageHeading } from "@/components/page-parts";
import { activities, organizers, submissions } from "@/data/demo";
import { formatDate } from "@/lib/activities";

export function OrganizerPage() {
  const organizer = organizers.find((o) => o.id === "o5")!;
  const listings = activities.filter((a) => a.organizerId === organizer.id);
  return (
    <>
      <PageHeading
        title="Good things start with you."
        description="The organizer workspace foundation. Bring a local idea into focus."
      >
        <Button disabled>
          <Plus />
          Create activity · later
        </Button>
      </PageHeading>
      <DemoNote>
        Organizer preview for {organizer.name}. Sample submission states only;
        nothing can be submitted, published, or verified here yet.
      </DemoNote>
      <Card className="organizer-overview">
        <div className="organizer-avatar">NC</div>
        <div>
          <h2>{organizer.name}</h2>
          <p>{organizer.neighborhood}, Dhaka · Fictional organizer</p>
        </div>
        <Badge className="status-pending">
          <ShieldCheck size={13} />
          Verification pending · sample
        </Badge>
      </Card>
      <div className="workspace-stats">
        <div>
          <ClipboardList size={20} />
          <strong>{listings.length}</strong>
          <span>Sample listings</span>
        </div>
        <div>
          <CalendarDays size={20} />
          <strong>
            {listings.filter((a) => a.publicationState === "pending").length}
          </strong>
          <span>Awaiting demo review</span>
        </div>
        <div>
          <ShieldCheck size={20} />
          <strong>
            {listings.filter((a) => a.publicationState === "published").length}
          </strong>
          <span>Published listings</span>
        </div>
      </div>
      <section className="dashboard-section">
        <h2>Your activity submissions</h2>
        <div className="table-scroll">
          <table>
            <caption className="sr-only">
              Fictional submissions from Neighbourhood Circle
            </caption>
            <thead>
              <tr>
                <th scope="col">Activity</th>
                <th scope="col">Date</th>
                <th scope="col">State</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.title}</strong>
                    <span>{a.neighborhood}</span>
                    {submissions.find((s) => s.activityId === a.id)
                      ?.reviewNote && (
                      <p className="review-note">
                        {
                          submissions.find((s) => s.activityId === a.id)
                            ?.reviewNote
                        }
                      </p>
                    )}
                  </td>
                  <td>{formatDate(a.startsAt, { year: "numeric" })}</td>
                  <td>
                    <Badge className={`status-${a.publicationState}`}>
                      {a.publicationState === "rejected"
                        ? "Changes requested"
                        : a.publicationState}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <ComingNext title="From an idea to a community activity">
        The submission model and publication states are ready for a future
        create-and-review flow. Editing, verification requests, and participant
        management are not implemented yet.
      </ComingNext>
    </>
  );
}
