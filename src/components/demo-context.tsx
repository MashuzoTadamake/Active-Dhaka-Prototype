import { createContext, useContext, useState, type ReactNode } from "react";
import type { DemoRole } from "@/types";
import { readDemoRole, writeDemoRole } from "@/lib/demo-role";
import {
  readActivityState,
  writeActivityState,
  toggleActivityId,
  type ActivityState,
} from "@/lib/activity-state";
import { demoUser, demoChild } from "@/data/demo";

const DemoContext = createContext<{
  role: DemoRole;
  setRole: (role: DemoRole) => void;
  storageNotice: string;
  savedIds: string[];
  interestedIds: string[];
  toggleSave: (id: string) => void;
  toggleInterested: (id: string) => void;
  activityNotice: string;
} | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, updateRole] = useState<DemoRole>(() => {
    try {
      return readDemoRole(window.localStorage);
    } catch {
      return "participant";
    }
  });
  const [roleStorageNotice, setRoleStorageNotice] = useState("");
  const [initialCollection] = useState(() => {
    try {
      return readActivityState(window.localStorage);
    } catch {
      return {
        state: { savedIds: [], interestedIds: [] },
        warning:
          "Browser storage is unavailable. Activity changes will last only for this visit.",
      };
    }
  });
  const [collection, setCollection] = useState<ActivityState>(
    initialCollection.state,
  );
  const [collectionStorageNotice, setCollectionStorageNotice] = useState(
    initialCollection.warning,
  );
  const [activityNotice, setActivityNotice] = useState("");
  function setRole(next: DemoRole) {
    updateRole(next);
    let persisted = false;
    try {
      persisted = writeDemoRole(window.localStorage, next);
    } catch {
      /* Browser storage may be disabled. */
    }
    setRoleStorageNotice(
      persisted
        ? ""
        : "Browser storage is unavailable. This demo view will reset when you reload.",
    );
  }
  function toggleCollection(key: keyof ActivityState, id: string) {
    const ids = toggleActivityId(collection[key], id);
    if (ids === collection[key]) return;
    const next = { ...collection, [key]: ids };
    setCollection(next);
    let persisted = false;
    try {
      persisted = writeActivityState(window.localStorage, next);
    } catch {
      /* Keep the in-memory collection usable. */
    }
    setCollectionStorageNotice(
      persisted
        ? ""
        : "Your activity changes are available for this visit only. Browser storage could not be updated.",
    );
    const added = ids.includes(id);
    setActivityNotice(
      key === "savedIds"
        ? added
          ? "Activity saved to your demo collection."
          : "Activity removed from saved activities."
        : added
          ? "Activity marked as interested. This is not a registration."
          : "Interest removed from this activity.",
    );
  }
  return (
    <DemoContext.Provider
      value={{
        role,
        setRole,
        storageNotice: [roleStorageNotice, collectionStorageNotice]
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
  const { role } = useDemo();
  return role === "guardian" ? demoChild : demoUser;
}
