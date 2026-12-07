import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
import {
  activities,
  categories,
  organizers,
  savedActivities,
  interestRecords,
  submissions,
} from "../src/data/demo.ts";
import {
  ageRange,
  filterActivities,
  formatDate,
  formatFee,
  isAgeEligible,
  dhakaDateKey,
  filterError,
  discoveryReasons,
  registrationStatus,
} from "../src/lib/activities.ts";
import {
  readActivityState,
  writeActivityState,
  toggleActivityId,
  initialActivityState,
} from "../src/lib/activity-state.ts";
import {
  isDemoRole,
  readDemoRole,
  writeDemoRole,
} from "../src/lib/demo-role.ts";

test("fictional fixtures are coherent and cover the requested content", () => {
  assert.equal(activities.length, 15);
  assert.equal(new Set(activities.map((a) => a.id)).size, 15);
  assert.deepEqual(
    new Set(activities.map((a) => a.neighborhood)),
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
    new Set(["published", "pending", "draft", "rejected"]),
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
  assert.equal(filterActivities(activities).length, 12);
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
  assert.equal(filterActivities(activities, { q: "sports" }).length, 2);
  assert.equal(filterActivities(activities, { q: "volunteering" }).length, 2);
});

test("age, fee, and dates use clear local formatting", () => {
  assert.equal(ageRange({ minAge: 10, maxAge: 15 }), "10–15");
  assert.equal(ageRange({ minAge: 18, maxAge: null }), "18+");
  assert.equal(formatFee(0), "Free");
  assert.equal(formatFee(650), "৳650");
  assert.equal(formatDate("2027-01-08T23:00:00Z"), "9 Jan");
});

test("demo role persistence handles invalid, hostile, and unavailable storage", () => {
  for (const value of [
    null,
    undefined,
    "",
    "owner",
    "__proto__",
    "toString",
    {},
    5,
  ])
    assert.equal(isDemoRole(value), false);
  for (const role of ["participant", "guardian", "organizer", "admin"])
    assert.equal(isDemoRole(role), true);
  assert.equal(readDemoRole({ getItem: () => "guardian" }), "guardian");
  assert.equal(readDemoRole({ getItem: () => "__proto__" }), "participant");
  assert.equal(
    readDemoRole({
      getItem: () => {
        throw Error("storage denied");
      },
    }),
    "participant",
  );
  assert.equal(
    writeDemoRole(
      {
        setItem: () => {
          throw Error("quota exceeded");
        },
      },
      "admin",
    ),
    false,
  );
  let written = "";
  assert.equal(
    writeDemoRole(
      {
        setItem: (_key, value) => {
          written = value;
        },
      },
      "organizer",
    ),
    true,
  );
  assert.equal(written, "organizer");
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
