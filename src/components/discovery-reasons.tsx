import { Check } from "lucide-react";
import { discoveryReasons, type DiscoveryPreferences } from "@/lib/activities";
import type { Activity } from "@/types";

export function DiscoveryReasons({
  activity,
  preferences,
}: {
  activity: Activity;
  preferences: DiscoveryPreferences;
}) {
  const reasons = discoveryReasons(activity, preferences);
  if (!reasons.length) return null;
  return (
    <ul className="match-reasons" aria-label="Why this activity matches">
      {reasons.map((reason) => (
        <li key={reason}>
          <Check size={12} aria-hidden="true" />
          {reason}
        </li>
      ))}
    </ul>
  );
}
