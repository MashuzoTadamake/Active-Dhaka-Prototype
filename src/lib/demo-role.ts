import {
  demoChild,
  demoTeen,
  demoUser,
  demoGuardian,
  demoProfiles,
} from "../data/demo.ts";
import type {
  DemoIdentity,
  UserProfile,
  GuardianProfile,
  DemoRole,
} from "../types/index.ts";

export const roleLabels: Record<DemoRole, string> = {
  participant: "Participant",
  guardian: "Guardian",
  organizer: "Organizer",
  admin: "Admin",
};
export const roleStorageKey = "active-dhaka:demo-role:v1";
export function isDemoRole(value: unknown): value is DemoRole {
  return typeof value === "string" && Object.hasOwn(roleLabels, value);
}
export function readDemoRole(storage: Pick<Storage, "getItem">): DemoRole {
  try {
    const stored = storage.getItem(roleStorageKey);
    return isDemoRole(stored) ? stored : "participant";
  } catch {
    return "participant";
  }
}
export function writeDemoRole(
  storage: Pick<Storage, "setItem">,
  role: DemoRole,
): boolean {
  try {
    storage.setItem(roleStorageKey, role);
    return true;
  } catch {
    return false;
  }
}

export const identityLabels: Record<DemoIdentity, string> = {
  child: "Child · Riya, 10",
  teen: "Teen · Nabil, 16",
  adult: "Adult · Ariyan, 21",
  guardian: "Guardian · Samira, 36",
};
export interface DemoSelection {
  identity: DemoIdentity;
  activeChildId: string;
  shareAdultDetails: boolean;
}
export const profileStorageKey = "active-dhaka:demo-profile:v1";
export function isDemoIdentity(value: unknown): value is DemoIdentity {
  return typeof value === "string" && Object.hasOwn(identityLabels, value);
}
export function readDemoSelection(
  storage: Pick<Storage, "getItem">,
): DemoSelection {
  const fallback: DemoSelection = {
    identity: "adult",
    activeChildId: demoChild.id,
    shareAdultDetails: false,
  };
  try {
    const raw = storage.getItem(profileStorageKey);
    if (raw === null)
      return {
        ...fallback,
        identity: readDemoRole(storage) === "guardian" ? "guardian" : "adult",
      };
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return fallback;
    return {
      identity:
        "identity" in value && isDemoIdentity(value.identity)
          ? value.identity
          : fallback.identity,
      activeChildId:
        "activeChildId" in value &&
        typeof value.activeChildId === "string" &&
        demoGuardian.dependentIds.includes(value.activeChildId)
          ? value.activeChildId
          : fallback.activeChildId,
      shareAdultDetails:
        "shareAdultDetails" in value && value.shareAdultDetails === true,
    };
  } catch {
    return fallback;
  }
}
export function writeDemoSelection(
  storage: Pick<Storage, "setItem">,
  selection: DemoSelection,
) {
  try {
    storage.setItem(profileStorageKey, JSON.stringify(selection));
    return true;
  } catch {
    return false;
  }
}
export function discoveryProfile(selection: DemoSelection) {
  if (selection.identity === "child") return demoChild;
  if (selection.identity === "teen") return demoTeen;
  if (selection.identity === "guardian")
    return (
      demoProfiles.find(
        (p) =>
          p.id === selection.activeChildId &&
          demoGuardian.dependentIds.includes(p.id),
      ) ?? demoChild
    );
  return demoUser;
}

export function organizerInformation(
  profile: UserProfile,
  shareAdultDetails: boolean,
  guardian?: GuardianProfile,
) {
  const fields: [string, string][] = [];
  let rule: string;
  if (profile.age < 13) {
    rule = "Under 13: child first name and age, plus guardian contact details.";
    fields.push(
      ["Child first name", profile.firstName],
      ["Child age", String(profile.age)],
    );
    if (guardian && profile.guardianId === guardian.id)
      fields.push(
        ["Guardian name", guardian.displayName],
        ["Guardian email", guardian.email],
        ["Guardian phone", guardian.phone],
      );
    else
      fields.push([
        "Guardian contact",
        "Not available — a guardian contact is needed.",
      ]);
  } else if (profile.age < 18) {
    rule = "Ages 13–17: first name and age only. No contact details.";
    fields.push(
      ["First name", profile.firstName],
      ["Age", String(profile.age)],
    );
  } else {
    rule =
      "Ages 18+: fictional name, email, and phone only when you choose to include them.";
    if (shareAdultDetails) {
      fields.push(["Name", profile.displayName]);
      if (profile.email) fields.push(["Email", profile.email]);
      if (profile.phone) fields.push(["Phone", profile.phone]);
    }
  }
  return { rule, fields };
}
