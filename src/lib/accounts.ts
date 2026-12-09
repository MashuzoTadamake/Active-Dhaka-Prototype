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
  teenConsent?: {
    guardianAccountId: string;
    status: "pending" | "approved" | "rejected";
    requestedAt: string;
    decidedAt?: string;
  };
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
    organization: {
      ...organization,
      type: organization.type ?? "club",
      phone: organization.phone ?? "01XXX-000-301",
    },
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

export function todayInDhaka() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });
}

export function demoBirthday(age: number, today = todayInDhaka()) {
  const year = Number(today.slice(0, 4)) - age;
  const birthday = `${year}${today.slice(4)}`;
  return ageOn(birthday, today) === null ? `${year}-02-28` : birthday;
}

export function ageOn(dateOfBirth: string, today = todayInDhaka()) {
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
export const accountStatusLabels = {
  active: "Active",
  pending: "Pending Guardian Approval",
  rejected: "Guardian Consent Rejected",
  suspended: "Suspended",
};
export function accountStatus(
  account: Account,
): keyof typeof accountStatusLabels {
  if (account.suspended) return "suspended";
  const status = account.teenConsent?.status;
  return status === "pending" || status === "rejected" ? status : "active";
}
export function loginAccount(
  accounts: Account[],
  email: string,
  password: string,
  guardianOnly = false,
) {
  const account = accounts.find(
    (person) => canLogin(person) && person.email === email.trim().toLowerCase(),
  );
  if (!account || password !== demoPassword)
    return { error: "Unable to log in with those demo credentials." } as const;
  const status = accountStatus(account);
  if (status === "suspended")
    return { error: "This demo account is suspended." } as const;
  if (status === "pending")
    return {
      error:
        "Pending Guardian Approval. Ask your guardian to review the request in their demo dashboard.",
    } as const;
  if (status === "rejected")
    return {
      error:
        "Guardian consent was rejected. Submit a new request to try again.",
      canRetry: true,
    } as const;
  if (guardianOnly && account.role !== "guardian")
    return {
      error: "Use a guardian account to continue with this demo.",
    } as const;
  return { account } as const;
}

export function decideTeenConsent(
  guardian: Account | undefined,
  teen: Account | undefined,
  decision: "approved" | "rejected",
  now = new Date(),
) {
  if (
    guardian?.role !== "guardian" ||
    guardian.age < 18 ||
    guardian.suspended ||
    !teen?.teenConsent ||
    teen.teenConsent.guardianAccountId !== guardian.id ||
    teen.teenConsent.status !== "pending" ||
    teen.suspended
  )
    return null;
  return {
    ...teen,
    teenConsent: {
      ...teen.teenConsent,
      status: decision,
      decidedAt: now.toISOString(),
    },
  };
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
      accountStatus(account) === "active",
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
  const existing = accounts.find((account) => account.email === email);
  const retry =
    existing?.teenConsent?.status === "rejected" &&
    !existing.suspended &&
    age < 18 &&
    existing.dateOfBirth === dateOfBirth &&
    role === "participant" &&
    form.get("retry") === "true";
  if (existing && !retry)
    return { error: "An account already uses that email." } as const;
  if (String(form.get("password") ?? "").length < 8)
    return {
      error: "The demo password must have at least eight characters.",
    } as const;
  if (form.get("password") !== demoPassword)
    return {
      error: `Use the fictional demo password ${demoPassword}.`,
    } as const;
  const guardianEmail = String(form.get("guardianEmail") ?? "")
    .trim()
    .toLowerCase();
  const guardian =
    age < 18
      ? accounts.find(
          (person) =>
            person.email === guardianEmail &&
            person.role === "guardian" &&
            person.age >= 18 &&
            !person.suspended,
        )
      : undefined;
  if (age < 18 && !guardian)
    return {
      error:
        "Enter the email of an active fictional guardian account in this browser. You can use samira.guardian@example.invalid.",
    } as const;
  const id = retry ? existing.id : crypto.randomUUID();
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
    firstName: retry ? existing.firstName : name.split(/\s+/)[0],
    displayName: retry ? existing.displayName : name,
    phone: age >= 18 ? phone : undefined,
    neighborhood: organization?.neighborhood ?? "Dhaka",
    organization,
    interests: retry ? existing.interests : [],
    teenConsent: guardian
      ? {
          guardianAccountId: guardian.id,
          status: "pending",
          requestedAt: new Date().toISOString(),
        }
      : undefined,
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
  const accounts: Account[] = saved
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
        Number.isFinite(a.age) &&
        (a.teenConsent === undefined ||
          (a.teenConsent &&
            typeof a.teenConsent.guardianAccountId === "string" &&
            ["pending", "approved", "rejected"].includes(
              a.teenConsent.status,
            ) &&
            Number.isFinite(Date.parse(a.teenConsent.requestedAt)) &&
            (a.teenConsent.decidedAt === undefined ||
              Number.isFinite(Date.parse(a.teenConsent.decidedAt))))),
    )
    .map((a: Account) => ({
      ...a,
      age: a.dateOfBirth ? (ageOn(a.dateOfBirth) ?? a.age) : a.age,
    }));
  return {
    accounts: [
      ...accounts,
      ...seedAccounts.filter(
        (seed) => !accounts.some((account) => account.id === seed.id),
      ),
    ],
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
