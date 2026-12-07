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
} from "../src/lib/activities.ts";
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
    assert.ok(a.isDemo && a.fee >= 0 && a.capacity > 0);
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
    filterActivities(activities, "  BASKETBALL ", "sports", "Dhanmondi").map(
      (a) => a.id,
    ),
    ["weekend-basketball"],
  );
  assert.equal(filterActivities(activities, "", "sports", "Uttara").length, 0);
  assert.equal(filterActivities(activities, "neighbourhood picnic").length, 0);
  assert.equal(filterActivities(activities, "", "unknown").length, 0);
  assert.equal(filterActivities(activities, "sports").length, 2);
  assert.equal(filterActivities(activities, "volunteering").length, 2);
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
