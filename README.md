# Active Dhaka

Active Dhaka is a fictional, browser-only faculty demo for discovering age-suitable activities in Dhaka. It uses React, Vite, TypeScript, Tailwind CSS and React Router.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The shared public password for the fictional accounts is `ActiveDemo2026`. Open **Use a demo account** on the sign-in page to pick an example, or create a fictional account using an address such as `name@example.invalid`. Use X placeholders in phone numbers. **Reset Demo Data** in the workspace sidebar restores the starting examples. See [DEMO_GUIDE.md](DEMO_GUIDE.md) for the presentation and [WBS_COMPLIANCE.md](WBS_COMPLIANCE.md) for acceptance evidence.

## Registration and demo sign-in

Open **Sign Up** from the homepage or sign-in page. Enter a fictional date of birth. The form immediately shows the account options for that age using the Dhaka calendar. Enter the public demo password in both password fields. For a presentation, **Try a fictional example** can fill the form.

- **Under 13:** Create or sign in to an adult guardian account, then add a linked child profile from the guardian dashboard. A child profile has no login.
- **13–17:** Enter an existing fictional guardian’s email from this browser. Use `samira.guardian@example.invalid` for the seeded demo. The request appears in that guardian’s **Teen consent requests** section. Approval enables sign-in. Rejection keeps the account inactive and exposes a retry link after a valid sign-in attempt.
- **18 and over:** Choose Participant, Organizer or Guardian. Login opens the account’s dashboard or the participant feed automatically. The example picker includes the existing administrator and teen accounts.

Teen consent is a proposed enhancement beyond the finalized WBS. Previously stored accounts and example accounts retain their existing access. Requests and decisions use the same browser storage and send no email.

## Demo catalog

The catalog has 45 fictional listings across 17 Dhaka areas, including 30 additions with local illustrated covers. The new schedules are based on the current date in Dhaka, including Friday and Saturday events. Try **Children's Storytelling Session** for a child profile, **Teen Photography Workshop** for a teen, **Software Engineering Internship** for a stipend, or **Digital Literacy for Senior Citizens** for an older participant.

Returning browsers get the new listings and organizers with their existing records. **Reset Demo Data** restores the seeded records and refreshes the relative schedules.

## Map

The Explore map (WBS 8.1) uses [Leaflet](https://leafletjs.com/) 1.9 and [React Leaflet](https://react-leaflet.js.org/) 5 with OpenStreetMap tiles. It needs no API key, environment variable or backend. The browser loads tiles from `tile.openstreetmap.org`, so the map needs a network connection. List view works offline. Leaflet loads in a separate chunk when Map view or the organizer location picker opens. The browser acceptance script serves tiles from a local fixture, so it doesn’t use the public tile server.

## Code layout

| Path | Purpose |
| --- | --- |
| `src/pages` | Home, discovery, listing details, collections, profiles, organizer and admin dashboards, and demo login/registration. |
| `src/components` | Shared design components, shell, activity cards, the Leaflet map and browser demo state. |
| `src/lib` | Account, listing, discovery and map placement rules, collection persistence, and cover storage. |
| `src/data/demo.ts` | Fictional starting listings, organizers and sample interactions. |
| `tests` | Node assertions and two browser acceptance scripts. |
| `public/images` | Local cover images and category defaults. |

## Browser acceptance checks

With the production preview running, use an installed `playwright-core` and Chromium. Override the module and browser paths as needed.

```sh
BASE_URL=http://127.0.0.1:4173 \
PLAYWRIGHT_MODULE=/path/to/playwright-core \
BROWSER_BIN=/path/to/chromium \
node tests/browser-check.cjs
```

Use the same browser settings with `node tests/registration-check.cjs` for the age and consent scenarios. Set `SCREENSHOT_DIR=docs/registration` to refresh the four screenshots.

## Deploy to Vercel

1. Import the GitHub repository in Vercel and select the Vite framework preset.
2. Use the repository root, build command `npm run build`, and output directory `dist`. These are set in `vercel.json`. Leave environment variables empty.
3. Deploy and refresh direct routes such as `/explore`, `/activities/weekend-basketball`, and `/admin`. The SPA rewrite loads React Router for those routes.

Accounts, activity records and sessions live in localStorage. Uploaded covers live in IndexedDB. Both are limited to the local browser and site origin. They do not sync between users or devices. See [PROTOTYPE_LIMITATIONS.md](PROTOTYPE_LIMITATIONS.md) for details.
