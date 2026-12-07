import { Badge } from "@/components/ui/badge";
import { ComingNext, DemoNote, PageHeading } from "@/components/page-parts";
import { activities, organizers } from "@/data/demo";

export function AdminPage() {
  return (
    <>
      <PageHeading
        title="A thoughtful view behind the scenes."
        description="A read-only preview of activity moderation and organizer verification."
      />
      <DemoNote>
        This admin route is open for the faculty demonstration. It has no
        authorization controls, real reports, or moderation actions.
      </DemoNote>
      <div className="workspace-stats">
        <div>
          <strong>{activities.length}</strong>
          <span>Total sample listings</span>
        </div>
        <div>
          <strong>
            {
              activities.filter((a) => a.publicationState === "published")
                .length
            }
          </strong>
          <span>Published samples</span>
        </div>
        <div>
          <strong>
            {
              organizers.filter((o) => o.verificationStatus === "pending")
                .length
            }
          </strong>
          <span>Sample verification requests</span>
        </div>
      </div>
      <section className="dashboard-section">
        <h2>Publication overview</h2>
        <div className="table-scroll admin-table">
          <table>
            <caption className="sr-only">
              All 15 fictional listings and their publication states
            </caption>
            <thead>
              <tr>
                <th scope="col">Activity</th>
                <th scope="col">Neighborhood</th>
                <th scope="col">Publication state</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.title}</strong>
                    <span>
                      {organizers.find((o) => o.id === a.organizerId)?.name}
                    </span>
                  </td>
                  <td>{a.neighborhood}</td>
                  <td>
                    <Badge className={`status-${a.publicationState}`}>
                      {a.publicationState}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="dashboard-section">
        <h2>Organizer verification preview</h2>
        <div className="organizer-list">
          {organizers.map((o) => (
            <div key={o.id}>
              <div>
                <strong>{o.name}</strong>
                <span>{o.neighborhood} · Fictional organizer</span>
              </div>
              <Badge className={`status-${o.verificationStatus}`}>
                {o.verificationStatus} · sample
              </Badge>
            </div>
          ))}
        </div>
      </section>
      <ComingNext title="Clear decisions, with context">
        A future prompt can add review details, approval and change-request
        actions, and a demo moderation history. No actions are active in this
        foundation.
      </ComingNext>
    </>
  );
}
