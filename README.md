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

The shared public password for the fictional accounts is `ActiveDemo2026`. Pick an example on **Demo login** or create a fictional account using an address such as `name@example.invalid`. Use X placeholders in phone numbers. **Reset Demo Data** in the workspace sidebar restores the starting examples. See [DEMO_GUIDE.md](DEMO_GUIDE.md) for the presentation and [WBS_COMPLIANCE.md](WBS_COMPLIANCE.md) for acceptance evidence.

## Map

The Explore map (WBS 8.1) uses [Leaflet](https://leafletjs.com/) 1.9 and [React Leaflet](https://react-leaflet.js.org/) 5 with OpenStreetMap tiles. It needs no API key, environment variable or backend. The browser loads tiles from `tile.openstreetmap.org`, so the map needs a network connection. List view works offline. Leaflet loads in a separate chunk when Map view or the organizer location picker opens. The browser acceptance script serves tiles from a local fixture, so it doesn’t use the public tile server.

## Code layout

| Path | Purpose |
| --- | --- |
| `src/pages` | Home, discovery, listing details, collections, profiles, organizer and admin dashboards, and demo login/registration. |
| `src/components` | Shared design components, shell, activity cards, the Leaflet map and browser demo state. |
| `src/lib` | Account, listing, discovery and map placement rules, collection persistence, and cover storage. |
| `src/data/demo.ts` | Fictional starting listings, organizers and sample interactions. |
| `tests` | Node assertions and a browser acceptance script. |
| `public/images` | Local cover images and category defaults. |

## Browser acceptance checks

With the production preview running, use an installed `playwright-core` and Chromium. Override the module and browser paths as needed.

```sh
BASE_URL=http://127.0.0.1:4173 \
PLAYWRIGHT_MODULE=/path/to/playwright-core \
BROWSER_BIN=/path/to/chromium \
node tests/browser-check.cjs
```

## Deploy to Vercel

1. Import the GitHub repository in Vercel and select the Vite framework preset.
2. Use the repository root, build command `npm run build`, and output directory `dist`. These are set in `vercel.json`. Leave environment variables empty.
3. Deploy and refresh direct routes such as `/explore`, `/activities/weekend-basketball`, and `/admin`. The SPA rewrite loads React Router for those routes.

Accounts, activity records and sessions live in localStorage. Uploaded covers live in IndexedDB. Both are limited to the local browser and site origin. They do not sync between users or devices. See [PROTOTYPE_LIMITATIONS.md](PROTOTYPE_LIMITATIONS.md) for details.
