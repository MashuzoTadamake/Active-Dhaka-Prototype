import { createContext, useContext, useState, type ReactNode } from "react";
import type { Activity, DemoIdentity, DemoRole, UserProfile } from "@/types";
import {
  discoveryProfile,
  roleStorageKey,
  profileStorageKey,
  readDemoRole,
  writeDemoRole,
  readDemoSelection,
  writeDemoSelection,
  type DemoSelection,
} from "@/lib/demo-role";
import {
  readActivityState,
  activityStorageKey,
  profileActivityStorageKey,
  writeActivityState,
  toggleActivityId,
  type ActivityState,
} from "@/lib/activity-state";
import { demoChild, demoGuardian, demoProfiles } from "@/data/demo";
import {
  listingStorageKey,
  mergeListings,
  readListingChanges,
  reviewListing,
} from "@/lib/listings";
import { isAgeEligible } from "@/lib/activities";

const DemoContext = createContext<{
  activities: Activity[];
  collections: Record<string, ActivityState>;
  submitListing: (activity: Activity) => void;
  moderateListing: (
    id: string,
    decision: "published" | "rejected",
    reason?: string,
  ) => void;
  resetDemo: () => void;
  demoVersion: number;
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  identity: DemoIdentity;
  setIdentity: (identity: DemoIdentity) => void;
  profile: UserProfile;
  activeChildId: string;
  setActiveChild: (id: string) => void;
  shareAdultDetails: boolean;
  setAdultSharing: (share: boolean) => void;
  storageNotice: string;
  savedIds: string[];
  interestedIds: string[];
  toggleSave: (id: string) => void;
  toggleInterested: (id: string) => void;
  activityNotice: string;
} | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [initialListings] = useState(() => {
    try {
      return { changes: readListingChanges(window.localStorage), warning: "" };
    } catch {
      return {
        changes: [],
        warning:
          "Stored demo listings could not be loaded. Showing the examples.",
      };
    }
  });
  const [changes, setChanges] = useState(initialListings.changes);
  const [listingWarning, setListingWarning] = useState(initialListings.warning);
  const [demoVersion, setDemoVersion] = useState(0);
  const activities = mergeListings(changes);
  const knownIds = new Set(activities.map((activity) => activity.id));
  const [selection, setSelection] = useState<DemoSelection>(() => {
    try {
      return readDemoSelection(window.localStorage);
    } catch {
      return {
        identity: "adult",
        activeChildId: demoChild.id,
        shareAdultDetails: false,
      };
    }
  });
  const [role, updateRole] = useState<DemoRole>(() => {
    try {
      const stored = readDemoRole(window.localStorage);
      return stored === "admin" || stored === "organizer"
        ? stored
        : selection.identity === "guardian"
          ? "guardian"
          : "participant";
    } catch {
      return "participant";
    }
  });
  const [profileStorageNotice, setProfileStorageNotice] = useState("");
  const [initialCollections] = useState(() => {
    const collections: Record<string, ActivityState> = {};
    let warning = "";
    for (const person of demoProfiles) {
      try {
        const result = readActivityState(
          window.localStorage,
          person.id,
          knownIds,
        );
        collections[person.id] = result.state;
        if (result.warning) warning = result.warning;
      } catch {
        collections[person.id] = { savedIds: [], interestedIds: [] };
        warning =
          "Browser storage is unavailable. Activity changes will last only for this visit.";
      }
    }
    return { collections, warning };
  });
  const [collections, setCollections] = useState(
    initialCollections.collections,
  );
  const [collectionStorageNotice, setCollectionStorageNotice] = useState(
    initialCollections.warning,
  );
  const [activityNotice, setActivityNotice] = useState("");
  const profile = discoveryProfile(selection);
  const collection = collections[profile.id];

  function persistSelection(next: DemoSelection) {
    setSelection(next);
    let persisted = false;
    try {
      persisted = writeDemoSelection(window.localStorage, next);
    } catch {
      /* The demo stays usable without browser storage. */
    }
    setProfileStorageNotice(
      persisted
        ? ""
        : "Demo profile choices will last only for this visit. Browser storage could not be updated.",
    );
    setActivityNotice("");
  }
  function persistRole(next: DemoRole) {
    updateRole(next);
    try {
      if (!writeDemoRole(window.localStorage, next))
        setProfileStorageNotice(
          "Browser storage is unavailable. This demo view will reset when you reload.",
        );
    } catch {
      setProfileStorageNotice(
        "Browser storage is unavailable. This demo view will reset when you reload.",
      );
    }
  }
  function setRole(next: DemoRole) {
    if (next === "guardian")
      persistSelection({ ...selection, identity: "guardian" });
    else if (next === "participant" && selection.identity === "guardian")
      persistSelection({ ...selection, identity: "adult" });
    persistRole(next);
  }
  function setIdentity(identity: DemoIdentity) {
    persistSelection({ ...selection, identity });
    persistRole(identity === "guardian" ? "guardian" : "participant");
  }
  function setActiveChild(id: string) {
    if (demoGuardian.dependentIds.includes(id))
      persistSelection({ ...selection, activeChildId: id });
  }
  function toggleCollection(key: keyof ActivityState, id: string) {
    const activity = activities.find(
      (a) => a.id === id && a.publicationState === "published",
    );
    if (!activity) return;
    if (
      key === "interestedIds" &&
      !collection.interestedIds.includes(id) &&
      !isAgeEligible(activity, profile.age)
    ) {
      setActivityNotice(
        `${profile.firstName} does not meet this activity's age range. You can save it for comparison.`,
      );
      return;
    }
    const ids = toggleActivityId(collection[key], id, knownIds);
    const next = { ...collection, [key]: ids };
    setCollections({ ...collections, [profile.id]: next });
    let persisted = false;
    try {
      persisted = writeActivityState(window.localStorage, next, profile.id);
    } catch {
      /* Keep in-memory changes when persistence fails. */
    }
    setCollectionStorageNotice(
      persisted
        ? ""
        : "Your activity changes are available for this visit only. Browser storage could not be updated.",
    );
    const added = ids.includes(id);
    setActivityNotice(
      key === "savedIds"
        ? `${added ? "Saved for" : "Removed from saves for"} ${profile.firstName}.`
        : `${added ? "Interest marked for" : "Interest removed for"} ${profile.firstName}. No registration or guardian consent was recorded.`,
    );
  }
  function storeListing(activity: Activity) {
    const next = [
      ...changes.filter((item) => item.id !== activity.id),
      activity,
    ];
    setChanges(next);
    try {
      window.localStorage.setItem(listingStorageKey, JSON.stringify(next));
      setListingWarning("");
    } catch {
      setListingWarning(
        "Listing changes are available for this visit only. Browser storage could not be updated.",
      );
    }
  }

  function resetDemo() {
    try {
      const storage = window.localStorage;
      for (const key of [
        listingStorageKey,
        roleStorageKey,
        profileStorageKey,
        activityStorageKey,
        ...demoProfiles.map((person) => profileActivityStorageKey(person.id)),
      ]) {
        storage.removeItem(key);
      }
      setListingWarning("");
    } catch {
      setListingWarning(
        "The demo was reset for this visit. Browser storage could not be cleared.",
      );
    }
    setChanges([]);
    setSelection({
      identity: "adult",
      activeChildId: demoChild.id,
      shareAdultDetails: false,
    });
    updateRole("participant");
    setCollections(
      Object.fromEntries(
        demoProfiles.map((person) => [
          person.id,
          readActivityState({ getItem: () => null }, person.id).state,
        ]),
      ),
    );
    setProfileStorageNotice("");
    setCollectionStorageNotice("");
    setActivityNotice("Demo data reset.");
    setDemoVersion(demoVersion + 1);
  }

  return (
    <DemoContext.Provider
      value={{
        activities,
        collections,
        submitListing: storeListing,
        moderateListing: (id, decision, reason) => {
          const activity = activities.find((item) => item.id === id);
          const reviewed =
            activity && reviewListing(activity, decision, reason);
          if (reviewed) storeListing(reviewed);
        },
        resetDemo,
        demoVersion,
        role,
        setRole,
        identity: selection.identity,
        setIdentity,
        profile,
        activeChildId: selection.activeChildId,
        setActiveChild,
        shareAdultDetails: selection.shareAdultDetails,
        setAdultSharing: (share) =>
          persistSelection({ ...selection, shareAdultDetails: share }),
        storageNotice: [
          profileStorageNotice,
          collectionStorageNotice,
          listingWarning,
        ]
          .filter(Boolean)
          .join(" "),
        savedIds: collection.savedIds,
        interestedIds: collection.interestedIds,
        toggleSave: (id) => toggleCollection("savedIds", id),
        toggleInterested: (id) => toggleCollection("interestedIds", id),
        activityNotice,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}
export function useDiscoveryProfile() {
  return useDemo().profile;
}
