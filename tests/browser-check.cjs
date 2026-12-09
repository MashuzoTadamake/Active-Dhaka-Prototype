const assert = require("node:assert/strict");
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE || "playwright-core",
);
const origin = process.env.BASE_URL || "http://127.0.0.1:4173";
const password = "ActiveDemo2026";
const addresses = {
  admin: "admin@example.invalid",
  organizer: "workshop@example.invalid",
  other: "organizer-o5@example.invalid",
  guardian: "family@example.invalid",
  teen: "nabil.teen@example.invalid",
  adult: "ariyan.adult@example.invalid",
};
const title = "Fictional Riverside Printmaking Workshop";
const noSeats = "Fictional Full Printmaking Workshop";
const expired = "Fictional Past Deadline Printmaking Workshop";
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==",
  "base64",
);
// Browser-generated PNG supplies a decodable test file across Chromium versions.
const browserDate = new Date("2026-12-09T10:00:00+06:00");
const dob = (age) => `${browserDate.getFullYear() - age}-02-01`;

(async () => {
  const { activities, organizers, interestRecords } =
    await import("../src/data/demo.ts");
  const { seedAccounts } = await import("../src/lib/accounts.ts");
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_BIN,
    headless: true,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    await page.clock.setFixedTime(browserDate);
    page.setDefaultTimeout(6000);
    // Serve OSM tiles from a fixture so runs are deterministic and don't load the public tile server.
    const tiles = "https://tile.openstreetmap.org/**";
    const serveTiles = (route) =>
      route.fulfill({ body: png, contentType: "image/png" });
    await page.route(tiles, serveTiles);
    const exceptions = [];
    page.on("pageerror", (error) => exceptions.push(error.message));
    const visit = async (path) => {
      assert.ok((await page.goto(origin + path)).ok(), path);
      await page.locator("main :is(h1,h2)").first().waitFor();
    };
    const text = (value, scope = page.locator("main")) =>
      scope
        .getByText(value, { exact: typeof value === "string" })
        .first()
        .waitFor();
    const visible = (locator) => locator.first().waitFor({ state: "visible" });
    const absent = (locator) => locator.first().waitFor({ state: "hidden" });
    const confirm = async (locator) => {
      page.once("dialog", (dialog) => dialog.accept());
      await locator.click();
    };
    const logout = async () => {
      await visit("/login");
      const button = page.getByRole("button", { name: "Log out", exact: true });
      if (await button.isVisible()) await button.click();
    };
    const login = async (email, valid = true, secret = password) => {
      await logout();
      await page.getByLabel("Email address", { exact: true }).fill(email);
      await page.getByLabel("Password", { exact: true }).fill(secret);
      await page.getByRole("button", { name: "Sign In", exact: true }).click();
      if (valid) {
        const path =
          email === addresses.admin
            ? "/admin"
            : email === addresses.guardian
              ? "/profile"
              : [addresses.organizer, addresses.other].includes(email)
                ? "/organizer"
                : "/";
        await page.waitForURL(origin + path);
      } else
        await text(
          /Unable to log in with those demo credentials|This demo account is suspended/,
        );
    };
    const registration = async ({
      name,
      email,
      role = "participant",
      age,
      secret = password,
      expected,
    }) => {
      await visit("/register");
      await page.getByLabel("Date of birth", { exact: true }).fill(dob(age));
      await text(
        new RegExp(
          `Age ${age} · ${age < 13 ? "Child" : age < 18 ? "Teen" : "Adult"}`,
        ),
      );
      const create = page.getByRole("button", { name: "Create Account" });
      if (age < 13) {
        await text(expected);
        assert.equal(await create.isDisabled(), true);
        return;
      }
      const type = page.getByLabel("Account type");
      if (age < 18 && role !== "participant") {
        assert.deepEqual(await type.locator("option").allTextContents(), [
          "Teen Participant",
        ]);
        return;
      }
      await type.selectOption(role);
      await page.getByLabel("Full name").fill(name);
      if (age < 18)
        await page
          .getByLabel("Guardian email")
          .fill("samira.guardian@example.invalid");
      if (role === "organizer") {
        await page
          .getByLabel("Organization name")
          .fill("Riverside Demo Studio");
        await page.getByLabel("Organization type").selectOption("academy");
        await page.getByLabel("Area served").fill("Aftabnagar");
      }
      const phone = page.getByLabel(/Fictional (contact )?phone/);
      if (await phone.count()) await phone.fill("01XXX-000-401");
      await page.getByLabel("Email address", { exact: true }).fill(email);
      await page.getByLabel("Password", { exact: true }).fill(secret);
      await page.getByLabel("Confirm password", { exact: true }).fill(secret);
      await create.click();
      if (secret.length < 8)
        assert.equal(
          await page
            .getByLabel("Password", { exact: true })
            .evaluate((input) => input.validity.tooShort),
          true,
        );
      else
        await text(
          expected ||
            (age < 18 ? "Pending Guardian Approval" : "Account created"),
        );
    };
    const markers = page.locator(".activity-map .leaflet-marker-icon");
    // Every result is on the map: grouped markers carry their activity count.
    // The map is really drawn: sized container, loaded tiles, markers, and app styles over Leaflet's.
    const mapRendered = async () => {
      try {
        await page.waitForFunction(
          () => document.querySelector(".leaflet-tile-loaded"),
          undefined,
          { timeout: 10000 },
        );
      } catch (error) {
        const state = await page.evaluate(() => ({
          url: location.href,
          map: document
            .querySelector(".activity-map")
            ?.textContent?.slice(0, 250),
          tiles: document.querySelectorAll(".leaflet-tile").length,
          errors: document.querySelector(".map-tile-error")?.textContent,
          notices: [...document.querySelectorAll("[role=status]")]
            .map((el) => el.textContent)
            .filter(Boolean),
        }));
        throw new Error(
          `Map never loaded fixture tiles: ${JSON.stringify(state)} · ${exceptions.join(", ")}`,
          { cause: error },
        );
      }
      const map = await page.evaluate(() => {
        const container = document.querySelector(".leaflet-container");
        return {
          height: container.getBoundingClientRect().height,
          tiles: document.querySelectorAll(".leaflet-tile-loaded").length,
          markers: document.querySelectorAll(".leaflet-marker-icon").length,
          font: getComputedStyle(container).fontFamily,
        };
      });
      assert.ok(map.height > 350, `Map height ${map.height}`);
      assert.ok(map.tiles > 0, "No map tiles loaded");
      assert.ok(map.markers > 0, "No map markers");
      assert.match(map.font, /DM Sans/, "Leaflet CSS overrides app styles");
    };
    const mapMatchesList = () =>
      page.waitForFunction(() => {
        const count = document.querySelector(
          ".discovery-results [role=status] strong",
        )?.textContent;
        const icons = [
          ...document.querySelectorAll(".activity-map .leaflet-marker-icon"),
        ];
        return (
          icons.length > 0 &&
          Number(count) ===
            icons.reduce((n, icon) => n + (Number(icon.textContent) || 1), 0)
        );
      });
    const panel = (name) =>
      page
        .locator(".workflow-panel")
        .filter({ has: page.getByRole("heading", { name, exact: true }) })
        .last();
    const submit = page.getByRole("button", {
      name: "Submit for review",
      exact: true,
    });
    const details = (href) => visit(href);
    const pendingCard = (name) => panel(name);
    const approve = async (name) => {
      const card = pendingCard(name);
      await card.getByText("Review listing details").click();
      await card.getByRole("button", { name: "Approve and publish" }).click();
      await text(`${name} was published.`);
    };
    const createListing = async (
      name,
      seats,
      cost,
      withImage = false,
      deadline = "2027-01-01T09:00",
    ) => {
      await page
        .getByRole("button", { name: "Create activity", exact: true })
        .click();
      const form = page.locator("form").filter({
        has: page.getByRole("heading", {
          name: "Create activity",
          exact: true,
        }),
      });
      await form.getByLabel("Title").fill(name);
      await form.getByLabel("Activity type").selectOption("arts");
      await form
        .getByLabel("Description")
        .fill("Explore linocut patterns with a fictional studio.");
      await form.getByLabel("Dhaka area").fill("Aftabnagar");
      await form.getByLabel("Venue").fill("Fictional Riverside Studio");
      await form.getByLabel("Starts at").fill("2027-02-03T10:00");
      await form.getByLabel("Ends at").fill("2027-02-03T11:30");
      await form.getByLabel("Registration deadline").fill(deadline);
      await form.getByLabel("Minimum age").fill("8");
      await form.getByLabel("Maximum age").fill("30");
      await form.getByLabel("Available seats (optional)").fill(String(seats));
      await form.getByLabel("Cost type").selectOption(cost);
      if (cost === "Paid") await form.getByLabel("Amount (BDT)").fill("150");
      if (withImage) {
        assert.equal(
          await form
            .getByRole("img", { name: "Cover preview" })
            .getAttribute("src"),
          "/images/workshop.jpg",
        );
        const file = form.locator('input[type="file"]');
        await file.setInputFiles({
          name: "bad.gif",
          mimeType: "image/gif",
          buffer: png,
        });
        await text("Choose a JPEG or PNG image.", form);
        await file.setInputFiles({
          name: "big.png",
          mimeType: "image/png",
          buffer: Buffer.alloc(2 * 1024 * 1024 + 1),
        });
        await text("Choose a nonempty image up to 2 MB.", form);
        const data = await page.evaluate(
          () =>
            document
              .createElement("canvas")
              .toDataURL("image/png")
              .split(",")[1],
        );
        await file.setInputFiles({
          name: "cover.png",
          mimeType: "image/png",
          buffer: Buffer.from(data, "base64"),
        });
        const preview = form.getByRole("img", { name: "Cover preview" });
        await preview.waitFor();
        assert.match(await preview.getAttribute("src"), /^blob:/);
        await form.getByLabel("Maximum age").fill("7");
        await submit.click();
        await text(/maximum at least as high/, form);
        await form.getByLabel("Maximum age").fill("30");
        await form.getByLabel("Registration deadline").fill("2026-12-01T09:00");
        await submit.click();
        await text("Registration deadline cannot be before today.", form);
        await form.getByLabel("Registration deadline").fill(deadline);
        // WBS 8.1: click the map to place the venue, drag to adjust, reject invalid input.
        const picker = form.locator(".location-picker-map");
        await picker.click({ position: { x: 160, y: 120 } });
        await text(/Selected location: 23\.\d+, 90\.\d+/, form);
        const picked = await form.getByLabel("Latitude").inputValue();
        const pin = picker.locator(".leaflet-marker-icon");
        await pin.scrollIntoViewIfNeeded();
        const box = await pin.boundingBox();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + 60, box.y + 70, { steps: 8 });
        await page.mouse.up();
        await page.waitForFunction(
          (value) =>
            document.querySelector('input[name="latitude"]').value !== value,
          picked,
        );
        await form.getByLabel("Latitude").fill("40.7");
        await submit.click();
        await text(/Choose the venue on the map/, form);
        await picker.click({ position: { x: 200, y: 140 } });
      }
      await submit.click();
      await text(`${name} is pending review.`);
      const card = panel(name);
      await text("Pending", card);
      return await card
        .getByRole("link", { name, exact: true })
        .getAttribute("href");
    };

    await visit("/");
    await text("Enter your guest age above to see activities that fit.");
    await page.getByLabel("Guest age").fill("10");
    await visible(page.locator(".featured-section .activity-card"));
    await page.reload();
    assert.equal(await page.getByLabel("Guest age").inputValue(), "");
    // WBS 8.1: the map is public. A guest with no login and no age sees every listing on it.
    await visit("/explore");
    await text(/Showing activities for every age/);
    await page.getByRole("button", { name: "Map view" }).click();
    await page.waitForURL(/view=map/);
    await page.evaluate(
      (legacy) =>
        localStorage.setItem(
          "active-dhaka:accounts:v1",
          JSON.stringify({ accounts: legacy, audit: [] }),
        ),
      seedAccounts.filter((person) => !person.id.startsWith("seed-")),
    );
    await mapRendered();
    await mapMatchesList();
    await visit(
      "/explore?view=map&q=Software%20Engineering%20Internship&fee=stipend&maxFee=0",
    );
    await mapMatchesList();
    await page
      .getByTitle("Software Engineering Internship", { exact: true })
      .click();
    const internship = page.locator(".leaflet-popup");
    await text(/Stipend · ৳10,000/, internship);
    await internship.getByRole("link", { name: "View details" }).click();
    await page.waitForURL(origin + "/activities/software-internship-gulshan");
    await text(/Stipend · ৳10,000/);
    await visit("/admin");
    await text(/Log in as the demo administrator/);
    await registration({
      name: "Fictional Child",
      email: "minor@example.invalid",
      age: 10,
      expected: /Children under 13 need a parent or guardian/,
    });
    await registration({
      name: "Fictional Teen",
      email: "teen02@example.invalid",
      age: 16,
    });
    await registration({
      name: "Fictional Adult",
      email: "someone@sample.com",
      age: 21,
      expected: /Enter a fictional email/,
    });
    await registration({
      name: "Fictional Adult",
      email: "short@example.invalid",
      age: 21,
      secret: "short",
    });
    await registration({
      name: "Duplicate Adult",
      email: addresses.adult,
      age: 21,
      expected: /already uses that email/,
    });
    await registration({
      name: "New Family",
      email: addresses.guardian,
      age: 33,
      role: "guardian",
    });
    await registration({
      name: "Fictional Teen",
      email: "youngorg@example.invalid",
      age: 17,
      role: "organizer",
      expected: /must be 18 or older/,
    });
    await registration({
      name: "Rafi Demo Organizer",
      email: addresses.organizer,
      age: 24,
      role: "organizer",
    });
    await login(addresses.organizer, false, "incorrect-demo-password");
    await login(addresses.organizer);
    await page.reload();
    await visible(page.getByRole("link", { name: "Demo session" }));
    await visit("/login");
    await page
      .getByRole("button", { name: "Simulate session expiration" })
      .click();
    await text(/seven-day inactivity period was simulated/);
    await login(addresses.organizer);
    await visit("/organizer");
    await page.getByText("Edit organizer profile", { exact: true }).click();
    await page.getByLabel("Organization name").fill("Riverside Demo Arts");
    await page.getByRole("button", { name: "Save organizer profile" }).click();
    await text("Organizer profile updated.");
    await absent(
      page.getByRole("link", {
        name: "Neighbourhood picnic & games",
        exact: true,
      }),
    );
    const listing = await createListing(title, 9, "Paid", true);
    const full = await createListing(noSeats, 0, "Free", false, "");
    const late = await createListing(
      expired,
      3,
      "Stipend",
      false,
      "2026-12-09T08:00",
    );
    await details(listing);
    await visible(page.getByRole("heading", { name: title, exact: true }));
    await page.waitForFunction(() =>
      Array.from(document.images).some(
        (img) => img.src.startsWith("blob:") && img.naturalWidth > 0,
      ),
    );
    await logout();
    await details(listing);
    await text("This activity isn’t available.");
    await login(addresses.other);
    await details(listing);
    await text("This activity isn’t available.");
    await visit("/organizer");
    await absent(page.getByRole("link", { name: title, exact: true }));
    await login(addresses.admin);
    await details(listing);
    await visible(page.getByRole("heading", { name: title, exact: true }));
    await visit("/admin");
    await text(
      /Riverside Demo Arts · Arts and Music · Submitted/,
      panel(title),
    );
    await approve(noSeats);
    await approve(expired);
    const review = pendingCard(title);
    await review.getByText("Review listing details").click();
    await review.getByRole("button", { name: "Reject listing" }).click();
    await text("Enter a reason the organizer can act on.", review);
    await review
      .getByLabel("Rejection reason")
      .fill("Clarify the fictional venue.");
    await review.getByRole("button", { name: "Reject listing" }).click();
    await text(`${title} was rejected.`);
    await login(addresses.organizer);
    await visit("/organizer");
    await page.getByLabel("Filter by status").selectOption("rejected");
    await text(/Clarify the fictional venue\./, panel(title));
    await absent(page.getByRole("link", { name: noSeats, exact: true }));
    await panel(title).getByRole("button", { name: "Edit listing" }).click();
    await page.getByRole("button", { name: "Use default cover" }).click();
    const replacement = await page.evaluate(
      () =>
        document.createElement("canvas").toDataURL("image/jpeg").split(",")[1],
    );
    await page.locator('input[type="file"]').setInputFiles({
      name: "replacement.jpg",
      mimeType: "image/jpeg",
      buffer: Buffer.from(replacement, "base64"),
    });
    await page.getByLabel("Latitude").fill("23.7701");
    await page.getByLabel("Longitude").fill("90.448");
    await text("Selected location: 23.7701, 90.448");
    await page.getByRole("button", { name: "Resubmit for review" }).click();
    await text(`${title} is pending review.`);
    await page.getByLabel("Filter by status").selectOption("published");
    await confirm(
      panel(noSeats).getByRole("button", { name: "Close listing" }),
    );
    await confirm(
      panel(expired).getByRole("button", { name: "Close listing" }),
    );
    await page.getByLabel("Filter by status").selectOption("closed");
    await text("Closed", panel(noSeats));
    await login(addresses.admin);
    await visit("/admin");
    await pendingCard(title).getByText("Review listing details").click();
    await text("23.7701, 90.448", pendingCard(title));
    await pendingCard(title)
      .getByRole("button", { name: "Approve and publish" })
      .click();
    await text(`${title} was published.`);
    await login(addresses.adult);
    await visit("/explore?q=LINOCUT");
    await visible(page.getByRole("link", { name: title, exact: true }));
    await visit("/explore?view=map&q=LINOCUT");
    await page.getByTitle(title, { exact: true }).click();
    const popup = page.locator(".leaflet-popup");
    for (const fact of [
      title,
      "Arts and Music",
      "Ages 8–30",
      "Fictional Riverside Studio, Aftabnagar",
      "Paid · ৳150",
    ])
      await text(fact, popup);
    await popup.getByRole("link", { name: "View details" }).click();
    await page.waitForURL(origin + listing);
    await visible(page.getByRole("heading", { name: title, exact: true }));
    await page.goBack();
    await page.waitForURL(/view=map/);
    await visible(page.getByTitle(title, { exact: true }));
    await details(full);
    await text("Closed");
    await details(late);
    await text("Closed");
    await visit("/explore?q=PrInTmAkInG");
    await visible(page.getByRole("link", { name: title, exact: true }));
    await page.getByLabel("Temporary age override").fill("7");
    await absent(page.getByRole("link", { name: title, exact: true }));
    await text(/browse by activity type/);
    await page.reload();
    assert.equal(
      await page.getByLabel("Temporary age override").inputValue(),
      "",
    );
    await page
      .getByRole("button", { name: "Arts and Music", exact: true })
      .click();
    await page.getByLabel("Dhaka area").selectOption("Aftabnagar");
    await page.getByLabel("Activity price").selectOption("paid");
    await page.getByLabel("Day of the week").selectOption("Wednesday");
    for (const sort of ["newest", "deadline", "seats"]) {
      await page.getByLabel("Sort by").selectOption(sort);
      await visible(page.getByRole("link", { name: title, exact: true }));
      await text(/1 sample activity in Aftabnagar/);
    }
    await page.getByLabel("Activity price").selectOption("stipend");
    await absent(page.getByRole("link", { name: title, exact: true }));
    await page
      .getByRole("button", { name: "Clear filters", exact: true })
      .click();
    await page.waitForURL(origin + "/explore");
    // WBS 8.1: List/Map toggle, filter and age sync, overlap, persistence and fallbacks.
    await page.getByRole("button", { name: "Map view" }).click();
    await page.waitForURL(origin + "/explore?view=map");
    await mapRendered();
    await mapMatchesList();
    // Split view: hovering a card highlights its pin; clicking a pin highlights its card.
    await page.getByRole("button", { name: "Split view" }).click();
    await page.waitForURL(/view=split/);
    await mapRendered();
    await page.locator(".map-card-slot").first().hover();
    await visible(page.locator(".map-marker.is-active"));
    await page.mouse.move(0, 0);
    await absent(page.locator(".map-marker.is-active"));
    const areaPill = (name) =>
      page
        .getByRole("group", { name: "Zoom map to an area" })
        .getByRole("button", { name, exact: true });
    // At a city-wide zoom, nearby pins can overlap. Zoom into the area before choosing one.
    await page.emulateMedia({ reducedMotion: "reduce" }); // Fly-to needs a running clock.
    await areaPill("Aftabnagar").click();
    await page.getByTitle(title, { exact: true }).click();
    await visible(
      page.locator(
        `.map-card-slot.is-map-active[data-activity-id="${listing.split("/").pop()}"]`,
      ),
    );
    await areaPill("Uttara").click();
    assert.equal(await areaPill("Uttara").getAttribute("aria-pressed"), "true");
    await page.getByRole("button", { name: "Reset Dhaka view" }).click();
    assert.equal(
      await areaPill("All Dhaka").getAttribute("aria-pressed"),
      "true",
    );
    await page.getByRole("button", { name: "Map view" }).click();
    await page.waitForURL(/view=map/);
    await mapMatchesList();
    await visible(page.getByRole("link", { name: "OpenStreetMap" }));
    await visible(page.getByRole("list", { name: "Map legend" }));
    await page
      .getByRole("button", { name: "Sports and Fitness", exact: true })
      .click();
    await mapMatchesList();
    assert.ok(
      await markers.evaluateAll((icons) =>
        icons.every((icon) => icon.querySelector(".pin-sports")),
      ),
    );
    await page.getByLabel("Dhaka area").selectOption("Mirpur");
    await mapMatchesList();
    await page.getByLabel("Activity price").selectOption("free");
    await page.getByLabel("Day of the week").selectOption("Monday");
    await text("No activities found just yet.");
    assert.equal(await markers.count(), 0);
    await page
      .getByRole("button", { name: "Clear all filters", exact: true })
      .click();
    await page.waitForURL(origin + "/explore?view=map");
    await mapMatchesList();
    await page.getByLabel("Search activities").fill("PrInTmAkInG");
    await mapMatchesList();
    assert.equal(await markers.count(), 1); // closed and past-deadline copies stay off the map
    await visible(page.getByTitle(title, { exact: true }));
    await page.getByLabel("Temporary age override").fill("7");
    await text("No activities found just yet.");
    await page.getByLabel("Search activities").fill("");
    await page.getByLabel("Temporary age override").fill("14");
    await page.getByLabel("Search activities").fill("Curiosity Lab");
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".activity-map .leaflet-marker-icon")
          .length === 1,
    );
    await mapMatchesList();
    await page.getByTitle("2 activities at this location").click();
    await text("2 activities share this location.", popup);
    await text("Junior robotics discovery", popup);
    await text("Your first webpage", popup);
    await page.getByLabel("Search activities").fill("");
    await page.waitForURL(origin + "/explore?view=map");
    await page.reload();
    await page.waitForURL(origin + "/explore?view=map");
    await mapMatchesList();
    const listingsKey = "active-dhaka:listings:v1";
    const stored = await page.evaluate(
      (key) => localStorage.getItem(key),
      listingsKey,
    );
    const basketball = activities.find((a) => a.id === "weekend-basketball");
    await page.evaluate(
      ([key, legacy]) =>
        localStorage.setItem(
          key,
          JSON.stringify([...JSON.parse(localStorage.getItem(key)), legacy]),
        ),
      [
        listingsKey,
        { ...basketball, latitude: undefined, longitude: undefined },
      ],
    );
    await page.reload();
    await mapMatchesList();
    await visible(page.getByTitle(basketball.title, { exact: true }));
    await page.evaluate(
      ([key, value]) => localStorage.setItem(key, value),
      [listingsKey, stored],
    );
    await page.unroute(tiles);
    await page.route(tiles, (route) => route.abort());
    await page.reload();
    await text(/Map tiles could not load/);
    await mapMatchesList();
    await page.getByRole("button", { name: "List view" }).click();
    await visible(page.getByRole("link", { name: title, exact: true }));
    await page.unroute(tiles);
    await page.route(tiles, serveTiles);
    await details(listing);
    await text("90 minutes");
    await text("Riverside Demo Arts");
    await text(/01XXX-000-401/);
    await text(/9 seats available/);
    await page
      .getByRole("button", { name: `Save ${title}`, exact: true })
      .click();
    await page
      .getByRole("button", { name: `Mark interested in ${title}` })
      .click();
    await page.reload();
    await text("1", page.locator(".detail-facts"));
    await visible(
      page.getByRole("button", { name: `Remove interest in ${title}` }),
    );
    await login(addresses.teen);
    await details(listing);
    await page
      .getByRole("button", { name: `Mark interested in ${title}` })
      .click();
    await text("2", page.locator(".detail-facts"));
    await login(addresses.guardian);
    await visit("/profile");
    const addChild = async (name, age) => {
      await page.getByRole("button", { name: "Add child profile" }).click();
      await page.getByLabel("Fictional first name").fill(name);
      await page.getByLabel("Date of birth", { exact: true }).fill(dob(age));
      await page.getByRole("button", { name: "Save child profile" }).click();
      if (age >= 13) {
        await text(/child under 13/);
        await page.getByRole("button", { name: "Cancel", exact: true }).click();
      } else await text("Child profile saved and selected.");
    };
    await addChild("TooOld", 13);
    await addChild("Fable", 9);
    await page.getByRole("button", { name: "Edit Fable" }).click();
    await page.getByLabel("Fictional first name").fill("Fia");
    await page.getByRole("button", { name: "Save child profile" }).click();
    await addChild("Kite", 6);
    await page.getByRole("link", { name: "Active Dhaka home" }).first().click();
    await absent(page.getByRole("link", { name: title, exact: true }));
    await page
      .getByLabel("Exploring for")
      .selectOption({ label: "Fia · age 9" });
    // Featured cards show the three nearest deadlines, which can change as the seed catalog grows.
    await text(/Age 9 matches, ordered by the nearest registration deadline/);
    await visible(page.locator(".featured-section .activity-card"));
    await visit("/explore?view=map");
    await mapMatchesList();
    await visible(page.getByTitle(title, { exact: true }));
    await page
      .getByLabel("Exploring for")
      .selectOption({ label: "Kite · age 6" });
    await absent(page.getByTitle(title, { exact: true }));
    await mapMatchesList();
    await page
      .getByLabel("Exploring for")
      .selectOption({ label: "Fia · age 9" });
    await visible(page.getByTitle(title, { exact: true }));
    await details(listing);
    await page
      .getByRole("button", { name: `Save ${title}`, exact: true })
      .click();
    await page
      .getByRole("button", { name: `Mark interested in ${title}` })
      .click();
    await text("3", page.locator(".detail-facts"));
    await visit("/profile");
    await visible(page.getByRole("heading", { name: "Saved for Fia" }));
    await visible(page.getByRole("link", { name: title, exact: true }));
    await page
      .getByLabel("Exploring for")
      .selectOption({ label: "Kite · age 6" });
    await absent(page.getByRole("link", { name: title, exact: true }));
    await login(addresses.organizer);
    await visit("/organizer");
    const owner = panel(title);
    await owner.getByText("Interest leads (3)").click();
    const leads = owner.locator("details .workflow-panel");
    await text("Child first name", leads.filter({ hasText: "Guardian email" }));
    await text(
      addresses.guardian,
      leads.filter({ hasText: "Child first name" }),
    );
    await text(addresses.adult, leads.filter({ hasText: "Ages 18+" }));
    await absent(owner.getByText(addresses.teen, { exact: true }));
    await leads
      .filter({ hasText: "Guardian email" })
      .getByRole("button", { name: "Mark Contacted" })
      .click();
    await text("Contacted", owner);
    await page.reload();
    await panel(title).getByText("Interest leads (3)").click();
    await text("Contacted", panel(title));
    await login(addresses.teen);
    await details(listing);
    await page
      .getByRole("button", { name: `Remove interest in ${title}` })
      .click();
    await text("2", page.locator(".detail-facts"));
    await login(addresses.adult);
    await visit("/profile");
    await absent(page.getByText("Fia", { exact: true }));
    await login(addresses.admin);
    await visit("/admin");
    for (const heading of [
      "Platform statistics",
      "Listings by area",
      "Listings by activity type",
      "Users and most popular activity type by age bracket",
    ])
      await visible(page.getByRole("heading", { name: heading, exact: true }));
    for (const [label, count] of [
      ["Total users", 8],
      ["Organizers", organizers.length + 1],
      ["Total listings", activities.length + 3],
      ["Interests recorded", interestRecords.length + 2],
    ]) {
      const statistic = page
        .locator(".workspace-stats > div")
        .filter({ has: page.getByText(label, { exact: true }) });
      assert.equal(
        (await statistic.locator("strong").textContent())?.trim(),
        String(count),
        label,
      );
    }
    for (const [label, value, count] of [
      [
        "Listings by area",
        "Aftabnagar",
        activities.filter((item) => item.neighborhood === "Aftabnagar").length +
          3,
      ],
      [
        "Listings by activity type",
        "Arts and Music",
        activities.filter((item) => item.categoryId === "arts").length + 3,
      ],
    ]) {
      const row = panel(label)
        .locator("dl > div")
        .filter({ has: page.getByText(value, { exact: true }) });
      await text(String(count), row);
    }
    const popularity = page.locator(".workflow-panel").filter({
      has: page.getByRole("heading", {
        name: "Users and most popular activity type by age bracket",
        exact: true,
      }),
    });
    await text(
      "Arts and Music",
      popularity
        .locator("dl > div")
        .filter({ has: page.getByText("Teen", { exact: true }) }),
    );
    await page.getByLabel("Account group").selectOption("organizer");
    await page
      .getByLabel("Search accounts")
      .fill(addresses.organizer.toUpperCase());
    await page
      .getByText("Rafi Demo Organizer · Active", { exact: true })
      .click();
    await confirm(page.getByRole("button", { name: "Suspend account" }));
    await text(/Demo Administrator suspended Rafi Demo Organizer/);
    await login(addresses.organizer, false);
    await details(listing);
    await text("This activity isn’t available.");
    await login(addresses.admin);
    await visit("/admin");
    await page.getByLabel("Search accounts").fill("Rafi Demo");
    await page
      .getByText("Rafi Demo Organizer · Suspended", { exact: true })
      .click();
    await confirm(page.getByRole("button", { name: "Reactivate account" }));
    await text(/Demo Administrator reactivated Rafi Demo Organizer/);
    await login(addresses.organizer);
    await details(listing);
    await visible(page.getByRole("heading", { name: title, exact: true }));

    let layouts = 0;
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [actor, path] of [
        ["adult", "/"],
        ["adult", "/explore"],
        ["adult", "/explore?view=map"],
        ["adult", "/explore?view=split"],
        ["adult", listing],
        ["adult", "/my-activities"],
        ["guardian", "/profile"],
        ["organizer", "/organizer"],
        ["admin", "/admin"],
        ["admin", "/login"],
        ["admin", "/register"],
      ]) {
        if (
          actor !==
          (await page.evaluate(() =>
            sessionStorage.getItem("last-layout-actor"),
          ))
        ) {
          await login(addresses[actor]);
          await page.evaluate(
            (value) => sessionStorage.setItem("last-layout-actor", value),
            actor,
          );
        }
        await visit(path);
        if (path.includes("view=")) {
          await mapMatchesList();
          await mapRendered();
        }
        if (width === 390 && path === "/") {
          await page.getByRole("button", { name: "Open menu" }).click();
          await visible(
            page.getByRole("navigation", { name: "Mobile navigation" }),
          );
          await page.keyboard.press("Escape");
          await absent(
            page.getByRole("navigation", { name: "Mobile navigation" }),
          );
        }
        await page.evaluate(async () => {
          for (const img of document.images) img.loading = "eager";
          await Promise.allSettled(
            [...document.images].map((img) => img.decode()),
          );
          await document.fonts.ready;
        });
        const measurements = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          broken: Array.from(document.images).filter(
            (img) => img.complete && !img.naturalWidth,
          ).length,
          unlabelled: Array.from(
            document.querySelectorAll("input,select,textarea"),
          ).filter(
            (field) =>
              !field.labels?.length && !field.getAttribute("aria-label"),
          ).length,
        }));
        assert.ok(
          measurements.width <= width,
          `Overflow on ${path} at ${width}px: ${measurements.width}`,
        );
        assert.equal(measurements.broken, 0, path);
        assert.equal(measurements.unlabelled, 0, path);
        layouts++;
      }
    }
    await login(addresses.organizer);
    await visit("/organizer");
    await panel(title).getByText("Interest leads (2)").click();
    await text("Contacted", panel(title));
    await confirm(
      panel(title).getByRole("button", { name: "Deactivate listing" }),
    );
    await page.getByLabel("Filter by status").selectOption("deactivated");
    await text("Deactivated", panel(title));
    await login(addresses.adult);
    await details(listing);
    await text("This activity isn’t available.");
    await visit("/explore?view=map&q=PrInTmAkInG");
    await text("No activities found just yet.");
    assert.equal(await markers.count(), 0);
    await visit("/profile");
    await page.getByRole("button", { name: "Reset Demo Data" }).click();
    await page.getByRole("button", { name: "Restore demo examples" }).click();
    await page.reload();
    await visible(page.getByRole("link", { name: "Sign In", exact: true }));
    await details(listing);
    await text("This activity isn’t available.");
    await login(addresses.adult);
    await visit("/explore?view=map");
    await mapMatchesList();
    await absent(page.getByTitle(title, { exact: true }));
    assert.deepEqual(exceptions, []);
    console.log(
      `Browser acceptance passed for WBS 1.1–6.3 (17 features) and 8.1 interactive map, plus ${layouts} layout checks, reset, direct URLs and refresh.`,
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
