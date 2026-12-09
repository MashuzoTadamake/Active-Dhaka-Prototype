import {
  demoChild,
  demoGuardian,
  demoTeen,
  demoUser,
  organizers,
} from "../data/demo.ts";
import type { DemoRole, Organizer, UserProfile } from "../types/index.ts";

export const demoPassword = "ActiveDemo2026";
export const accountsKey = "active-dhaka:accounts:v1";
export const sessionKey = "active-dhaka:session:v1";
export const sessionDuration = 7 * 24 * 60 * 60 * 1000;
export const organizationTypes = [
  "NGO",
  "company",
  "academy",
  "club",
  "university",
  "individual",
] as const;

export interface Account extends UserProfile {
  role: DemoRole;
  dateOfBirth?: string;
  suspended?: boolean;
  organization?: Organizer;
}
export interface Session {
  accountId: string;
  lastActive: number;
}
export interface AccountAudit {
  accountId: string;
  administrator: string;
  at: string;
  suspended: boolean;
}

export const seedAccounts: Account[] = [
  { ...demoUser, role: "participant" },
  {
    ...demoTeen,
    guardianId: undefined,
    email: "nabil.teen@example.invalid",
    role: "participant",
  },
  {
    ...demoChild,
    role: "participant",
    dateOfBirth: `${new Date().getFullYear() - 10}-01-01`,
  },
  {
    ...demoGuardian,
    firstName: "Samira",
    role: "guardian",
    interests: ["arts", "learning"],
  },
  ...organizers.map((organization): Account => ({
    id: organization.id,
    firstName: organization.name,
    displayName: organization.name,
    email: `organizer-${organization.id}@example.invalid`,
    role: "organizer",
    age: 32,
    neighborhood: organization.neighborhood,
    interests: [],
    isDemo: true,
    organization: { ...organization, type: "club", phone: "01XXX-000-301" },
  })),
  {
    id: "admin-demo",
    firstName: "Demo",
    displayName: "Demo Administrator",
    role: "admin",
    age: 35,
    neighborhood: "Dhaka",
    interests: [],
    email: "admin@example.invalid",
    isDemo: true,
  },
];

export function ageOn(
  dateOfBirth: string,
  today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" }),
) {
  const parsed = new Date(dateOfBirth + "T00:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) ||
    !Number.isFinite(+parsed) ||
    parsed.toISOString().slice(0, 10) !== dateOfBirth ||
    dateOfBirth > today
  )
    return null;
  const age =
    Number(today.slice(0, 4)) -
    Number(dateOfBirth.slice(0, 4)) -
    Number(today.slice(5) < dateOfBirth.slice(5));
  return age <= 120 ? age : null;
}
export function ageBracket(age: number) {
  return age < 13 ? "Child" : age < 18 ? "Teen" : "Adult";
}
export function canLogin(account: Account) {
  return !account.guardianId && account.age >= 13 && Boolean(account.email);
}
export function loginAccount(
  accounts: Account[],
  email: string,
  password: string,
) {
  return accounts.find(
    (account) =>
      canLogin(account) &&
      !account.suspended &&
      account.email === email.trim().toLowerCase() &&
      password === demoPassword,
  );
}
export function sessionAccount(
  accounts: Account[],
  session: Session | null,
  now = Date.now(),
) {
  if (
    !session ||
    !Number.isFinite(session.lastActive) ||
    session.lastActive > now ||
    now - session.lastActive >= sessionDuration
  )
    return undefined;
  return accounts.find(
    (account) =>
      account.id === session.accountId &&
      canLogin(account) &&
      !account.suspended,
  );
}
function fictionalPhone(value: string) {
  return /^(?=.*[0-9])(?=.*x)[+0-9x() -]{7,32}$/i.test(value);
}
export function organizationFrom(
  form: FormData,
  accountId: string,
): Organizer | null {
  const name = String(form.get("organization") ?? "").trim();
  const type = organizationTypes.find(
    (type) => type === form.get("organizationType"),
  );
  const phone = String(form.get("phone") ?? "").trim();
  const neighborhood = String(form.get("areaServed") ?? "").trim();
  if (!name || !type || !fictionalPhone(phone) || !neighborhood) return null;
  return {
    id: accountId,
    name,
    type,
    phone,
    neighborhood,
    description: "Fictional organizer profile",
    verificationStatus: "pending",
    isDemo: true,
  };
}
export function registerAccount(form: FormData, accounts: Account[]) {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const dateOfBirth = String(form.get("dateOfBirth") ?? "");
  const age = ageOn(dateOfBirth);
  const role = form.get("role");
  if (!name) return { error: "Enter a fictional name." } as const;
  if (age === null) return { error: "Enter a valid date of birth." } as const;
  if (age < 13)
    return {
      error:
        "Children under 13 need a guardian account. Ask a guardian to create a child profile.",
    } as const;
  if (role !== "participant" && role !== "guardian" && role !== "organizer")
    return { error: "Choose an account type." } as const;
  if (role !== "participant" && age < 18)
    return { error: "Guardians and organizers must be 18 or older." } as const;
  if (
    !/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)*\.(?:invalid|test|example)$|^[^@\s]+@example\.(?:com|net|org)$/.test(
      email,
    )
  )
    return {
      error: "Enter a fictional email, such as name@example.invalid.",
    } as const;
  if (accounts.some((account) => account.email === email))
    return { error: "An account already uses that email." } as const;
  if (String(form.get("password") ?? "").length < 8)
    return {
      error: "The demo password must have at least eight characters.",
    } as const;
  if (form.get("password") !== demoPassword)
    return {
      error: `Use the fictional demo password ${demoPassword}.`,
    } as const;
  const id = crypto.randomUUID();
  const organization =
    role === "organizer" ? organizationFrom(form, id) : undefined;
  if (organization === null)
    return {
      error:
        "Enter the organization name, type, fictional phone with X placeholders, and area served.",
    } as const;
  const phone = String(form.get("phone") ?? "").trim();
  if (age >= 18 && !fictionalPhone(phone))
    return {
      error:
        "Enter a fictional phone number with X placeholders, such as 01XXX-000-401.",
    } as const;
  const account: Account = {
    id,
    dateOfBirth,
    email,
    age,
    role,
    firstName: name.split(/\s+/)[0],
    displayName: name,
    phone: age >= 18 ? phone : undefined,
    neighborhood: organization?.neighborhood ?? "Dhaka",
    organization,
    interests: [],
    isDemo: true,
  };
  return { account } as const;
}
export function readAccounts(storage: Pick<Storage, "getItem">): {
  accounts: Account[];
  audit: AccountAudit[];
} {
  const payload = JSON.parse(storage.getItem(accountsKey) ?? "{}");
  const saved = Array.isArray(payload?.accounts)
    ? payload.accounts
    : seedAccounts;
  const accounts = saved
    .filter(
      (a: Account | null) =>
        a &&
        a.isDemo === true &&
        typeof a.id === "string" &&
        typeof a.displayName === "string" &&
        typeof a.firstName === "string" &&
        Array.isArray(a.interests) &&
        typeof a.neighborhood === "string" &&
        ["participant", "guardian", "organizer", "admin"].includes(a.role) &&
        Number.isFinite(a.age),
    )
    .map((a: Account) => ({
      ...a,
      age: a.dateOfBirth ? (ageOn(a.dateOfBirth) ?? a.age) : a.age,
    }));
  return {
    accounts: Array.isArray(payload?.accounts) ? accounts : seedAccounts,
    audit: Array.isArray(payload?.audit)
      ? payload.audit.filter(
          (a: AccountAudit | null) =>
            a &&
            typeof a.accountId === "string" &&
            typeof a.administrator === "string" &&
            typeof a.at === "string",
        )
      : [],
  };
}
