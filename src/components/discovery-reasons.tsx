import { Check, CircleAlert } from "lucide-react";
import { useDiscoveryProfile } from "./demo-context";
import {
  activityEligibility,
  discoveryReasons,
  type DiscoveryPreferences,
} from "@/lib/activities";
import type { Activity } from "@/types";

export function DiscoveryReasons({
  activity,
  preferences,
}: {
  activity: Activity;
  preferences: DiscoveryPreferences;
}) {
  const profile = useDiscoveryProfile();
  const eligibility = activityEligibility(activity, profile);
  const reasons = discoveryReasons(activity, preferences).filter(
    (reason) => !reason.startsWith("Suitable for age"),
  );
  return (
    <div className="profile-activity-fit">
      <p
        className={`eligibility-state ${eligibility.eligible ? "age-suitable" : "age-unsuitable"}`}
      >
        {eligibility.eligible ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <CircleAlert size={14} aria-hidden="true" />
        )}
        <span>{eligibility.reason}</span>
      </p>
      {eligibility.guardianNotice && (
        <p className="guardian-requirement">{eligibility.guardianNotice}</p>
      )}
      <ul className="match-reasons" aria-label="Why this activity matches">
        {reasons.map((reason) => (
          <li key={reason}>
            <Check size={12} aria-hidden="true" />
            {reason}
          </li>
        ))}
      </ul>
    </div>
  );
}
