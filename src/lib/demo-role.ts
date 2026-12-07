import type { DemoRole } from "../types/index.ts";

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
