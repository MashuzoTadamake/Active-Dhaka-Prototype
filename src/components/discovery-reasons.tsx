import { Check, CircleAlert, Info } from "lucide-react";
import { useDemo } from "./demo-context";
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
  const { profile, account, discoveryAge } = useDemo();
  // A guest who hasn't entered an age has no eligibility yet (matches the details page).
  const unknownAge = !account && !discoveryAge;
  const eligibility = activityEligibility(activity, profile);
  const reasons = discoveryReasons(activity, preferences).filter(
    (reason) => !reason.startsWith("Suitable for age"),
  );
  return (
    <div className="profile-activity-fit">
      {unknownAge ? (
        <p className="eligibility-state">
          <Info size={14} aria-hidden="true" />
          <span>Enter a guest age above to check eligibility.</span>
        </p>
      ) : (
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
      )}
      {!unknownAge && eligibility.guardianNotice && (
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
