// Optional browser smoke check; use an installed playwright-core and a Chromium executable.
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE || "playwright-core",
);
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const origin = process.env.BASE_URL || "http://127.0.0.1:5173";
const out = path.resolve(".impeccable/review/prompt2");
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
    // The prototype needs no network services; map navigation is inspected, not opened.
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort(),
    );
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    const visit = async (route) => {
      await page.goto(origin + route);
      await page.locator("main h1, main h2").first().waitFor();
    };
    const count = async (expected) => {
      await page.waitForFunction(
        (n) => document.querySelectorAll(".activity-card").length === n,
        expected,
      );
    };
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
    const routes = [
      "/",
      "/explore",
      "/activities/weekend-basketball",
      "/activities/green-morning",
      "/activities/aftabnagar-nature",
      "/activities/junior-robotics",
      "/my-activities",
      "/profile",
      "/organizer",
      "/admin",
      "/activities/community-picnic",
      "/missing",
    ];
    const screenshots = [
      "/",
      "/explore",
      "/activities/weekend-basketball",
      "/my-activities",
      "/profile",
    ];
    for (const width of [1440, 390, 320, 768]) {
      await page.setViewportSize({ width, height: 960 });
      for (const route of routes) {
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
          unnamedButtons: [...document.querySelectorAll("button")].filter(
            (b) => !b.textContent.trim() && !b.getAttribute("aria-label"),
          ).length,
          unlabeledFields: [
            ...document.querySelectorAll("input,select"),
          ].filter((f) => !f.labels?.length && !f.getAttribute("aria-label"))
            .length,
        }));
        assert.ok(
          state.scrollWidth <= width,
          `Overflow on ${route} at ${width}: ${state.scrollWidth}`,
        );
        assert.deepEqual(state.brokenImages, []);
        assert.equal(state.unnamedButtons, 0);
        assert.equal(state.unlabeledFields, 0);
        report.layouts.push({ width, route, ...state });
        if ([1440, 390].includes(width) && screenshots.includes(route))
          await capture(
            `${width}-${route === "/" ? "home" : route.slice(1).replaceAll("/", "-")}`,
          );
      }
    }
    await page.setViewportSize({ width: 1440, height: 960 });
    await visit("/");
    await page.getByLabel("What would you like to try?").fill("basketball");
    await page
      .getByRole("button", { name: "Search activities", exact: true })
      .click();
    await page.waitForURL("**/explore?q=basketball");
    await count(1);
    await page.locator(".activity-card h3 a").click();
    await page.waitForURL("**/activities/weekend-basketball");
    await page
      .getByRole("button", { name: "Preview demo registration", exact: true })
      .click();
    await page
      .getByRole("heading", { name: "This is a preview, not a booking." })
      .waitFor();
    await page
      .getByRole("button", { name: "Close registration preview", exact: true })
      .click();
    assert.equal(await page.locator("#registration-preview").count(), 0);
    assert.match(
      await page
        .getByRole("link", { name: /View the area on Google Maps/ })
        .getAttribute("href"),
      /Dhanmondi/,
    );
    report.interactions.push(
      "home search, detail navigation, honest registration preview, area-only map link",
    );
    await visit("/explore");
    await page
      .getByRole("button", { name: "Learning & skills", exact: true })
      .click();
    await count(3);
    await page.getByLabel("Dhaka area", { exact: true }).selectOption("Uttara");
    await count(2);
    await page.getByLabel("Participant age", { exact: true }).fill("12");
    await count(1);
    await page.getByLabel("Maximum budget (৳)", { exact: true }).fill("500");
    await count(0);
    await page
      .getByRole("button", { name: "Clear all filters", exact: true })
      .click();
    await count(12);
    await page
      .getByLabel("Activity price", { exact: true })
      .selectOption("free");
    await count(4);
    await page
      .getByLabel("Activity date from", { exact: true })
      .fill("2027-01-23");
    await count(3);
    await page
      .getByLabel("Activity date to", { exact: true })
      .fill("2027-01-24");
    await count(2);
    await page
      .getByLabel("Activity date to", { exact: true })
      .fill("2027-01-01");
    await count(0);
    await page.getByRole("alert").filter({ hasText: "end date" }).waitFor();
    await page
      .getByRole("button", { name: "Clear all filters", exact: true })
      .click();
    await count(12);
    await page
      .getByLabel("Sort by", { exact: true })
      .selectOption("price-desc");
    await page.waitForFunction(() =>
      document
        .querySelector(".activity-card h3")
        ?.textContent.includes("Junior robotics"),
    );
    await page.getByLabel("Sort by", { exact: true }).selectOption("date-desc");
    await page.waitForFunction(() =>
      document
        .querySelector(".activity-card h3")
        ?.textContent.includes("Small-space gardening"),
    );
    await page.reload();
    await count(12);
    assert.equal(
      await page.getByLabel("Sort by", { exact: true }).inputValue(),
      "date-desc",
    );
    report.interactions.push(
      "combined area/category/age/budget/price/date filters, invalid date range, reset, date and price sorts, URL refresh",
    );
    await visit(
      "/explore?q=basketball&age=20&category=sports&neighborhood=Dhanmondi&maxFee=200",
    );
    await count(1);
    for (const text of [
      "Suitable for age 20",
      "Matches your selected interest",
      "Within your selected budget",
      "In your preferred area",
    ])
      await page
        .locator(".match-reasons")
        .getByText(text, { exact: true })
        .waitFor();
    report.interactions.push("all four truthful matching explanations");
    // Start from an intentionally empty collection, rather than depending on seed records.
    await page.evaluate(() =>
      localStorage.setItem(
        "active-dhaka:activities:v1",
        JSON.stringify({ savedIds: [], interestedIds: [] }),
      ),
    );
    await visit("/activities/weekend-basketball");
    await page
      .getByRole("button", {
        name: "Save Weekend basketball club",
        exact: true,
      })
      .click();
    await page
      .getByRole("button", {
        name: "Mark interested in Weekend basketball club",
        exact: true,
      })
      .click();
    await page.reload();
    assert.equal(
      await page
        .getByRole("button", {
          name: "Remove Weekend basketball club from saved activities",
          exact: true,
        })
        .getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await page
        .getByRole("button", {
          name: "Remove interest in Weekend basketball club",
          exact: true,
        })
        .getAttribute("aria-pressed"),
      "true",
    );
    await visit("/my-activities");
    await count(1);
    await page
      .getByRole("button", { name: "Interested (1)", exact: true })
      .click();
    await count(1);
    await page
      .getByRole("button", {
        name: "Remove interest in Weekend basketball club",
        exact: true,
      })
      .click();
    await count(0);
    await page
      .getByRole("button", { name: "All saved (1)", exact: true })
      .click();
    await count(1);
    await page
      .getByRole("button", {
        name: "Remove Weekend basketball club from saved activities",
        exact: true,
      })
      .click();
    await count(0);
    await page.reload();
    await count(0);
    await capture("1440-empty-collection");
    report.interactions.push(
      "save + interested across refresh and routes; remove both; deliberately empty lists remain empty",
    );
    await visit("/activities/green-morning");
    await page
      .getByText("Not provided by the sample organizer", { exact: true })
      .waitFor();
    await visit("/activities/aftabnagar-nature");
    await page.getByText(/Available seats not provided/).waitFor();
    await visit("/activities/junior-robotics");
    assert.equal(
      await page
        .getByRole("button", { name: "Preview demo registration", exact: true })
        .isDisabled(),
      true,
    );
    await page
      .getByText("This sample activity has no seats available.", {
        exact: true,
      })
      .waitFor();
    report.interactions.push(
      "missing deadline, missing seats, full activity fallback",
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
    await page.getByLabel("Demo view:").selectOption("guardian");
    await page.waitForURL("**/profile");
    await visit("/explore");
    await page.getByText(/Riya Rahman \(age 12/).waitFor();
    report.interactions.push(
      "mobile navigation and guardian sample profile explanations",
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
    await denied.goto(origin + "/activities/weekend-basketball");
    await denied
      .getByRole("button", {
        name: "Save Weekend basketball club",
        exact: true,
      })
      .click();
    await denied
      .getByRole("button", {
        name: "Remove Weekend basketball club from saved activities",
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
      "blocked storage stays usable with warning; missing photo fallback",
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
