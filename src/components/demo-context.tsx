import { createContext, useContext, useState, type ReactNode } from "react";
import type { DemoIdentity, DemoRole, UserProfile } from "@/types";
import {
  discoveryProfile,
  readDemoRole,
  writeDemoRole,
  readDemoSelection,
  writeDemoSelection,
  type DemoSelection,
} from "@/lib/demo-role";
import {
  readActivityState,
  writeActivityState,
  toggleActivityId,
  type ActivityState,
} from "@/lib/activity-state";
import { activities, demoChild, demoGuardian, demoProfiles } from "@/data/demo";
import { isAgeEligible } from "@/lib/activities";

const DemoContext = createContext<{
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
        const result = readActivityState(window.localStorage, person.id);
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
    const ids = toggleActivityId(collection[key], id);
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
  return (
    <DemoContext.Provider
      value={{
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
        storageNotice: [profileStorageNotice, collectionStorageNotice]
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
