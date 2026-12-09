import type { UserProfile } from "../types/index.ts";

// Reset also removes the settings left by the original role switcher.
export const roleStorageKey = "active-dhaka:demo-role:v1";
export const profileStorageKey = "active-dhaka:demo-profile:v1";

export function organizerInformation(
  profile: UserProfile,
  guardian?: Pick<UserProfile, "id" | "displayName" | "email" | "phone">,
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
        ["Guardian email", guardian.email ?? "Not provided"],
        ["Guardian phone", guardian.phone ?? "Not provided"],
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
    rule = "Ages 18+: fictional name, email, and phone.";
    fields.push(["Name", profile.displayName]);
    if (profile.email) fields.push(["Email", profile.email]);
    if (profile.phone) fields.push(["Phone", profile.phone]);
  }
  return { rule, fields };
}
