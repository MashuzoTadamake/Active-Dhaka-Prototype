import { Link } from "react-router-dom";
import { ArrowUpRight, LockKeyhole, MapPin, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ComingNext, DemoNote, PageHeading } from "@/components/page-parts";
import { demoChild, demoGuardian, demoUser } from "@/data/demo";
import { categoryLabels } from "@/lib/activities";
import { useDemo } from "@/components/demo-context";

export function ProfilePage() {
  const { role } = useDemo();
  const isGuardian = role === "guardian";
  return (
    <>
      <PageHeading
        title={
          isGuardian
            ? "A little discovery, together."
            : "A profile that feels like you."
        }
        description="A preview of personal interests, age-aware discovery, and a guardian’s view."
      />
      <DemoNote>
        All profile information below is fictional. Do not enter personal or
        child information. This prototype does not provide authentication,
        private accounts, or guardian protection.
      </DemoNote>
      <Card className="profile-card">
        <div className="profile-top">
          <div className="profile-avatar">{isGuardian ? "SR" : "AR"}</div>
          <div>
            <h2>
              {isGuardian ? demoGuardian.displayName : demoUser.displayName}
            </h2>
            <p>
              <MapPin size={14} />
              {demoUser.neighborhood}, Dhaka
            </p>
          </div>
          <Badge>Sample {isGuardian ? "guardian" : "participant"}</Badge>
        </div>
        <dl className="profile-facts">
          <div>
            <dt>{isGuardian ? "Relationship" : "Age"}</dt>
            <dd>
              {isGuardian ? demoGuardian.relationship : `${demoUser.age} years`}
            </dd>
          </div>
          <div>
            <dt>Profile visibility</dt>
            <dd>Demo preview only</dd>
          </div>
        </dl>
        <h3>Interests to explore</h3>
        <div className="interest-tags">
          {demoUser.interests.map((id) => (
            <Link to={`/explore?category=${id}`} key={id}>
              {categoryLabels[id]}
              <ArrowUpRight size={13} />
            </Link>
          ))}
        </div>
      </Card>
      <section className="dashboard-section">
        <div className="dashboard-section-title">
          <h2>
            <Users size={20} />
            Guardian dashboard preview
          </h2>
          <Badge>Fictional family</Badge>
        </div>
        <Card className="dependent-card">
          <div>
            <span className="child-avatar">RR</span>
            <div>
              <h3>{demoChild.displayName}</h3>
              <p>
                Age {demoChild.age} · {demoChild.neighborhood}
              </p>
            </div>
          </div>
          <div className="dependent-interests">
            {demoChild.interests.map((i) => (
              <Badge key={i}>{categoryLabels[i]}</Badge>
            ))}
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/explore?category=learning">
              Explore learning <ArrowUpRight />
            </Link>
          </Button>
        </Card>
      </section>
      <div className="privacy-note">
        <LockKeyhole size={20} />
        <div>
          <h3>Privacy starts with clear expectations.</h3>
          <p>
            Your demo role, saved activities, and interest choices are stored in
            this browser. localStorage is not authentication or privacy
            protection. All routes and sample profiles are publicly accessible.
          </p>
        </div>
      </div>
      <ComingNext title="Personalization with a purpose">
        Profile editing, linked dependents, and guardian consent are planned.
        Discovery now uses simple age, interest, budget, and area rules. This
        page establishes their layout and data types.
      </ComingNext>
    </>
  );
}
