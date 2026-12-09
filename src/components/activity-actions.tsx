import { Bookmark, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { isAgeEligible, registrationStatus } from "@/lib/activities";
import { useDemo } from "./demo-context";
import { Button } from "./ui/button";
import type { Activity } from "@/types";

export function ActivityActions({ activity }: { activity: Activity }) {
  const {
    savedIds,
    interestedIds,
    toggleSave,
    toggleInterested,
    profile,
    canParticipate,
    account,
  } = useDemo();
  const saved = savedIds.includes(activity.id);
  const interested = interestedIds.includes(activity.id);
  if (!canParticipate)
    return !account && activity.publicationState === "published" ? (
      <Link className="text-link" to="/login">
        Log in to save or express interest
      </Link>
    ) : null;
  return (
    <div className="activity-actions">
      <Button
        size="sm"
        variant={saved ? "secondary" : "outline"}
        aria-label={
          saved
            ? `Remove ${activity.title} from saved activities`
            : `Save ${activity.title}`
        }
        disabled={!saved && activity.publicationState !== "published"}
        aria-pressed={saved}
        onClick={() => toggleSave(activity.id)}
      >
        <Bookmark className={saved ? "fill-current" : ""} />
        {saved ? "Saved" : "Save"}
      </Button>
      <Button
        size="sm"
        variant={interested ? "secondary" : "ghost"}
        aria-label={
          interested
            ? `Remove interest in ${activity.title}`
            : `Mark interested in ${activity.title}`
        }
        disabled={
          !interested &&
          (activity.publicationState !== "published" ||
            Boolean(registrationStatus(activity)) ||
            !isAgeEligible(activity, profile.age))
        }
        aria-pressed={interested}
        onClick={() => toggleInterested(activity.id)}
      >
        <Heart className={interested ? "fill-current" : ""} />
        {interested ? "Withdraw interest" : "Interested"}
      </Button>
    </div>
  );
}
