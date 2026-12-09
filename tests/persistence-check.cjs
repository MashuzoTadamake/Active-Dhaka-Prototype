const assert = require("node:assert/strict");
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE || "playwright-core",
);

const origin = process.env.BASE_URL || "http://127.0.0.1:4173";
const password = "ActiveDemo2026";
const organizer = "persistence.organizer@example.invalid";
const participant = "persistence.participant@example.invalid";
const title = "Fictional Persistence Python Workshop";

(async () => {
  let browser;
  let context;
  try {
    async function open(day, storageState) {
      browser = await chromium.launch({
        executablePath: process.env.BROWSER_BIN,
        headless: true,
      });
      context = await browser.newContext({ storageState });
      await context.route("https://tile.openstreetmap.org/**", (route) =>
        route.abort(),
      );
      const tab = await context.newPage();
      tab.setDefaultTimeout(7000);
      await tab.clock.setFixedTime(new Date(`2035-06-${day}T10:00:00+06:00`));
      return tab;
    }
    let page = await open(10);
    const visit = (path) => page.goto(origin + path);
    const field = (label) => page.getByLabel(label, { exact: true });
    const fill = (label, value) => field(label).fill(value);
    const choose = (label, value) => field(label).selectOption(value);
    const button = (name) =>
      page.getByRole("button", { name, exact: typeof name === "string" });
    const press = (name) => button(name).click();
    const see = (name) =>
      page
        .getByText(name, { exact: typeof name === "string" })
        .first()
        .waitFor();
    const bell = () => press(/^Notifications/);
    const register = async (name, email, role) => {
      await visit("/register");
      await fill("Date of birth", "2010-06-10");
      await fill("Full name", name);
      await choose("Account type", role);
      await fill("Email address", email);
      await fill("Password", password);
      await fill("Confirm password", password);
      if (role === "organizer") {
        await fill("Organization name", "Fictional Persistence Studio");
        await choose("Organization type", "academy");
        await fill("Area served", "Uttara");
        await fill("Fictional contact phone", "01XXX-000-803");
      } else await fill("Fictional phone", "01XXX-000-804");
      await press("Create Account");
      await see("Account created");
    };
    const signIn = async (email, route) => {
      await visit("/login");
      const emailInput = field("Email address");
      await emailInput.or(button("Log out")).first().waitFor();
      if (await button("Log out").isVisible()) await press("Log out");
      await fill("Email address", email);
      await fill("Password", password);
      await press("Sign In");
      if (route) await page.waitForURL(origin + route);
      else await see("Unable to log in with those demo credentials.");
    };
    const changeDay = async (day) => {
      await page.clock.setFixedTime(new Date(`2035-06-${day}T10:00:00+06:00`));
      await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    };

    await register("Fictional Organizer", organizer, "organizer");
    await signIn(organizer, "/organizer");
    await press("Create activity");
    await fill("Title", title);
    await choose("Activity type", "learning");
    await fill(
      "Description",
      "A fictional guided activity to verify local saved programs.",
    );
    await fill("Dhaka area", "Uttara");
    await fill("Venue", "Fictional Test Room");
    await fill("Latitude", "23.8735");
    await fill("Longitude", "90.392");
    await fill("Starts at", "2035-06-18T10:00");
    await fill("Ends at", "2035-06-18T11:00");
    await fill("Registration deadline", "2035-06-17T19:00");
    await fill("Available seats (optional)", "5");
    await fill("Minimum age", "18");
    await fill("Maximum age", "65");
    await choose("Cost type", "Free");
    const cover = await page.evaluate(
      () =>
        document.createElement("canvas").toDataURL("image/png").split(",")[1],
    );
    await page.locator('input[type="file"]').setInputFiles({
      name: "fictional.png",
      mimeType: "image/png",
      buffer: Buffer.from(cover, "base64"),
    });
    await press("Submit for review");
    await see(`${title} is pending review.`);
    const detail = await page
      .getByRole("link", { name: title, exact: true })
      .getAttribute("href");
    await signIn("admin@example.invalid", "/admin");
    const pending = page
      .locator(".workflow-panel")
      .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
    await pending.getByText("Review listing details").click();
    await pending.getByRole("button", { name: "Approve and publish" }).click();
    await see(`${title} was published.`);

    await register("Fictional Participant", participant, "participant");
    await signIn(participant, "/");
    await visit("/explore?q=" + encodeURIComponent(title));
    await press(`Save ${title}`);
    await visit(detail);
    await press(`Mark interested in ${title}`);
    await bell();
    await see("Registration closes in 7 days");
    await press("Mark as read");
    await page.reload();
    await button("Notifications").waitFor();
    await bell();
    await see("Registration closes in 7 days");
    assert.equal(await button("Mark as read").count(), 0);
    await press(`Dismiss reminder for ${title}`);
    await see("No deadline reminders for this profile.");

    const storageState = await context.storageState({ indexedDB: true });
    await browser.close();
    page = await open(14, storageState);
    await visit("/my-activities");
    await page.getByRole("link", { name: title, exact: true }).waitFor();
    await press(/^Upcoming Deadlines/);
    await see("Closing in 3 days");
    await button("Notifications, 1 unread").waitFor();
    await bell();
    await see("Registration closes in 3 days");
    await press("Mark all as read");
    await page
      .getByRole("region", { name: "Notifications" })
      .getByRole("link", { name: new RegExp(title) })
      .click();
    await page.waitForURL(origin + detail);

    await changeDay(16);
    await button("Notifications, 1 unread").waitFor();
    await bell();
    await see("Registration closes tomorrow");
    await changeDay(17);
    await see("Registration closes today");
    assert.equal(
      await page
        .getByRole("region", { name: "Notifications" })
        .getByRole("link")
        .count(),
      1,
    );
    await press(`Dismiss reminder for ${title}`);
    await page.reload();
    await bell();
    await see("No deadline reminders for this profile.");
    await changeDay(18);
    await visit("/my-activities");
    await press(/^Expired Programs/);
    await see("Registration closed");
    await press(`Remove ${title} from saved activities`);
    await see("No expired programs");

    await signIn(organizer, "/organizer");
    const listing = page
      .locator(".workflow-panel")
      .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
    await listing.getByText("Interest leads (1)").click();
    await listing.getByText(participant, { exact: true }).waitFor();
    await listing.getByRole("button", { name: "Mark Contacted" }).click();
    await page.reload();
    await listing.getByText("Interest leads (1)").click();
    await listing.getByText("Contacted", { exact: true }).waitFor();
    await press("Reset Demo Data");
    await press("Restore demo examples");
    await page.reload();
    await signIn(participant);
    assert.equal(
      await page.evaluate(() =>
        Object.keys(localStorage).some((key) =>
          key.startsWith("active-dhaka:activities:v2:"),
        ),
      ),
      false,
    );
    console.log(
      "Persistent registration, approval, saves, four reminder intervals, browser reopening, and reset passed.",
    );
  } finally {
    await browser?.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
