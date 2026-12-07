import { ArrowRight, Construction, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import type { ReactNode } from "react";

export function PageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function DemoNote({ children }: { children?: ReactNode }) {
  return (
    <div className="demo-note">
      <ShieldCheck size={19} />
      <p>
        {children ??
          "Demonstration content only. Listings, people, and verification labels are fictional. No real account or registration is created."}
      </p>
    </div>
  );
}
export function ComingNext({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="coming-next">
      <div className="coming-next-icon">
        <Construction size={22} />
      </div>
      <div>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </div>
  );
}
export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p>{description}</p>
      <Button asChild variant="outline">
        <Link to="/explore">
          Explore activities <ArrowRight />
        </Link>
      </Button>
    </div>
  );
}
