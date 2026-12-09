import { expandDemoActivities } from "../src/data/demo-expansion.ts";
import {
  accountStatus,
  accountsKey,
  readAccounts,
  decideTeenConsent,
  demoBirthday,
  ageBracket,
  ageOn,
  canLogin,
  demoPassword,
  loginAccount,
  registerAccount,
  seedAccounts,
  sessionAccount,
  sessionDuration,
} from "../src/lib/accounts.ts";
import {
  mergeListings,
  parseListingForm,
  readListingChanges,
  reviewListing,
} from "../src/lib/listings.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import {
  activities,
  originalActivities,
  categories,
  organizers,
  savedActivities,
  interestRecords,
  submissions,
  demoChild,
  demoTeen,
  demoUser,
  demoGuardian,
} from "../src/data/demo.ts";
import {
  ageRange,
  costLabel,
  filterActivities,
  formatDate,
  formatFee,
  isAgeEligible,
  dhakaDateKey,
  filterError,
  discoveryReasons,
  registrationStatus,
  activityEligibility,
} from "../src/lib/activities.ts";
import {
  readActivityState,
  writeActivityState,
  toggleActivityId,
  initialActivityState,
  activityStorageKey,
  profileActivityStorageKey,
} from "../src/lib/activity-state.ts";
import { organizerInformation } from "../src/lib/demo-role.ts";
import {
  activityPosition,
  areaCentre,
  areaCentres,
  mapGroups,
} from "../src/lib/map.ts";

test("fictional fixtures are coherent and cover the requested content", () => {
  assert.equal(originalActivities.length, 15);
  assert.equal(activities.length, 45);
  assert.equal(new Set(activities.map((a) => a.id)).size, 45);
  assert.deepEqual(
    new Set(originalActivities.map((a) => a.neighborhood)),
    new Set([
      "Aftabnagar",
      "Dhanmondi",
      "Uttara",
      "Mirpur",
      "Badda",
      "Gulshan",
      "Mohammadpur",
    ]),
  );
  assert.deepEqual(
    new Set(activities.map((a) => a.publicationState)),
    new Set(["published", "pending", "draft", "rejected", "closed"]),
  );
  for (const a of activities) {
    assert.ok(
      a.isDemo && a.fee >= 0 && (a.capacity === undefined || a.capacity > 0),
    );
    if (a.availableSeats !== undefined) {
      assert.ok(a.availableSeats >= 0);
      if (a.capacity !== undefined) assert.ok(a.availableSeats <= a.capacity);
    }
    if (a.registrationDeadline)
      assert.ok(Date.parse(a.registrationDeadline) < Date.parse(a.startsAt));
    assert.ok(a.maxAge === null || a.maxAge >= a.minAge);
    assert.ok(new Date(a.startsAt).getTime() < new Date(a.endsAt).getTime());
    assert.ok(categories.some((c) => c.id === a.categoryId));
    assert.ok(organizers.some((o) => o.id === a.organizerId));
    assert.ok(existsSync(`public${a.image}`), `Missing image: ${a.image}`);
  }
  for (const record of [
    ...savedActivities,
    ...interestRecords,
    ...submissions,
  ]) {
    assert.ok(activities.some((a) => a.id === record.activityId));
  }
});

test("public discovery filters compose and never return unpublished samples", () => {
  assert.equal(filterActivities(activities).length, 38);
  assert.ok(
    filterActivities(activities).every(
      (a) => a.publicationState === "published",
    ),
  );
  assert.deepEqual(
    filterActivities(activities, {
      q: "  BASKETBALL ",
      category: "sports",
      neighborhood: "Dhanmondi",
    }).map((a) => a.id),
    ["weekend-basketball"],
  );
  assert.equal(
    filterActivities(activities, { category: "sports", neighborhood: "Uttara" })
      .length,
    0,
  );
  assert.equal(
    filterActivities(activities, { q: "neighbourhood picnic" }).length,
    0,
  );
  assert.equal(filterActivities(activities, { category: "unknown" }).length, 0);
  assert.equal(filterActivities(originalActivities, { q: "sports" }).length, 2);
  assert.equal(
    filterActivities(originalActivities, { q: "volunteering" }).length,
    2,
  );
});

test("age, fee, and dates use clear local formatting", () => {
  assert.equal(ageRange({ minAge: 10, maxAge: 15 }), "10–15");
  assert.equal(ageRange({ minAge: 18, maxAge: null }), "18+");
  assert.equal(formatFee(0), "Free");
  assert.equal(formatFee(650), "৳650");
  assert.equal(formatDate("2027-01-08T23:00:00Z"), "9 Jan");
});

test("age, date, price, and budget filters compose with inclusive boundaries", () => {
  const basketball = activities[0];
  assert.equal(isAgeEligible(basketball, 15), false);
  assert.equal(isAgeEligible(basketball, 16), true);
  assert.equal(isAgeEligible(basketball, 30), true);
  assert.equal(isAgeEligible(basketball, 31), false);
  assert.equal(isAgeEligible(activities[1], 100), true);
  assert.equal(isAgeEligible(basketball, 20.5), false);
  assert.deepEqual(
    filterActivities(activities, {
      q: "basketball",
      category: "sports",
      neighborhood: "Dhanmondi",
      age: "16",
      fee: "paid",
      maxFee: "200",
      from: "2027-01-08",
      to: "2027-01-08",
    }).map((a) => a.id),
    [basketball.id],
  );
  assert.equal(
    filterActivities(activities, { q: "basketball", maxFee: "199" }).length,
    0,
  );
  assert.ok(
    filterActivities(activities, { fee: "free", maxFee: "0" }).every(
      (a) => a.fee === 0,
    ),
  );
  assert.ok(
    filterActivities(activities, { fee: "paid" }).every((a) => a.fee > 0),
  );
  assert.ok(
    filterActivities(activities, { fee: "low-cost" }).every(
      (a) => a.fee > 0 && a.fee <= 300,
    ),
  );
  assert.equal(
    filterActivities(activities, { fee: "paid", maxFee: "0" }).length,
    0,
  );
  const midnight = { ...basketball, startsAt: "2027-01-08T23:00:00Z" };
  assert.equal(dhakaDateKey(midnight.startsAt), "2027-01-09");
  assert.equal(
    filterActivities([midnight], { from: "2027-01-09", to: "2027-01-09" })
      .length,
    1,
  );
  assert.equal(filterActivities([midnight], { to: "2027-01-08" }).length, 0);
  for (const filters of [
    { age: "-1" },
    { age: "121" },
    { age: "20.5" },
    { maxFee: "-20" },
    { maxFee: "Infinity" },
    { from: "2027-02-30" },
    { from: "2027-01-20", to: "2027-01-01" },
    { fee: "unknown" },
    { sort: "unknown" },
  ]) {
    assert.ok(filterError(filters));
    assert.equal(filterActivities(activities, filters).length, 0);
  }
});

test("date and price sorting do not mutate fixtures", () => {
  const original = activities.map((a) => a.id);
  for (const [sort, value] of [
    ["date", (a: (typeof activities)[number]) => Date.parse(a.startsAt)],
    ["date-desc", (a: (typeof activities)[number]) => -Date.parse(a.startsAt)],
    ["price", (a: (typeof activities)[number]) => a.fee],
    ["price-desc", (a: (typeof activities)[number]) => -a.fee],
  ] as const) {
    const results = filterActivities(activities, { sort });
    assert.ok(
      results.every((a, i) => i === 0 || value(results[i - 1]) <= value(a)),
    );
  }
  assert.deepEqual(
    activities.map((a) => a.id),
    original,
  );
});

test("matching explanations reflect actual rules with no invented score", () => {
  assert.deepEqual(
    discoveryReasons(activities[0], {
      age: 20,
      interests: ["sports"],
      selectedInterest: true,
      neighborhood: "Dhanmondi",
      budget: 200,
    }),
    [
      "Suitable for age 20",
      "Matches your selected interest",
      "Within your selected budget",
      "In your preferred area",
    ],
  );
  assert.deepEqual(
    discoveryReasons(activities[0], {
      age: 12,
      interests: ["arts"],
      neighborhood: "Badda",
      budget: 0,
    }),
    [],
  );
  assert.deepEqual(discoveryReasons(activities[0], { interests: ["sports"] }), [
    "Matches sample profile interests",
  ]);
});

test("demo availability handles full, ended, closed, and missing deadline states", () => {
  const now = Date.parse("2026-12-07T12:00:00+06:00");
  assert.equal(registrationStatus(activities[0], now), "");
  assert.match(
    registrationStatus({ ...activities[0], availableSeats: 0 }, now),
    /no seats/,
  );
  assert.match(
    registrationStatus(
      activities[0],
      Date.parse(activities[0].registrationDeadline!),
    ),
    /deadline has passed/,
  );
  assert.match(
    registrationStatus(activities[0], Date.parse(activities[0].startsAt)),
    /already started/,
  );
  assert.match(
    registrationStatus(activities[0], Date.parse(activities[0].endsAt)),
    /has ended/,
  );
  assert.equal(
    registrationStatus(
      {
        ...activities[0],
        registrationDeadline: undefined,
        availableSeats: undefined,
      },
      now,
    ),
    "",
  );
  assert.equal(formatDate("not-a-date"), "Date not provided");
});

test("saved and interested demo data survives reload, including deliberately empty lists", () => {
  let raw: string | null = null;
  const storage = {
    getItem: () => raw,
    setItem: (_key: string, value: string) => {
      raw = value;
    },
  };
  assert.deepEqual(readActivityState(storage).state, initialActivityState);
  const state = {
    savedIds: toggleActivityId([], "weekend-basketball"),
    interestedIds: toggleActivityId([], "creative-studio"),
  };
  assert.equal(writeActivityState(storage, state), true);
  assert.deepEqual(readActivityState(storage).state, state);
  const empty = {
    savedIds: toggleActivityId(state.savedIds, "weekend-basketball"),
    interestedIds: [],
  };
  writeActivityState(storage, empty);
  assert.deepEqual(readActivityState(storage).state, empty);
  assert.deepEqual(toggleActivityId([], "community-picnic"), []);
  assert.deepEqual(toggleActivityId([], "__proto__"), []);
});

test("collection storage validates malformed data and handles blocked storage", () => {
  for (const raw of ["{", "null", "[]", '{"savedIds":"x","interestedIds":[]}'])
    assert.ok(readActivityState({ getItem: () => raw }).warning);
  const result = readActivityState({
    getItem: () =>
      JSON.stringify({
        savedIds: [
          "weekend-basketball",
          "weekend-basketball",
          "unknown",
          "community-picnic",
          null,
          {},
        ],
        interestedIds: ["creative-studio"],
      }),
  });
  assert.deepEqual(result.state, {
    savedIds: ["weekend-basketball"],
    interestedIds: ["creative-studio"],
  });
  assert.ok(
    readActivityState({
      getItem: () => {
        throw Error("denied");
      },
    }).warning,
  );
  assert.equal(
    writeActivityState(
      {
        setItem: () => {
          throw Error("quota");
        },
      },
      initialActivityState,
    ),
    false,
  );
});

test("seeded demo identities match age and independent login rules", () => {
  const child = seedAccounts.find((person) => person.id === demoChild.id)!;
  const teen = seedAccounts.find((person) => person.id === demoTeen.id)!;
  assert.equal(child.age, 10);
  assert.equal(child.guardianId, demoGuardian.id);
  assert.equal(canLogin(child), false);
  assert.equal(teen.age, 16);
  assert.equal(teen.guardianId, undefined);
  assert.equal(canLogin(teen), true);
  for (const [person, count] of [
    [demoChild, 3],
    [demoTeen, 8],
    [demoUser, 9],
  ] as const) {
    const matches = filterActivities(originalActivities, {
      age: String(person.age),
    });
    assert.equal(matches.length, count);
    assert.ok(matches.every((a) => activityEligibility(a, person).eligible));
  }
});

test("eligibility explains both boundaries and guardian accompaniment separately", () => {
  const childBasketball = activityEligibility(activities[0], demoChild);
  assert.equal(childBasketball.eligible, false);
  assert.match(childBasketball.reason, /Riya is 10; the minimum age is 16/);
  const adultRobotics = activityEligibility(
    activities.find((a) => a.id === "junior-robotics")!,
    demoUser,
  );
  assert.equal(adultRobotics.eligible, false);
  assert.match(adultRobotics.reason, /maximum age is 15/);
  const childReading = activityEligibility(
    activities.find((a) => a.id === "badda-reading")!,
    demoChild,
  );
  assert.equal(childReading.eligible, true);
  assert.match(childReading.guardianNotice, /guardian must accompany/);
  assert.equal(activityEligibility(activities[1], demoUser).guardianNotice, "");
  assert.equal(activityEligibility(activities[0], demoTeen).eligible, true);
});

test("organizer previews minimize information at the 13 and 18 age boundaries", () => {
  const child = organizerInformation(demoChild, demoGuardian);
  assert.deepEqual(
    child.fields.map(([label]) => label),
    [
      "Child first name",
      "Child age",
      "Guardian name",
      "Guardian email",
      "Guardian phone",
    ],
  );
  assert.equal(child.fields[0][1], "Riya");
  assert.ok(!child.fields.some(([, value]) => value === demoChild.displayName));
  for (const age of [13, 16, 17]) {
    const teen = organizerInformation(
      {
        ...demoTeen,
        age,
        email: "teen@example.invalid",
        phone: "DO NOT SHARE",
      },
      demoGuardian,
    );
    assert.deepEqual(teen.fields, [
      ["First name", "Nabil"],
      ["Age", String(age)],
    ]);
  }
  const twelve = organizerInformation({ ...demoChild, age: 12 }, demoGuardian);
  assert.ok(twelve.fields.some(([label]) => label === "Guardian email"));
  const adult = { ...demoUser, age: 18 };
  assert.deepEqual(organizerInformation(adult, demoGuardian).fields, [
    ["Name", adult.displayName],
    ["Email", adult.email],
    ["Phone", adult.phone],
  ]);
  assert.deepEqual(
    organizerInformation({ ...adult, email: undefined, phone: undefined })
      .fields,
    [["Name", adult.displayName]],
  );
  assert.match(
    organizerInformation(demoChild).fields.at(-1)![1],
    /guardian contact is needed/,
  );
  assert.ok(demoGuardian.email.endsWith(".invalid"));
  assert.ok(demoUser.email?.endsWith(".invalid"));
  assert.match(demoGuardian.phone, /XXX/);
});

test("collections are isolated per profile and Prompt 2 data migrates only to the adult", () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
  const legacy = { savedIds: ["dhanmondi-photo"], interestedIds: [] };
  values.set(activityStorageKey, JSON.stringify(legacy));
  assert.deepEqual(readActivityState(storage, demoUser.id).state, legacy);
  assert.deepEqual(readActivityState(storage, demoChild.id).state.savedIds, [
    "badda-reading",
  ]);
  assert.deepEqual(readActivityState(storage, demoTeen.id).state.savedIds, [
    "mirpur-badminton",
  ]);
  const childState = {
    savedIds: ["aftabnagar-nature"],
    interestedIds: ["badda-reading"],
  };
  writeActivityState(storage, childState, demoChild.id);
  assert.deepEqual(readActivityState(storage, demoChild.id).state, childState);
  assert.deepEqual(readActivityState(storage, demoUser.id).state, legacy);
  assert.deepEqual(readActivityState(storage, demoTeen.id).state.savedIds, [
    "mirpur-badminton",
  ]);
  writeActivityState(storage, { savedIds: [], interestedIds: [] }, demoUser.id);
  assert.deepEqual(readActivityState(storage, demoUser.id).state.savedIds, []);
  assert.ok(values.has(profileActivityStorageKey(demoChild.id)));
  assert.ok(readActivityState(storage, "__proto__").warning);
  assert.equal(writeActivityState(storage, childState, "unknown"), false);
});

test("organizer submissions move through review and only published listings enter discovery", () => {
  const form = new FormData();
  assert.match(parseListingForm(form).error!, /title/);
  for (const [key, value] of Object.entries({
    title: "Dhaka sample art class",
    description: "A fictional session",
    category: "arts",
    neighborhood: "Tejgaon",
    venue: "Sample studio",
    startsAt: "2030-02-02T11:00",
    endsAt: "2030-02-02T13:00",
    registrationDeadline: "2030-02-03T09:00",
    minAge: "8",
    costType: "Free",
    capacity: "10",
    organizerDetails: "Sample art group",
  }))
    form.set(key, value);
  assert.match(parseListingForm(form).error!, /deadline/);
  form.set("registrationDeadline", "2030-02-01T09:00");
  form.set("maxAge", "7");
  assert.match(parseListingForm(form).error!, /maximum/);
  form.set("maxAge", "21");
  const pending = parseListingForm(form).activity!;
  assert.equal(pending.publicationState, "pending");
  assert.equal(pending.startsAt, "2030-02-02T11:00:00+06:00");
  assert.equal(
    filterActivities(mergeListings([pending]), { q: pending.title }).length,
    0,
  );
  assert.equal(reviewListing(pending, "rejected", "  "), null);
  const rejected = reviewListing(pending, "rejected", " Clarify the venue. ")!;
  assert.equal(rejected.reviewNote, "Clarify the venue.");
  assert.equal(reviewListing(rejected, "published"), null);
  assert.equal(
    filterActivities(mergeListings([rejected]), { q: pending.title }).length,
    0,
  );
  const revised = parseListingForm(form, rejected).activity!;
  assert.equal(revised.id, pending.id);
  assert.equal(revised.reviewNote, undefined);
  const published = reviewListing(revised, "published")!;
  const changes = readListingChanges({
    getItem: () => JSON.stringify([published, null, { id: "bad" }]),
  });
  assert.deepEqual(
    filterActivities(mergeListings(changes), { q: pending.title }).map(
      (item) => item.id,
    ),
    [pending.id],
  );
  const ids = new Set(mergeListings(changes).map((item) => item.id));
  const interestedIds = toggleActivityId([], pending.id, ids);
  const collection = readActivityState(
    { getItem: () => JSON.stringify({ savedIds: [], interestedIds }) },
    demoUser.id,
    ids,
  );
  assert.deepEqual(collection.state.interestedIds, [pending.id]);
});

test("WBS demo registration and sessions enforce age, duplicate email, and seven days of inactivity", () => {
  assert.equal(ageOn("2013-12-10", "2026-12-09"), 12);
  assert.equal(ageOn("2013-12-09", "2026-12-09"), 13);
  assert.equal(ageOn("2012-02-30", "2026-12-09"), null);
  assert.deepEqual([12, 13, 17, 18].map(ageBracket), [
    "Child",
    "Teen",
    "Teen",
    "Adult",
  ]);
  const adult = seedAccounts.find((account) => account.id === demoUser.id)!;
  const now = Date.now();
  const active = { accountId: adult.id, lastActive: now - sessionDuration + 1 };
  assert.equal(sessionAccount(seedAccounts, active, now), adult);
  assert.equal(
    sessionAccount(
      seedAccounts,
      { ...active, lastActive: active.lastActive - 1 },
      now,
    ),
    undefined,
  );
  assert.equal(
    loginAccount([{ ...adult, suspended: true }], adult.email!, demoPassword)
      .account,
    undefined,
  );
  assert.equal(
    loginAccount(seedAccounts, adult.email!, "another-demo-password").account,
    undefined,
  );
  assert.equal(
    loginAccount(seedAccounts, adult.email!.toUpperCase(), demoPassword)
      .account,
    adult,
  );
  const form = new FormData();
  for (const [key, value] of Object.entries({
    name: "Fictional Account",
    email: adult.email!.toUpperCase(),
    role: "participant",
    dateOfBirth: "2000-01-01",
    password: demoPassword,
    phone: "01XXX-000-401",
  }))
    form.set(key, value);
  assert.match(registerAccount(form, seedAccounts).error!, /already uses/);
  form.set("email", "new-fictional@example.invalid");
  assert.equal(
    registerAccount(form, seedAccounts).account?.role,
    "participant",
  );
});

test("WBS discovery sorts with deadline tie-breaks and combines stipend and weekday", () => {
  const base = activities.find(
    (activity) => activity.id === "dhanmondi-photo",
  )!;
  const template = {
    ...base,
    startsAt: "2027-02-03T10:00:00+06:00",
    costType: "Stipend" as const,
    fee: 0,
  };
  const listings = [
    {
      ...template,
      id: "second",
      availableSeats: 2,
      submittedAt: "2026-12-05",
      registrationDeadline: "2027-02-01T10:00:00+06:00",
    },
    {
      ...template,
      id: "first",
      availableSeats: 4,
      submittedAt: "2026-12-06",
      registrationDeadline: "2027-02-01T10:00:00+06:00",
    },
    {
      ...template,
      id: "nearest",
      availableSeats: 1,
      submittedAt: "2026-12-04",
      registrationDeadline: "2027-01-31T10:00:00+06:00",
    },
    {
      ...template,
      id: "missing",
      availableSeats: 3,
      submittedAt: "2026-12-07",
      registrationDeadline: undefined,
    },
  ];
  const filtered = (sort: string) =>
    filterActivities(listings, {
      category: base.categoryId,
      neighborhood: base.neighborhood,
      age: String(base.minAge),
      day: "Wednesday",
      fee: "stipend",
      sort,
    }).map((activity) => activity.id);
  assert.deepEqual(filtered("deadline"), [
    "nearest",
    "first",
    "second",
    "missing",
  ]);
  assert.deepEqual(filtered("newest"), [
    "missing",
    "first",
    "second",
    "nearest",
  ]);
  assert.deepEqual(filtered("seats"), [
    "first",
    "missing",
    "second",
    "nearest",
  ]);
  assert.equal(
    filterActivities(listings, { fee: "stipend", day: "Thursday" }).length,
    0,
  );
});

test("WBS 8.1 map places listings by venue, area centre fallback, and shared location", () => {
  const published = filterActivities(activities);
  assert.ok(published.length > 0);
  for (const activity of published)
    assert.equal(activityPosition(activity)?.exact, true, activity.id);
  const area = { neighborhood: " dhanmondi " };
  for (const [latitude, longitude] of [
    [undefined, undefined],
    [Number.NaN, 90.4],
    [0, 0],
    [23.8, 91.5],
    ["23.8", "90.4"],
  ])
    assert.deepEqual(
      activityPosition({ ...area, latitude, longitude } as never),
      { point: areaCentres.dhanmondi, exact: false },
    );
  assert.equal(activityPosition({ neighborhood: "Tejgaon" }), null);
  const { groups, unplaced } = mapGroups([
    ...published,
    {
      ...published[0],
      id: "no-location",
      neighborhood: "Tejgaon",
      latitude: undefined,
    },
  ]);
  assert.deepEqual(
    unplaced.map((a) => a.id),
    ["no-location"],
  );
  const shared = groups.find((g) => g.activities.length > 1)!;
  assert.deepEqual(shared.activities.map((a) => a.id).sort(), [
    "junior-robotics",
    "uttara-web",
  ]);
  assert.equal(
    groups.reduce((n, g) => n + g.activities.length, 0),
    published.length,
  );
  // Map markers come from the same filtered results as the list.
  const teen = filterActivities(activities, {
    age: "15",
    category: "learning",
  });
  assert.deepEqual(
    mapGroups(teen)
      .groups.flatMap((g) => g.activities.map((a) => a.id))
      .sort(),
    teen.map((a) => a.id).sort(),
  );
});

test("WBS 8.1 organizer coordinates validate, save, and survive legacy storage", () => {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    title: "Mapped sample class",
    description: "A fictional session",
    category: "arts",
    neighborhood: "Badda",
    venue: "Sample studio",
    startsAt: "2030-02-02T11:00",
    endsAt: "2030-02-02T13:00",
    minAge: "8",
    maxAge: "30",
    costType: "Free",
  }))
    form.set(key, value);
  assert.equal(parseListingForm(form).activity!.latitude, undefined);
  for (const [lat, lng] of [
    ["23.78", ""],
    ["abc", "90.4"],
    ["40.7", "-74"],
  ]) {
    form.set("latitude", lat);
    form.set("longitude", lng);
    assert.match(parseListingForm(form).error!, /map/);
  }
  form.set("latitude", "23.7812345678");
  form.set("longitude", "90.4261");
  const pending = parseListingForm(form).activity!;
  assert.deepEqual([pending.latitude, pending.longitude], [23.781235, 90.4261]);
  const edited = parseListingForm(form, pending).activity!;
  assert.equal(edited.id, pending.id);
  const stored = readListingChanges({
    getItem: () => JSON.stringify([reviewListing(edited, "published")]),
  });
  assert.deepEqual(
    mapGroups(filterActivities(mergeListings(stored), { q: "Mapped sample" }))
      .groups[0].point,
    [23.781235, 90.4261],
  );
  // A seed listing saved before map support keeps its seeded venue location.
  const seed = activities.find((a) => a.id === "weekend-basketball")!;
  const legacy = { ...seed, latitude: undefined, longitude: undefined };
  const merged = mergeListings(
    readListingChanges({ getItem: () => JSON.stringify([legacy]) }),
  ).find((a) => a.id === seed.id)!;
  assert.deepEqual(
    [merged.latitude, merged.longitude],
    [seed.latitude, seed.longitude],
  );
});

test("registration birthdays are exact on the Dhaka calendar, including leap day", () => {
  const today = "2026-12-10";
  assert.equal(ageOn("2013-12-10", today), 13);
  assert.equal(ageOn("2013-12-11", today), 12);
  assert.equal(ageOn("2008-12-10", today), 18);
  assert.equal(ageOn("2008-12-11", today), 17);
  assert.equal(ageOn("2026-12-11", today), null);
  assert.equal(ageOn("2012-02-30", today), null);
  assert.equal(ageOn(demoBirthday(13, "2028-02-29"), "2028-02-29"), 13);
  assert.deepEqual(
    [10, 12, 13, 16, 17, 18, 25].map((age) =>
      ageOn(demoBirthday(age, today), today),
    ),
    [10, 12, 13, 16, 17, 18, 25],
  );
});

test("only the linked active guardian can decide a teen request, including retry after rejection", () => {
  const guardian = seedAccounts.find((person) => person.role === "guardian")!;
  const teenForm = new FormData();
  for (const [key, value] of Object.entries({
    name: "Teen Demo",
    email: "sample.teen@example.invalid",
    role: "participant",
    dateOfBirth: demoBirthday(16),
    password: demoPassword,
  }))
    teenForm.set(key, value);
  assert.match(
    registerAccount(teenForm, seedAccounts).error!,
    /active fictional guardian/,
  );
  teenForm.set("guardianEmail", guardian.email!);
  for (const role of ["guardian", "organizer", "admin"]) {
    teenForm.set("role", role);
    assert.ok(registerAccount(teenForm, seedAccounts).error);
  }
  teenForm.set("role", "participant");
  const teen = registerAccount(teenForm, seedAccounts).account!;
  assert.equal(accountStatus(teen), "pending");
  assert.match(
    loginAccount([teen], teen.email!, demoPassword).error!,
    /Pending Guardian Approval/,
  );
  assert.equal(
    sessionAccount([teen], { accountId: teen.id, lastActive: Date.now() }),
    undefined,
  );
  assert.equal(decideTeenConsent(teen, teen, "approved"), null);
  assert.equal(
    decideTeenConsent({ ...guardian, id: "other" }, teen, "approved"),
    null,
  );
  assert.equal(
    decideTeenConsent({ ...guardian, suspended: true }, teen, "approved"),
    null,
  );
  const rejected = decideTeenConsent(guardian, teen, "rejected")!;
  assert.equal(accountStatus(rejected), "rejected");
  assert.equal(
    loginAccount([rejected], teen.email!, demoPassword).canRetry,
    true,
  );
  assert.match(
    registerAccount(teenForm, [...seedAccounts, rejected]).error!,
    /already uses/,
  );
  teenForm.set("retry", "true");
  teenForm.set("dateOfBirth", demoBirthday(17));
  assert.match(
    registerAccount(teenForm, [...seedAccounts, rejected]).error!,
    /already uses/,
  );
  teenForm.set("dateOfBirth", demoBirthday(16));
  const retried = registerAccount(teenForm, [
    ...seedAccounts,
    rejected,
  ]).account!;
  assert.equal(retried.id, teen.id);
  assert.equal(accountStatus(retried), "pending");
  const approved = decideTeenConsent(guardian, retried, "approved")!;
  assert.equal(
    loginAccount([approved], teen.email!, demoPassword).account,
    approved,
  );
  assert.equal(decideTeenConsent(guardian, approved, "rejected"), null);
});

test("expanded demo catalog rolls Dhaka dates and covers all target ages and map locations", () => {
  const now = new Date("2035-06-15T10:00:00+06:00");
  const fixtures = expandDemoActivities(now);
  const next = expandDemoActivities(new Date("2035-07-15T10:00:00+06:00"));
  assert.equal(fixtures.length, 30);
  assert.deepEqual(
    fixtures.map((item) => item.id),
    next.map((item) => item.id),
  );
  assert.equal(
    dhakaDateKey(
      fixtures.find((item) => item.id.startsWith("bengali-poetry"))!.startsAt,
    ),
    "2035-06-15",
  );
  assert.equal(
    dhakaDateKey(
      next.find((item) => item.id.startsWith("bengali-poetry"))!.startsAt,
    ),
    "2035-07-15",
  );
  assert.ok(
    fixtures.some((item) => dhakaDateKey(item.startsAt) === "2035-06-16"),
  );
  assert.ok(
    fixtures.some((item) => dhakaDateKey(item.startsAt).startsWith("2035-07")),
  );
  assert.equal(
    new Set(fixtures.map((item) => new Date(item.startsAt).getUTCDay())).size,
    7,
  );
  assert.equal(
    new Set(
      fixtures.map((item) =>
        readFileSync(`public${item.image}`).toString("base64"),
      ),
    ).size,
    30,
  );
  const active = filterActivities(fixtures).filter(
    (item) => !registrationStatus(item, +now),
  );
  assert.equal(active.length, 26);
  for (const [age, minimum] of [
    [6, 4],
    [10, 6],
    [13, 6],
    [16, 8],
    [18, 8],
    [21, 8],
    [35, 6],
    [55, 6],
    [70, 4],
  ]) {
    const matches = filterActivities(active, { age: String(age) });
    assert.ok(
      matches.length >= minimum,
      `age ${age}: ${matches.length} matched only`,
    );
    assert.deepEqual(mapGroups(matches).unplaced, []);
  }
  for (const listing of fixtures) {
    const centre = areaCentre(listing.neighborhood);
    assert.ok(centre, listing.neighborhood);
    assert.equal(activityPosition(listing)?.exact, true);
    assert.ok(
      Math.hypot(
        listing.latitude! - centre[0],
        listing.longitude! - centre[1],
      ) < 0.04,
      listing.id,
    );
    assert.match(listing.venue!, /\(fictional\)$/);
    assert.ok(Date.parse(listing.submittedAt!) < Date.parse(listing.startsAt));
    if (listing.registrationDeadline)
      assert.ok(
        Date.parse(listing.submittedAt!) <
          Date.parse(listing.registrationDeadline),
      );
  }
  const stipends = filterActivities(fixtures, {
    fee: "stipend",
    maxFee: "0",
    sort: "seats",
  });
  assert.deepEqual(stipends.map(costLabel), [
    "Stipend · ৳5,000",
    "Stipend · ৳10,000",
    "Stipend · ৳8,000",
  ]);
  assert.deepEqual(
    filterActivities(fixtures, {
      q: "internship",
      neighborhood: "Gulshan",
      age: "21",
      fee: "stipend",
    }).map((item) => item.id),
    ["software-internship-gulshan"],
  );
  assert.equal(filterActivities(fixtures, { q: "hackathon" }).length, 0);
  assert.equal(filterActivities(fixtures, { q: "board game" }).length, 0);
  assert.equal(
    filterActivities(fixtures, { q: "cricket tournament" }).length,
    0,
  );
});

test("returning browsers receive new organizers without losing stored accounts or listing edits", () => {
  const original = seedAccounts.filter(
    (person) => !person.id.startsWith("seed-"),
  );
  const edited = {
    ...original.find((person) => person.id === "o5")!,
    suspended: true,
  };
  const custom = {
    ...original.find((person) => person.id === demoUser.id)!,
    id: "stored-account",
    email: "returning@example.invalid",
  };
  const stored = {
    accounts: original
      .map((person) => (person.id === edited.id ? edited : person))
      .concat(custom),
    audit: [],
  };
  const loaded = readAccounts({
    getItem: (key) => (key === accountsKey ? JSON.stringify(stored) : null),
  });
  assert.equal(loaded.accounts.length, seedAccounts.length + 1);
  assert.equal(
    loaded.accounts.find((person) => person.id === "o5")?.suspended,
    true,
  );
  assert.equal(
    loaded.accounts.find((person) => person.id === custom.id)?.email,
    custom.email,
  );
  assert.ok(
    loaded.accounts.find((person) => person.id === "seed-culture")?.organization
      ?.name,
  );
  const legacyListing = {
    ...originalActivities[0],
    title: "Stored basketball title",
  };
  const combined = mergeListings([legacyListing]);
  assert.equal(combined.length, 45);
  assert.equal(
    combined.find((listing) => listing.id === legacyListing.id)?.title,
    legacyListing.title,
  );
  const legacyCollection = { savedIds: [legacyListing.id], interestedIds: [] };
  const ids = new Set(combined.map((listing) => listing.id));
  assert.deepEqual(
    readActivityState(
      { getItem: () => JSON.stringify(legacyCollection) },
      demoUser.id,
      ids,
    ).state,
    legacyCollection,
  );
});
