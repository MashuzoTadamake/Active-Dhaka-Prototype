const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE || "playwright-core",
);
const origin = process.env.BASE_URL || "http://127.0.0.1:4173";
const fixedTime = new Date("2026-12-10T10:00:00+06:00");
const birthday = (age) => `${2026 - age}-12-10`;
const samira = "samira.guardian@example.invalid";
const adult = "ariyan.adult@example.invalid";
const seedTeen = "nabil.teen@example.invalid";
const screenshots = process.env.SCREENSHOT_DIR;
const password = "ActiveDemo2026";

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_BIN,
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await page.clock.setFixedTime(fixedTime);
    await page.route("https://tile.openstreetmap.org/**", (route) =>
      route.abort(),
    );
    page.setDefaultTimeout(6000);
    const exceptions = [];
    page.on("pageerror", (error) => exceptions.push(error.message));
    const byText = (value) =>
      page
        .locator("main")
        .getByText(value, { exact: typeof value === "string" })
        .first();
    const see = (value) => byText(value).waitFor();
    const button = (name) =>
      page.getByRole("button", { name, exact: typeof name === "string" });
    const click = (name) => button(name).click();
    const visit = async (route) => {
      assert.ok((await page.goto(origin + route)).ok());
      await page.locator("main h1").waitFor();
    };
    const saveShot = async (file, width) => {
      if (!screenshots) return;
      fs.mkdirSync(screenshots, { recursive: true });
      await page.setViewportSize({ width, height: width < 500 ? 950 : 850 });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(screenshots, file + ".png"),
        fullPage: true,
        animations: "disabled",
      });
      await page.setViewportSize({ width: 1440, height: 900 });
    };
    const dob = () => page.getByLabel("Date of birth", { exact: true });
    const types = () =>
      page.getByLabel("Account type").locator("option").allTextContents();
    const start = async (age, expected) => {
      await visit("/register");
      await dob().fill(birthday(age));
      await see(`Age ${age} · ${expected}`);
    };
    const fill = async (name, email, guardian) => {
      await page.getByLabel("Full name").fill(name);
      await page.getByLabel("Password", { exact: true }).fill(password);
      await page.getByLabel("Confirm password", { exact: true }).fill(password);
      await page.getByLabel("Email address", { exact: true }).fill(email);
      if (guardian !== undefined)
        await page.getByLabel("Guardian email").fill(guardian);
      else if (
        await page.getByLabel("Fictional phone", { exact: true }).count()
      )
        await page
          .getByLabel("Fictional phone", { exact: true })
          .fill("01XXX-000-401");
    };
    const signIn = async (
      email,
      destination,
      message,
      secret = password,
      preservePage = false,
    ) => {
      if (!preservePage) await visit("/login");
      const emailField = page.getByLabel("Email address", { exact: true });
      await button("Log out").or(emailField).first().waitFor();
      if (await button("Log out").isVisible()) await click("Log out");
      await emailField.fill(email);
      await page.getByLabel("Password", { exact: true }).fill(secret);
      await click("Sign In");
      if (destination) await page.waitForURL(origin + destination);
      else await see(message);
    };
    const layout = async (width) => {
      const state = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        overflowing: [...document.querySelectorAll("main *")]
          .filter(
            (element) => element.getBoundingClientRect().right > innerWidth,
          )
          .slice(0, 5)
          .map((element) => element.textContent?.trim().slice(0, 70)),
        unlabeled: [
          ...document.querySelectorAll("main input, main select"),
        ].filter((field) => !field.labels?.length).length,
      }));
      assert.ok(
        state.width <= width,
        `Overflow at ${width}: ${state.width} (${state.overflowing.join(", ")})`,
      );
      assert.equal(state.unlabeled, 0);
    };

    await visit("/");
    await page
      .getByRole("link", { name: "Sign Up", exact: true })
      .filter({ visible: true })
      .click();
    await page.waitForURL(origin + "/register");
    await page
      .getByRole("link", { name: "Sign In", exact: true })
      .filter({ visible: true })
      .last()
      .click();
    await page.waitForURL(origin + "/login");
    assert.equal(
      await page.getByLabel("Password", { exact: true }).inputValue(),
      "",
    );
    assert.equal(
      await page.getByLabel("Fictional accounts").isVisible(),
      false,
    );
    await page.getByText("Use a demo account", { exact: true }).click();
    await page.getByLabel("Fictional accounts").selectOption(seedTeen);
    assert.equal(
      await page.getByLabel("Email address", { exact: true }).inputValue(),
      seedTeen,
    );
    assert.equal(
      await page.getByLabel("Password", { exact: true }).inputValue(),
      password,
    );
    await page
      .locator("main")
      .getByRole("link", { name: "Sign Up", exact: true })
      .click();
    await page.waitForURL(origin + "/register");
    await dob().fill("2026-12-11");
    await see(/valid date of birth/);
    assert.equal(await button("Create Account").isDisabled(), true);
    await dob().fill("2012-02-30");
    assert.equal(await button("Create Account").isDisabled(), true);
    await page.getByText("Try a fictional example", { exact: true }).click();
    for (const [age, example] of [
      [10, "Child"],
      [16, "Teen"],
      [21, "Adult Participant"],
      [25, "Adult Organizer"],
      [35, "Guardian"],
    ]) {
      await click(`Try ${example} — Age ${age}`);
      assert.equal(await dob().inputValue(), birthday(age));
    }
    await start(12, "Child");
    assert.deepEqual(await types(), []);
    assert.equal(await button("Create Account").isDisabled(), true);
    await start(10, "Child");
    await see(
      "Children under 13 need a parent or guardian to create and manage their profile.",
    );
    await saveShot("child", 390);
    await page
      .getByRole("link", { name: "Sign in to an existing guardian account" })
      .click();
    await signIn(adult, null, /Use a guardian account/, password, true);
    await signIn(samira, "/profile", undefined, password, true);
    await see("Guardian dashboard");
    await start(10, "Child");
    await page.getByRole("link", { name: "Create a guardian account" }).click();
    await dob().fill(birthday(17));

    await see("A guardian must be at least 18 years old.");
    await page.getByText("Try a fictional example", { exact: true }).click();
    await click("Try Guardian — Age 35");
    assert.deepEqual(await types(), ["Guardian"]);
    await saveShot("guardian", 390);

    await fill("Mira Guardian", "family.auth@example.invalid");
    await click("Create Account");
    await see("Account created");
    await page
      .getByRole("link", { name: "Sign in to add a child profile" })
      .click();
    await signIn(
      "family.auth@example.invalid",
      "/profile",
      undefined,
      password,
      true,
    );
    await click("Add child profile");
    await page.getByLabel("Fictional first name").fill("Pia");
    await dob().fill(birthday(10));
    await click("Save child profile");
    await see("Child profile saved and selected.");
    await page.getByLabel("Exploring for").selectOption({ label: "Yourself" });
    await page
      .getByLabel("Exploring for")
      .selectOption({ label: "Pia · age 10" });

    for (const age of [13, 16, 17]) {
      await start(age, "Teen");
      await see(
        "To create a teen account, you need permission from your parent or guardian.",
      );
      assert.deepEqual(await types(), ["Teen Participant"]);
      if (age === 17) continue;

      const email = `teen${age}@example.invalid`;
      await fill(`Teen${age} Demo`, email, adult);
      await click("Create Account");
      await see(/active fictional guardian/);
      await page.getByLabel("Guardian email").fill(samira);
      await click("Create Account");
      await see("Pending Guardian Approval");
      if (age === 16) {
        await saveShot("teen", 1440);
        await page.getByRole("link", { name: "Open guardian sign-in" }).click();
        await signIn(
          samira,
          "/profile#teen-consent",
          undefined,
          password,
          true,
        );
        await see("Teen consent requests");
      }
    }

    const teen13 = "teen13@example.invalid";
    const teen16 = "teen16@example.invalid";
    await signIn(teen13, null, /Pending Guardian Approval/);
    await page.reload();
    await signIn(teen13, null, /Pending Guardian Approval/, password, true);
    await signIn("missing@example.invalid", null, /Unable to log in/);
    await signIn(seedTeen, null, /Unable to log in/, "incorrect-password");
    await signIn("family.auth@example.invalid", "/profile");
    assert.equal(await button("Approve request").count(), 0);
    await signIn(seedTeen, "/");
    await visit("/profile#teen-consent");
    assert.equal(await button("Approve request").count(), 0);
    await signIn("admin@example.invalid", "/admin");
    await page.getByLabel("Account status").selectOption("pending");
    await see("Teen13 Demo · Pending Guardian Approval");
    await see("Teen16 Demo · Pending Guardian Approval");
    await see(/Teen consent · Pending 2 · Approved 0 · Rejected 0/);
    assert.equal(await button("Approve request").count(), 0);
    await signIn(samira, "/profile");
    const request = (name) =>
      page
        .locator("#teen-consent .workflow-panel")
        .filter({ has: page.getByRole("heading", { name, exact: true }) });
    await request("Teen13 Demo")
      .getByRole("button", { name: "Approve request" })
      .click();
    await request("Teen16 Demo")
      .getByRole("button", { name: "Reject request" })
      .click();
    await see(/Consent rejected for Teen16/);
    await page.reload();
    await request("Teen13 Demo")
      .getByText("Approved", { exact: true })
      .waitFor();
    await request("Teen16 Demo")
      .getByText("Guardian Consent Rejected", { exact: true })
      .waitFor();
    await signIn(teen13, "/");
    await page
      .getByText("Fictional profile · age 13", { exact: true })
      .waitFor();
    await visit("/explore?view=map");
    await page.locator(".leaflet-container").first().waitFor();
    await signIn(teen16, null, /Guardian consent was rejected/);
    await page
      .getByRole("link", { name: "Request guardian approval again" })
      .click();
    await dob().fill(birthday(16));

    assert.equal(
      await page.getByLabel("Email address", { exact: true }).inputValue(),
      teen16,
    );
    await fill("Teen16 Demo", teen16, samira);
    await click("Create Account");
    await see("Pending Guardian Approval");
    await signIn(teen16, null, /Pending Guardian Approval/);
    await signIn(samira, "/profile");
    await request("Teen16 Demo")
      .getByRole("button", { name: "Approve request" })
      .click();
    await signIn(teen16, "/");
    await page
      .getByText("Fictional profile · age 16", { exact: true })
      .waitFor();

    await start(18, "Adult");
    assert.deepEqual(await types(), [
      "Adult Participant",
      "Organizer",
      "Guardian",
    ]);
    await saveShot("adult", 1440);

    assert.equal(await page.getByLabel("Guardian email").count(), 0);
    await fill("Adult Demo", adult);
    await page
      .getByLabel("Confirm password", { exact: true })
      .fill("WrongDemo2026");
    await click("Create Account");
    await see("Passwords do not match.");
    await page.getByLabel("Confirm password", { exact: true }).fill(password);
    await click("Create Account");
    await see(/already uses that email/);
    const adultNew = "adult.auth@example.invalid";
    await fill("Adult Demo", adultNew);
    await click("Create Account");
    await see("Account created");
    await signIn(adultNew, "/");
    await start(25, "Adult");
    await page.getByLabel("Account type").selectOption("organizer");
    await dob().fill(birthday(17));
    assert.deepEqual(await types(), ["Teen Participant"]);
    assert.equal(await page.getByLabel("Guardian email").count(), 1);
    await dob().fill(birthday(25));
    assert.deepEqual(await types(), [
      "Adult Participant",
      "Organizer",
      "Guardian",
    ]);
    assert.equal(await page.getByLabel("Guardian email").count(), 0);
    assert.equal(
      await page.getByLabel("Account type").inputValue(),
      "participant",
    );
    await page.getByLabel("Account type").selectOption("organizer");

    await fill("Organizer Demo", "organizer.auth@example.invalid");
    await page
      .getByLabel("Organization name")
      .fill("Riverside Fictional Studio");
    await page.getByLabel("Organization type").selectOption("academy");
    await page.getByLabel("Fictional contact phone").fill("01XXX-000-402");
    await page.getByLabel("Area served").fill("Uttara");
    await click("Create Account");
    await see("Account created");
    await signIn("organizer.auth@example.invalid", "/organizer");
    await visit("/login");
    await click("Simulate session expiration");
    await see(/seven-day inactivity period was simulated/);
    await page.evaluate(() => {
      localStorage.setItem(
        "active-dhaka:session:v1",
        JSON.stringify({
          accountId: "user-demo",
          lastActive: Date.now() - 7 * 86400000,
        }),
      );
    });
    await visit("/login");
    await see(/expired after seven days of inactivity/);
    assert.ok(
      !(
        await page.evaluate(() =>
          localStorage.getItem("active-dhaka:accounts:v1"),
        )
      )?.includes(password),
    );
    await signIn("admin@example.invalid", "/admin");
    await page.getByLabel("Search accounts").fill(teen16);
    await byText("Teen16 Demo · Active").click();
    page.once("dialog", (dialog) => dialog.accept());
    await click("Suspend account");
    await signIn(teen16, null, /account is suspended/);

    let layouts = 0;
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await visit("/login");
      await layout(width);
      layouts++;
      for (const [age, bracket] of [
        [10, "Child"],
        [16, "Teen"],
        [21, "Adult"],
      ]) {
        await start(age, bracket);
        await layout(width);
        layouts++;
      }
    }
    await visit("/profile");
    await click("Reset Demo Data");
    await click("Restore demo examples");
    await page.reload();
    await signIn(teen13, null, /Unable to log in/);
    await signIn(seedTeen, "/");
    assert.deepEqual(exceptions, []);
    console.log(
      `Age registration and consent acceptance passed, including ${layouts} responsive checks.`,
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
