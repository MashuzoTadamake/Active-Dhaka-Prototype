import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { demoUser, interestRecords } from "@/data/demo";
import type { Activity, UserProfile } from "@/types";
import {
  activityStorageKey,
  profileActivityStorageKey,
  readActivityState,
  writeActivityState,
  toggleActivityId,
  type ActivityState,
} from "@/lib/activity-state";
import {
  accountsKey,
  sessionKey,
  seedAccounts,
  sessionDuration,
  sessionAccount,
  loginAccount,
  decideTeenConsent,
  readAccounts,
  registerAccount,
  organizationFrom,
  ageOn,
  type Account,
  type AccountAudit,
  type Session,
} from "@/lib/accounts";
import {
  listingStorageKey,
  mergeListings,
  readListingChanges,
  reviewListing,
  canCloseListing,
} from "@/lib/listings";
import { resetCovers } from "@/lib/covers";
import {
  reminderId,
  updateDeadlineReminders,
  visibleDeadlineReminders,
} from "@/lib/deadline-reminders";
import { isAgeEligible, registrationStatus } from "@/lib/activities";
import { profileStorageKey, roleStorageKey } from "@/lib/demo-role";

const emptyCollection: ActivityState = { savedIds: [], interestedIds: [] };
const childKey = "active-dhaka:active-child:v1";
const unavailable =
  "Browser storage is unavailable. Changes may only last for this visit.";

function read<T>(getter: (storage: Storage) => T, fallback: T): T {
  try {
    return getter(localStorage);
  } catch {
    return fallback;
  }
}

function readChildren(storage: Storage): Record<string, string> {
  const value = JSON.parse(storage.getItem(childKey) ?? "{}");
  return value && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(
        Object.entries(value).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        ),
      )
    : {};
}

function useDemoState() {
  const [accountData, setAccountData] = useState(() =>
    read(readAccounts, { accounts: seedAccounts, audit: [] as AccountAudit[] }),
  );
  const { accounts, audit } = accountData;
  const [changes, setChanges] = useState(() => read(readListingChanges, []));
  const catalog = mergeListings(changes);
  const organizers = accounts.flatMap((account) =>
    account.organization ? [account.organization] : [],
  );
  const activities = catalog.filter(
    (activity) =>
      !accounts.some(
        (owner) => owner.id === activity.organizerId && owner.suspended,
      ),
  );
  const knownIds = new Set(catalog.map((activity) => activity.id));
  const [collections, setCollections] = useState<Record<string, ActivityState>>(
    () =>
      Object.fromEntries(
        accounts.map((person) => [
          person.id,
          read(
            (storage) =>
              readActivityState(storage, person.id, knownIds, accounts).state,
            emptyCollection,
          ),
        ]),
      ),
  );
  const [session, setSession] = useState<Session | null>(() =>
    read(
      (storage) =>
        JSON.parse(storage.getItem(sessionKey) ?? "null") as Session | null,
      null,
    ),
  );
  const [selectedChildren, setSelectedChildren] = useState(() =>
    read(readChildren, {}),
  );
  useEffect(() => {
    function readSharedState(event: StorageEvent) {
      if (
        event.key !== null &&
        ![
          accountsKey,
          listingStorageKey,
          childKey,
          activityStorageKey,
          sessionKey,
        ].includes(event.key) &&
        !event.key.startsWith("active-dhaka:activities:")
      )
        return;
      const next = read(readAccounts, {
        accounts: seedAccounts,
        audit: [] as AccountAudit[],
      });
      const updatedListings = read(readListingChanges, []);
      const ids = new Set(
        mergeListings(updatedListings).map((activity) => activity.id),
      );
      setAccountData(next);
      setChanges(updatedListings);
      setCollections(
        Object.fromEntries(
          next.accounts.map((person) => [
            person.id,
            read(
              (storage) =>
                readActivityState(storage, person.id, ids, next.accounts).state,
              emptyCollection,
            ),
          ]),
        ),
      );
      setSelectedChildren(read(readChildren, {}));
      if (event.key === sessionKey || event.key === null)
        setSession(
          read(
            (storage) =>
              JSON.parse(
                storage.getItem(sessionKey) ?? "null",
              ) as Session | null,
            null,
          ),
        );
    }
    window.addEventListener("storage", readSharedState);
    return () => window.removeEventListener("storage", readSharedState);
  }, []);
  const [ageOverride, setAgeOverride] = useState("");
  const [demoVersion, setDemoVersion] = useState(0);
  const [storageNotice, setStorageNotice] = useState("");
  const [activityNotice, setActivityNotice] = useState("");
  const [sessionEnded, setSessionEnded] = useState(false);
  const sessionExpired =
    sessionEnded ||
    Boolean(session && Date.now() - session.lastActive >= sessionDuration);
  const account = sessionAccount(accounts, session);
  const role = account?.role;
  const childProfiles =
    role === "guardian"
      ? accounts.filter(
          (person) =>
            person.guardianId === account?.id &&
            person.age < 13 &&
            !person.suspended,
        )
      : [];
  const activeChild = account
    ? childProfiles.find((person) => person.id === selectedChildren[account.id])
    : undefined;
  const profile: UserProfile = activeChild ??
    account ?? {
      ...demoUser,
      id: "guest",
      displayName: "Guest",
      firstName: "Guest",
      age: Number(ageOverride),
      interests: [],
    };
  const activeChildId = activeChild?.id ?? "";
  const discoveryAge =
    /^(0|[1-9]\d{0,2})$/.test(ageOverride) && Number(ageOverride) <= 120
      ? ageOverride
      : account
        ? String(profile.age)
        : "";
  const collection = collections[profile.id] ?? emptyCollection;
  const identity =
    role === "guardian"
      ? "guardian"
      : profile.age < 13
        ? "child"
        : profile.age < 18
          ? "teen"
          : "adult";

  function persist(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setStorageNotice(unavailable);
    }
  }
  function updateSession(next: Session | null) {
    setSession(next);
    persist(sessionKey, next);
  }
  function logout() {
    updateSession(null);
    setSessionEnded(false);
    setAgeOverride("");
  }
  useEffect(() => {
    if (!session || !account) return;
    let lastActive = session.lastActive;
    const timer = setInterval(() => {
      if (Date.now() - lastActive >= sessionDuration) {
        setSession(null);
        setSessionEnded(true);
        setActivityNotice("Your demo session expired. Log in to continue.");
      }
    }, 1_000);
    function touch() {
      const now = Date.now();
      if (now - lastActive >= sessionDuration) {
        setSession(null);
        setSessionEnded(true);
        return;
      }
      if (now - lastActive >= 1_000 && session) {
        lastActive = now;
        const next = { ...session, lastActive: now };
        setSession(next);
        try {
          localStorage.setItem(sessionKey, JSON.stringify(next));
        } catch {
          setStorageNotice(unavailable);
        }
      }
    }
    window.addEventListener("pointerdown", touch);
    window.addEventListener("keydown", touch);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("keydown", touch);
    };
  }, [session, account]);

  function login(email: string, password: string, guardianOnly: boolean) {
    const result = loginAccount(accounts, email, password, guardianOnly);
    if (result.account) {
      updateSession({ accountId: result.account.id, lastActive: Date.now() });
      setSessionEnded(false);
      setAgeOverride("");
      setDeadlineNow(Date.now());
    }
    return result;
  }
  function saveAccounts(next: Account[], history = audit) {
    setAccountData({ accounts: next, audit: history });
    persist(accountsKey, { accounts: next, audit: history });
  }
  function register(form: FormData) {
    const result = registerAccount(form, accounts);
    if (result.account)
      saveAccounts([
        ...accounts.filter((person) => person.id !== result.account.id),
        result.account,
      ]);
    return result;
  }
  const teenRequests =
    role === "guardian"
      ? accounts.filter(
          (person) => person.teenConsent?.guardianAccountId === account?.id,
        )
      : [];
  function reviewTeenConsent(id: string, decision: "approved" | "rejected") {
    const updated = decideTeenConsent(
      account,
      accounts.find((person) => person.id === id),
      decision,
    );
    if (!updated) return false;
    saveAccounts(
      accounts.map((person) => (person.id === id ? updated : person)),
    );
    return true;
  }
  function setActiveChild(id: string) {
    if (!account || (id && !childProfiles.some((child) => child.id === id)))
      return;
    const next = { ...selectedChildren, [account.id]: id };
    setSelectedChildren(next);
    persist(childKey, next);
    setAgeOverride("");
    setDeadlineNow(Date.now());
  }
  function saveChild(form: FormData, id?: string) {
    if (
      role !== "guardian" ||
      !account ||
      (id && !childProfiles.some((child) => child.id === id))
    )
      return "Only the child's guardian can change their profile.";
    const firstName = String(form.get("firstName") ?? "").trim();
    const dateOfBirth = String(form.get("dateOfBirth") ?? "");
    const age = ageOn(dateOfBirth);
    if (!firstName || age === null || age >= 13)
      return "Enter a fictional first name and a birth date for a child under 13.";
    const child: Account = {
      id: id ?? crypto.randomUUID(),
      firstName,
      displayName: firstName,
      dateOfBirth,
      age,
      neighborhood: account.neighborhood,
      interests: [],
      guardianId: account.id,
      role: "participant",
      isDemo: true,
    };
    saveAccounts([...accounts.filter((person) => person.id !== id), child]);
    const next = { ...selectedChildren, [account.id]: child.id };
    setSelectedChildren(next);
    persist(childKey, next);
    return "";
  }
  function updateOrganization(form: FormData) {
    if (role !== "organizer" || !account?.organization)
      return "Log in as the organizer to edit this profile.";
    const organization = organizationFrom(form, account.id);
    if (!organization)
      return "Complete the organization name, type, phone and area served.";
    saveAccounts(
      accounts.map((person) =>
        person.id === account.id
          ? {
              ...person,
              organization: {
                ...account.organization,
                ...organization,
                verificationStatus: account.organization!.verificationStatus,
              },
              phone: organization.phone,
              neighborhood: organization.neighborhood,
            }
          : person,
      ),
    );
    return "";
  }
  function setSuspended(id: string, suspended: boolean) {
    if (role !== "admin" || !account || account.id === id) return;
    const target = accounts.find((person) => person.id === id);
    if (!target || Boolean(target.suspended) === suspended) return;
    saveAccounts(
      accounts.map((person) =>
        person.id === id ? { ...person, suspended } : person,
      ),
      [
        ...audit,
        {
          accountId: id,
          administrator: account.displayName,
          suspended,
          at: new Date().toISOString(),
        },
      ],
    );
  }
  const canParticipate = Boolean(
    account && (role === "participant" || role === "guardian"),
  );
  function saveCollection(id: string, next: ActivityState) {
    setCollections((previous) => ({ ...previous, [id]: next }));
    if (
      !read((storage) => writeActivityState(storage, next, id, accounts), false)
    )
      setStorageNotice(
        "Activity changes are available for this visit only. Browser storage could not be updated.",
      );
  }
  const [deadlineNow, setDeadlineNow] = useState(Date.now);
  const savedPrograms = collection.savedIds
    .slice()
    .reverse()
    .flatMap((id) => {
      const activity = activities.find(
        (item) =>
          item.id === id &&
          (item.publicationState === "published" ||
            item.publicationState === "closed"),
      );
      return activity ? [activity] : [];
    });
  const reminderPrograms = savedPrograms.filter((activity) =>
    isAgeEligible(activity, profile.age),
  );
  const reminderHistory = collection.reminders ?? [];
  const notifications = canParticipate
    ? visibleDeadlineReminders(reminderHistory, reminderPrograms, deadlineNow)
    : [];

  useEffect(() => {
    function checkTime() {
      if (!document.hidden) setDeadlineNow(Date.now());
    }
    window.addEventListener("focus", checkTime);
    document.addEventListener("visibilitychange", checkTime);
    const timer = window.setInterval(checkTime, 60_000);
    return () => {
      window.removeEventListener("focus", checkTime);
      document.removeEventListener("visibilitychange", checkTime);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!canParticipate) return;
    const next = updateDeadlineReminders(
      reminderHistory,
      reminderPrograms,
      deadlineNow,
    );
    if (next !== reminderHistory)
      saveCollection(profile.id, { ...collection, reminders: next });
  });

  function updateNotifications(action: "read" | "dismiss", id?: string) {
    if (!canParticipate) return;
    const target = new Set(
      notifications
        .filter((item) => id === undefined || reminderId(item) === id)
        .map(reminderId),
    );
    if (!target.size) return;
    saveCollection(profile.id, {
      ...collection,
      reminders: reminderHistory.map((item) =>
        target.has(reminderId(item))
          ? {
              ...item,
              read: true,
              ...(action === "dismiss" ? { dismissed: true } : {}),
            }
          : item,
      ),
    });
  }

  function toggleCollection(key: "savedIds" | "interestedIds", id: string) {
    if (!canParticipate) return;
    const activity = activities.find((item) => item.id === id);
    const removing = collection[key].includes(id);
    if (
      !knownIds.has(id) ||
      (!removing && activity?.publicationState !== "published")
    )
      return;
    if (
      !removing &&
      key === "interestedIds" &&
      (!activity ||
        !isAgeEligible(activity, profile.age) ||
        Boolean(registrationStatus(activity)))
    )
      return;
    const next = {
      ...collection,
      [key]: toggleActivityId(collection[key], id, knownIds),
    };
    if (key === "interestedIds") {
      next.leads = { ...collection.leads };
      if (removing) delete next.leads[id];
      else next.leads[id] = { at: new Date().toISOString(), contacted: false };
    }
    saveCollection(profile.id, next);
    if (key === "savedIds") setDeadlineNow(Date.now());
    setActivityNotice(
      key === "savedIds"
        ? removing
          ? "Activity removed from saves."
          : "Activity saved."
        : removing
          ? "Interest withdrawn."
          : "Interest recorded. No registration was made.",
    );
  }
  function leadsFor(id: string) {
    return accounts
      .filter((person) => collections[person.id]?.interestedIds.includes(id))
      .map((person) => ({
        person,
        at:
          collections[person.id]?.leads?.[id]?.at ??
          interestRecords.find(
            (record) => record.userId === person.id && record.activityId === id,
          )?.createdAt ??
          "",
        contacted: collections[person.id]?.leads?.[id]?.contacted ?? false,
      }))
      .sort((a, b) => b.at.localeCompare(a.at));
  }
  function markContacted(id: string, personId: string) {
    if (
      role !== "organizer" ||
      catalog.find((item) => item.id === id)?.organizerId !== account?.id
    )
      return;
    const lead = leadsFor(id).find((item) => item.person.id === personId);
    if (!lead || lead.contacted) return;
    const state = collections[personId];
    saveCollection(personId, {
      ...state,
      leads: { ...state.leads, [id]: { at: lead.at, contacted: true } },
    });
  }
  function storeListing(activity: Activity) {
    const next = [
      ...changes.filter((item) => item.id !== activity.id),
      activity,
    ];
    setChanges(next);
    persist(listingStorageKey, next);
  }
  function submitListing(activity: Activity) {
    const current = catalog.find((item) => item.id === activity.id);
    if (
      role !== "organizer" ||
      activity.organizerId !== account?.id ||
      (current && current.organizerId !== account.id)
    )
      return;
    storeListing(activity);
  }
  function changeListingStatus(id: string, status: "closed" | "deactivated") {
    const activity = catalog.find((item) => item.id === id);
    if (
      role !== "organizer" ||
      !activity ||
      activity.organizerId !== account?.id
    )
      return;
    if (status === "closed" && !canCloseListing(activity)) return;
    storeListing({ ...activity, publicationState: status });
  }
  function moderateListing(
    id: string,
    decision: "published" | "rejected",
    reason?: string,
  ) {
    if (role !== "admin") return;
    const activity = catalog.find((item) => item.id === id);
    const reviewed = activity && reviewListing(activity, decision, reason);
    if (reviewed) storeListing(reviewed);
  }
  function resetDemo() {
    void resetCovers().catch(() =>
      setStorageNotice(
        "Uploaded covers could not be cleared from browser storage.",
      ),
    );
    try {
      for (const key of [
        accountsKey,
        sessionKey,
        childKey,
        listingStorageKey,
        roleStorageKey,
        profileStorageKey,
        activityStorageKey,
        ...accounts.map((person) => profileActivityStorageKey(person.id)),
      ])
        localStorage.removeItem(key);
      setStorageNotice("");
    } catch {
      setStorageNotice(unavailable);
    }
    setAccountData({ accounts: seedAccounts, audit: [] });
    setChanges([]);
    setSession(null);
    setSessionEnded(false);
    setSelectedChildren({});
    setAgeOverride("");
    setCollections(
      Object.fromEntries(
        seedAccounts.map((person) => [
          person.id,
          readActivityState(
            { getItem: () => null },
            person.id,
            knownIds,
            seedAccounts,
          ).state,
        ]),
      ),
    );
    setActivityNotice("Demo data reset.");
    setDemoVersion((version) => version + 1);
  }
  return {
    activities,
    catalog,
    organizers,
    accounts,
    audit,
    collections,
    account,
    role,
    profile,
    identity,
    activeChildId,
    childProfiles,
    setActiveChild,
    saveChild,
    discoveryAge,
    ageOverride,
    setAgeOverride,
    canParticipate,
    login,
    logout,
    register,
    teenRequests,
    reviewTeenConsent,
    sessionExpired,
    updateOrganization,
    setSuspended,
    expireSession: () => {
      updateSession(null);
      setSessionEnded(true);
      setAgeOverride("");
      setActivityNotice("Your demo session expired. Log in to continue.");
    },
    savedIds: collection.savedIds,
    savedPrograms,
    deadlineNow,
    notifications,
    updateNotifications,
    interestedIds: collection.interestedIds,
    toggleSave: (id: string) => toggleCollection("savedIds", id),
    toggleInterested: (id: string) => toggleCollection("interestedIds", id),
    leadsFor,
    markContacted,
    submitListing,
    changeListingStatus,
    moderateListing,
    resetDemo,
    demoVersion,
    storageNotice,
    activityNotice,
  };
}
const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const value = useDemoState();
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}
