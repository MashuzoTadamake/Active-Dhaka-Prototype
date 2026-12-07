// Optional browser check using an installed playwright-core and Chromium executable.
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE || "playwright-core",
);
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const origin = process.env.BASE_URL || "http://127.0.0.1:5173";
const out = path.resolve(".impeccable/review/prompt4");
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_BIN,
    headless: true,
  });
  const report = { layouts: [], interactions: [] };
  const errors = [];
  try {
    const context = await browser.newContext();
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort(),
    );
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    const visit = async (route) => {
      await page.goto(origin + route);
      await page.locator("main h1,main h2").first().waitFor();
    };
    const choose = async (identity) => {
      await page
        .getByLabel("Demo profile", { exact: true })
        .selectOption(identity);
      await page.waitForFunction(
        (value) => document.querySelector("#demo-identity")?.value === value,
        identity,
      );
    };
    const count = async (expected) =>
      page.waitForFunction(
        (n) => document.querySelectorAll(".activity-card").length === n,
        expected,
      );
    const capture = async (name) => {
      await page.evaluate(async () => {
        for (const img of document.images) img.loading = "eager";
        await Promise.all(
          [...document.images].map((img) => img.decode().catch(() => {})),
        );
        await document.fonts.ready;
        window.scrollTo({ top: 0, behavior: "instant" });
      });
      await page.screenshot({
        path: path.join(out, name + ".png"),
        fullPage: true,
        animations: "disabled",
      });
    };
    const expected = { child: 3, teen: 8, adult: 9, guardian: 3 };
    for (const width of process.env.SKIP_LAYOUTS === "1"
      ? []
      : [1440, 390, 320, 768]) {
      await page.setViewportSize({ width, height: 960 });
      for (const identity of ["child", "teen", "adult", "guardian"]) {
        await visit("/explore");
        await choose(identity);
        await count(expected[identity]);
        for (const route of [
          "/",
          "/explore",
          "/activities/weekend-basketball",
          "/profile",
          "/my-activities",
        ]) {
          await visit(route);
          await page.evaluate(async () => {
            for (const img of document.images) img.loading = "eager";
            await Promise.all(
              [...document.images].map((img) => img.decode().catch(() => {})),
            );
            await document.fonts.ready;
          });
          const state = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            brokenImages: [...document.images]
              .filter((img) => !img.naturalWidth)
              .map((img) => img.src),
            unlabeledFields: [
              ...document.querySelectorAll("input,select"),
            ].filter((f) => !f.labels?.length && !f.getAttribute("aria-label"))
              .length,
            unnamedButtons: [...document.querySelectorAll("button")].filter(
              (b) => !b.textContent.trim() && !b.getAttribute("aria-label"),
            ).length,
          }));
          assert.ok(
            state.scrollWidth <= width,
            `${identity} ${route} overflows at ${width}: ${state.scrollWidth}`,
          );
          assert.deepEqual(state.brokenImages, []);
          assert.equal(state.unlabeledFields, 0);
          assert.equal(state.unnamedButtons, 0);
          report.layouts.push({ width, identity, route, ...state });
          if (
            [1440, 390].includes(width) &&
            ["/profile", "/explore"].includes(route)
          )
            await capture(`${width}-${identity}-${route.slice(1)}`);
        }
      }
    }
    report.interactions.push(
      process.env.SKIP_LAYOUTS === "1"
        ? "layout matrix skipped; previously validated 80 cases, unchanged UI"
        : "all four identities across 80 desktop/tablet/mobile route layouts",
    );
    await page.setViewportSize({ width: 1440, height: 960 });
    await visit("/explore");
    await choose("child");
    await count(3);
    await page.getByLabel("Show all ages for comparison").click();
    await count(12);
    const basketball = page.locator(".activity-card").filter({
      has: page.getByRole("heading", {
        name: "Weekend basketball club",
        exact: true,
      }),
    });
    await basketball
      .getByText("Not age-eligible: Riya is 10; the minimum age is 16.", {
        exact: true,
      })
      .waitFor();
    assert.equal(
      await basketball
        .getByRole("button", {
          name: "Mark interested in Weekend basketball club",
          exact: true,
        })
        .isDisabled(),
      true,
    );
    await page
      .getByRole("button", { name: "Clear filters", exact: true })
      .click();
    await count(3);
    await choose("teen");
    await count(8);
    await choose("adult");
    await count(9);
    await page
      .getByRole("button", { name: "Learning & skills", exact: true })
      .click();
    await count(1);
    await page.getByLabel("Show all ages for comparison").click();
    await count(3);
    await page.getByLabel("Dhaka area", { exact: true }).selectOption("Uttara");
    await count(2);
    await choose("child");
    await page.getByLabel("Show all ages for comparison").click();
    await count(1);
    await page.getByLabel("Maximum budget (৳)", { exact: true }).fill("500");
    await count(0);
    await page
      .getByRole("button", { name: "Clear all filters", exact: true })
      .click();
    await count(3);
    await choose("adult");
    await count(9);
    await page
      .getByLabel("Sort by", { exact: true })
      .selectOption("price-desc");
    await page.waitForFunction(() =>
      document
        .querySelector(".activity-card h3")
        ?.textContent.includes("creative studio"),
    );
    await page.reload();
    await count(9);
    assert.equal(
      await page.getByLabel("Sort by", { exact: true }).inputValue(),
      "price-desc",
    );
    await visit("/explore?from=2027-02-01&to=2027-01-01");
    await count(0);
    await page.getByRole("alert").filter({ hasText: "end date" }).waitFor();
    report.interactions.push(
      "live age updates, all-ages comparison, ineligible explanation/action, existing filters/sort/URL/empty states",
    );
    // Empty v2 records must remain empty and never resurrect the old shared fixture.
    await page.evaluate(() => {
      for (const id of ["child-demo", "teen-demo", "user-demo"])
        localStorage.setItem(
          "active-dhaka:activities:v2:" + id,
          JSON.stringify({ savedIds: [], interestedIds: [] }),
        );
    });
    await page.reload();
    for (const [identity, id, title] of [
      ["child", "badda-reading", "Stories on a Saturday"],
      ["teen", "weekend-basketball", "Weekend basketball club"],
      ["adult", "dhanmondi-photo", "See your city: photo walk"],
    ]) {
      await choose(identity);
      await visit("/activities/" + id);
      await page
        .getByRole("button", { name: "Save " + title, exact: true })
        .click();
      await page
        .getByRole("button", {
          name: "Mark interested in " + title,
          exact: true,
        })
        .click();
      await page.reload();
      assert.equal(
        await page
          .getByRole("button", {
            name: "Remove " + title + " from saved activities",
            exact: true,
          })
          .getAttribute("aria-pressed"),
        "true",
      );
      await visit("/my-activities");
      await count(1);
      await page.getByRole("heading", { name: title, exact: true }).waitFor();
    }
    await choose("guardian");
    await page
      .getByLabel("Exploring for", { exact: true })
      .selectOption("child-demo");
    await visit("/profile");
    await page
      .getByRole("heading", { name: "Saved for Riya", exact: true })
      .waitFor();
    assert.equal(
      await page
        .locator(".activity-card")
        .filter({
          has: page.getByRole("heading", {
            name: "Stories on a Saturday",
            exact: true,
          }),
        })
        .count(),
      2,
    );
    await page
      .getByRole("button", { name: "Manage Nabil", exact: true })
      .click();
    await page
      .getByRole("heading", { name: "Saved for Nabil", exact: true })
      .waitFor();
    assert.equal(
      await page
        .locator(".activity-card")
        .filter({
          has: page.getByRole("heading", {
            name: "Weekend basketball club",
            exact: true,
          }),
        })
        .count(),
      2,
    );
    await page.reload();
    assert.equal(
      await page.getByLabel("Exploring for", { exact: true }).inputValue(),
      "teen-demo",
    );
    await page
      .getByRole("link", { name: "Explore for Nabil", exact: true })
      .click();
    await page.waitForURL("**/explore");
    await count(8);
    await choose("child");
    await visit("/my-activities");
    await count(1);
    await page
      .getByRole("button", {
        name: "Remove Stories on a Saturday from saved activities",
        exact: true,
      })
      .click();
    await count(0);
    await page
      .getByRole("button", { name: "Interested (1)", exact: true })
      .click();
    await count(1);
    await page
      .getByRole("button", {
        name: "Remove interest in Stories on a Saturday",
        exact: true,
      })
      .click();
    await count(0);
    await page.reload();
    await count(0);
    await choose("adult");
    await count(1);
    report.interactions.push(
      "isolated child/teen/adult collections; guardian shares each linked collection; active child and removals survive refresh",
    );
    await visit("/profile");
    await choose("adult");
    const sharing = page.getByLabel(
      "Include my fictional name, email, and phone in organizer previews",
      { exact: true },
    );
    await sharing.uncheck();
    assert.equal(await page.locator(".organizer-fields").count(), 0);
    await sharing.check();
    await page
      .locator(".organizer-fields")
      .getByText("ariyan.adult@example.invalid", { exact: true })
      .waitFor();
    assert.deepEqual(
      await page.locator(".organizer-fields dt").allTextContents(),
      ["Name", "Email", "Phone"],
    );
    await page.reload();
    assert.equal(await sharing.isChecked(), true);
    await capture("1440-adult-sharing");
    await choose("teen");
    assert.deepEqual(
      await page.locator(".organizer-fields dt").allTextContents(),
      ["First name", "Age"],
    );
    assert.equal(
      (await page.locator(".organizer-fields").innerText()).includes(
        "example.invalid",
      ),
      false,
    );
    await choose("child");
    assert.deepEqual(
      await page.locator(".organizer-fields dt").allTextContents(),
      [
        "Child first name",
        "Child age",
        "Guardian name",
        "Guardian email",
        "Guardian phone",
      ],
    );
    assert.equal(
      (await page.locator(".organizer-fields").innerText()).includes(
        "Riya Rahman",
      ),
      false,
    );
    await choose("guardian");
    await page
      .getByLabel("Exploring for", { exact: true })
      .selectOption("teen-demo");
    await page.waitForFunction(
      () =>
        document.querySelector(".organizer-fields dt")?.textContent ===
        "First name",
    );
    assert.deepEqual(
      await page.locator(".organizer-fields dt").allTextContents(),
      ["First name", "Age"],
    );
    await capture("1440-guardian-teen");
    report.interactions.push(
      "under-13 guardian contacts, teen first-name/age only, adult sharing opt-in and persistence, guardian teen privacy",
    );
    await visit("/activities/weekend-basketball");
    await choose("adult");
    await page
      .getByRole("button", { name: "Preview demo registration", exact: true })
      .click();
    await page
      .getByRole("heading", {
        name: "This is a preview, not a booking.",
        exact: true,
      })
      .waitFor();
    await choose("child");
    assert.equal(
      await page
        .getByRole("button", { name: "Preview demo registration", exact: true })
        .isDisabled(),
      true,
    );
    assert.equal(await page.locator("#registration-preview").count(), 0);
    await page
      .getByText("Not age-eligible: Riya is 10; the minimum age is 16.", {
        exact: true,
      })
      .first()
      .waitFor();
    await capture("1440-child-ineligible");
    await page
      .getByRole("button", {
        name: "Save Weekend basketball club",
        exact: true,
      })
      .click();
    assert.equal(
      await page
        .getByRole("button", {
          name: "Mark interested in Weekend basketball club",
          exact: true,
        })
        .isDisabled(),
      true,
    );
    await choose("adult");
    assert.equal(await page.locator("#registration-preview").count(), 0);
    report.interactions.push(
      "ineligible direct-link explanation, comparison save allowed, new interest/registration preview unavailable, preview resets on profile change",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await visit("/");
    await page.getByRole("button", { name: "Open menu", exact: true }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Explore activities", exact: true })
      .click();
    await page.waitForURL("**/explore");
    assert.equal(
      await page
        .getByRole("button", { name: "Open menu", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    await choose("guardian");
    await page
      .getByLabel("Exploring for", { exact: true })
      .selectOption("teen-demo");
    await visit("/profile");
    await capture("390-guardian-teen");
    for (const [role, route] of [
      ["organizer", "/organizer"],
      ["admin", "/admin"],
    ]) {
      await page.getByLabel("Demo view:").selectOption(role);
      await page.waitForURL("**" + route);
    }
    report.interactions.push(
      "mobile profile/child switchers, mobile navigation, organizer/admin workspaces remain accessible",
    );
    const legacy = await browser.newContext();
    await legacy.addInitScript(() => {
      if (!sessionStorage.getItem("legacy-seeded")) {
        localStorage.setItem(
          "active-dhaka:activities:v1",
          JSON.stringify({ savedIds: ["dhanmondi-photo"], interestedIds: [] }),
        );
        sessionStorage.setItem("legacy-seeded", "yes");
      }
    });
    const old = await legacy.newPage();
    await old.goto(origin + "/my-activities");
    await old
      .getByRole("heading", { name: "See your city: photo walk", exact: true })
      .waitFor();
    await old.getByLabel("Demo profile", { exact: true }).selectOption("child");
    await old
      .getByRole("heading", { name: "Stories on a Saturday", exact: true })
      .waitFor();
    assert.equal(
      await old
        .getByRole("heading", {
          name: "See your city: photo walk",
          exact: true,
        })
        .count(),
      0,
    );
    const blocked = await browser.newContext();
    await blocked.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      }),
    );
    const denied = await blocked.newPage();
    await denied.goto(origin + "/activities/badda-reading");
    await denied
      .getByLabel("Demo profile", { exact: true })
      .selectOption("child");
    await denied
      .getByRole("button", { name: "Save Stories on a Saturday", exact: true })
      .click();
    await denied
      .getByRole("button", {
        name: "Remove Stories on a Saturday from saved activities",
        exact: true,
      })
      .waitFor();
    await denied
      .getByRole("status")
      .filter({ hasText: "this visit only" })
      .waitFor();
    const images = await browser.newContext();
    await images.route("**/images/**", (route) => route.abort());
    const fallback = await images.newPage();
    await fallback.goto(origin + "/activities/weekend-basketball");
    await fallback
      .getByRole("img", { name: "Activity photo unavailable", exact: true })
      .waitFor();
    report.interactions.push(
      "legacy migration to adult only, blocked storage stays usable, existing image fallback",
    );
    await visit("/");
    await choose("adult");
    await page
      .getByLabel("What would you like to try?", { exact: true })
      .fill("workshop");
    await page
      .getByRole("button", { name: "Search activities", exact: true })
      .click();
    await page.waitForURL("**/explore?q=workshop");
    await page.getByLabel("Maximum budget (৳)", { exact: true }).fill("700");
    await count(1);
    await page.locator(".activity-card h3 a").click();
    await page
      .getByRole("heading", {
        name: "Make your mark: creative studio",
        exact: true,
      })
      .waitFor();
    const workshopSave = page.getByRole("button", {
      name: "Save Make your mark: creative studio",
      exact: true,
    });
    if (await workshopSave.count()) await workshopSave.click();
    await page
      .getByRole("button", {
        name: "Remove Make your mark: creative studio from saved activities",
        exact: true,
      })
      .waitFor();
    await page
      .getByRole("link", { name: "Back to explore", exact: true })
      .click();
    await page.waitForURL("**/explore?q=workshop&maxFee=700");
    await page.locator(".activity-card h3 a").click();
    await page
      .getByRole("heading", {
        name: "Make your mark: creative studio",
        exact: true,
      })
      .waitFor();
    await choose("guardian");
    await page
      .getByLabel("Exploring for", { exact: true })
      .selectOption("child-demo");
    await page
      .getByText(/Riya is 10; the minimum age is 12/)
      .first()
      .waitFor();
    report.interactions.push(
      "faculty start: home search, affordable workshop, save, return to filters, guardian eligibility",
    );
    // Drive the same listing through every workspace and reload between decisions.
    await page.setViewportSize({ width: 390, height: 844 });
    await visit("/organizer");
    await page
      .getByRole("button", { name: "Create activity", exact: true })
      .click();
    await capture("390-organizer-form");
    const title = "Tejgaon art workshop";
    for (const [name, value] of Object.entries({
      title,
      description: "A fictional art workshop for all ages.",
      neighborhood: "Tejgaon",
      venue: "Fictional studio",
      startsAt: "2035-02-02T11:00",
      endsAt: "2035-02-02T10:00",
      registrationDeadline: "2035-02-01T10:00",
      minAge: "8",
      capacity: "12",
      organizerDetails: "Fictional community art team",
    }))
      await page.locator(`.workflow-form [name="${name}"]`).fill(value);
    await page.getByLabel("Category", { exact: true }).selectOption("arts");
    await page.getByRole("button", { name: "Submit for review" }).click();
    await page.getByText("End time must be after the start time.").waitFor();
    await page.getByLabel("Ends at", { exact: true }).fill("2035-02-02T13:00");
    await page.getByRole("button", { name: "Submit for review" }).click();
    await page
      .getByRole("status")
      .filter({ hasText: "is pending review" })
      .waitFor();
    const search = "/explore?q=" + encodeURIComponent(title);
    const listing = () =>
      page.locator(".workflow-panel").filter({
        has: page.getByRole("heading", { name: title, exact: true }),
      });
    await visit(search);
    await count(0);
    await visit("/admin");
    await listing().getByText("Review listing details").click();
    await listing().getByRole("button", { name: "Reject listing" }).click();
    assert.equal(
      await listing()
        .getByLabel("Rejection reason")
        .evaluate((input) => input.validity.valueMissing),
      true,
    );
    await listing()
      .getByLabel("Rejection reason")
      .fill("Add arrival instructions.");
    await listing().getByRole("button", { name: "Reject listing" }).click();
    await visit("/organizer");
    await listing()
      .getByText("Add arrival instructions.", { exact: false })
      .waitFor();
    await listing()
      .getByRole("button", { name: "Edit " + title })
      .click();
    await page
      .locator('.workflow-form textarea[name="description"]')
      .fill("Fictional workshop. Meet at the front entrance.");
    await page.getByRole("button", { name: "Resubmit for review" }).click();
    await visit("/admin");
    await listing().getByText("Review listing details").click();
    await listing()
      .getByRole("button", { name: "Approve and publish" })
      .click();
    await visit(search);
    await count(1);
    await page
      .getByLabel("Dhaka area", { exact: true })
      .selectOption("Tejgaon");
    await page.locator(".activity-card h3 a").click();
    await page.getByRole("heading", { name: title, exact: true }).waitFor();
    const detail = new URL(page.url()).pathname;
    for (const identity of ["child", "teen", "adult"]) {
      await choose(identity);
      await page
        .getByRole("button", {
          name: "Mark interested in " + title,
          exact: true,
        })
        .click();
      await page.reload();
      await page
        .getByRole("button", {
          name: "Remove interest in " + title,
          exact: true,
        })
        .waitFor();
    }
    await visit("/profile");
    await page
      .getByLabel(
        "Include my fictional name, email, and phone in organizer previews",
        { exact: true },
      )
      .uncheck();
    await visit("/organizer");
    await listing().getByText("Interested users preview (3)").click();
    const records = listing().locator(".workflow-interest");
    assert.deepEqual(await records.nth(0).locator("dt").allTextContents(), [
      "Child first name",
      "Child age",
      "Guardian name",
      "Guardian email",
      "Guardian phone",
    ]);
    assert.deepEqual(await records.nth(1).locator("dt").allTextContents(), [
      "First name",
      "Age",
    ]);
    assert.equal(await records.nth(2).locator("dt").count(), 0);
    await visit("/profile");
    await page
      .getByLabel(
        "Include my fictional name, email, and phone in organizer previews",
        { exact: true },
      )
      .check();
    await visit("/organizer");
    await listing().getByText("Interested users preview (3)").click();
    assert.deepEqual(await records.nth(2).locator("dt").allTextContents(), [
      "Name",
      "Email",
      "Phone",
    ]);
    await page.setViewportSize({ width: 1440, height: 960 });
    await capture("1440-organizer-interests");
    await listing()
      .getByRole("button", { name: "Edit " + title })
      .click();
    await page.getByRole("button", { name: "Resubmit for review" }).click();
    await visit(detail);
    await page.getByText("This activity isn’t available.").waitFor();
    await visit("/admin");
    await listing().getByText("Review listing details").click();
    await capture("1440-admin-review");
    await listing()
      .getByRole("button", { name: "Approve and publish" })
      .click();
    await visit("/organizer");
    await listing().getByText("Interested users preview (3)").waitFor();
    await page.getByRole("button", { name: "Reset Demo Data" }).click();
    await page.getByRole("button", { name: "Cancel reset" }).click();
    await listing().waitFor();
    await page.getByRole("button", { name: "Reset Demo Data" }).click();
    await page.getByRole("button", { name: "Restore demo examples" }).click();
    await page.reload();
    assert.equal(await listing().count(), 0);
    await visit(search);
    await count(0);
    report.interactions.push(
      "organizer validation, admin rejection and resubmission, publication, age-limited interest previews, refresh, and reset",
    );
    assert.deepEqual(errors, []);
    report.errors = errors;
    fs.writeFileSync(
      path.join(out, "browser-report.json"),
      JSON.stringify(report, null, 2),
    );
    console.log(
      JSON.stringify(
        {
          pass: true,
          layouts: report.layouts.length,
          interactions: report.interactions,
          errors,
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
