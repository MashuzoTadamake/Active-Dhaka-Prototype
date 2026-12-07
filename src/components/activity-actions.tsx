import { Bookmark, Heart } from "lucide-react";
import { isAgeEligible } from "@/lib/activities";
import { useDemo } from "./demo-context";
import { Button } from "./ui/button";
import type { Activity } from "@/types";

export function ActivityActions({ activity }: { activity: Activity }) {
  const { savedIds, interestedIds, toggleSave, toggleInterested, profile } =
    useDemo();
  const saved = savedIds.includes(activity.id);
  const interested = interestedIds.includes(activity.id);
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
        disabled={!interested && !isAgeEligible(activity, profile.age)}
        aria-pressed={interested}
        onClick={() => toggleInterested(activity.id)}
      >
        <Heart className={interested ? "fill-current" : ""} />
        {interested ? "Interested" : "Interested?"}
      </Button>
    </div>
  );
}
