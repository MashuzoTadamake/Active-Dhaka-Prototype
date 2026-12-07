# Active Dhaka

A responsive, clickable faculty presentation prototype for discovering age-appropriate activities in Dhaka. **All listings, people, venues, organizer verification labels, and records are fictional demonstration content.**

## Run locally

Requires Node.js 22.18+ (tested with Node.js 24) and npm.

```sh
npm install
npm run dev
npm test
npm run build
npm run preview
```

Vite prints the development URL. The production build is written to `dist/`.

## Implemented discovery experience

- Preserved Prompt 1’s React/Vite/TypeScript architecture, Tailwind theme, shadcn-style owned controls, Lucide icons, local fonts, and responsive shared layouts.
- Home search, category shortcuts, featured samples, separate free and low-cost sections, a simple how-it-works guide, and activity discovery CTAs. Low-cost means paid activities from ৳1 to ৳300.
- Explore combines text/category/area/participant-age/free-paid-low-cost/budget/inclusive-date-range filters. Date and price sort options, result counts, clear filters, invalid-input feedback, and empty results work from URL query parameters.
- Details show age and guardian requirements, Dhaka date/time, optional registration deadlines and seats, fictional fees, organizer data, and an area-only external map link. Missing organizer, venue, date, deadline, seats, and image data have fallbacks.
- Shared Save and Interested actions work on cards and details. My Activities offers upcoming saved, all saved, and interested views, including persistent removals and empty lists.
- Matching explanations use explicit age, interest, budget, and area rules. No machine learning or numerical recommendation score is used.
- Registration preview explains what a real organizer would handle. It creates no booking, reserves no seat, sends no details, and takes no payment. Past, started, full, and deadline-closed samples explain why the preview is unavailable.
- All 15 listings remain fictional. Only 12 published activities appear in public discovery; all publication states remain visible in read-only admin/organizer previews.
- No backend, database, external authentication, payment system, or new dependency was added for discovery.

## Working user journey

1. Search from Home or select a category, free activity, or low-cost shortcut.
2. Combine filters in Explore, sort the results, and read the plain matching explanations.
3. Open an activity, review its requirements, deadline, availability, and organizer. The map links to the real area, never to the fictional venue.
4. Save or mark interest, then open My Activities. Remove a save or interest at any time; refresh to verify the collection persists.
5. Preview registration without making a real reservation. Guardian consent and actual registration remain outside this demo.

## Browser demo state

- `active-dhaka:demo-role:v1` stores the role preview preference.
- `active-dhaka:activities:v1` stores `{ savedIds, interestedIds }` for one shared browser collection across all role previews.
- A fresh browser starts with the original fictional example selections. An intentionally empty saved collection stays empty after refresh.
- Stored activity IDs are validated and deduplicated; unknown and unpublished IDs are discarded. Malformed or inaccessible storage displays an explanation. Actions remain usable in memory when writing fails.
- This state belongs to the browser, not an authenticated account. Other tabs are not synchronized live; reload to read another tab’s changes. Clearing site data resets the examples.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Home and discovery entry points |
| `/explore` | Published activities; query parameters `q`, `category`, `neighborhood`, `age`, `fee`, `maxFee`, `from`, `to`, `sort` |
| `/activities/:activityId` | Published sample activity details |
| `/my-activities` | Persistent saved/interested collection and upcoming view |
| `/profile` | Sample profile and guardian dashboard; guardian role changes the lead profile |
| `/organizer` | Sample organizer verification and submission states |
| `/admin` | All sample listings and organizer verification overview |

All routes are accessible to everyone in this academic demo. A role change is a UI preview, **not authentication, authorization, or privacy protection**. Nothing registers a participant, verifies an organizer, sends a message, or takes payment. The role preference and saved/interested activity IDs are written to localStorage. Matching uses filters and a clearly identified fictional profile; profile editing and guardian consent are deferred.

## Folder structure

```text
src/
  App.tsx                 Route definitions and providers
  main.tsx                React entry point and local font imports
  index.css               Tailwind theme tokens, shared styles, breakpoints
  components/
    ui/                   Reusable Button, Badge, Card, and Input primitives
    layout.tsx            Public header, role switcher, footer, route focus
    dashboard-layout.tsx  Shared workspace navigation and layout
    demo-context.tsx      Role and activity collection state/persistence
    activity-card.tsx     Reusable listing card with actions and explanations
    activity-actions.tsx  Shared Save / Interested controls
    activity-deadline.tsx Deadline and closed-state presentation
    activity-image.tsx    Image with unavailable-image fallback
    discovery-reasons.tsx Plain rule-match explanations
    page-parts.tsx        Page headings, notices, empty/next-phase states
  pages/                  Home, Explore, Details, four workspaces, not-found
  data/demo.ts            Fictional categories, listings, profiles, records
  types/index.ts          Eight domain interfaces and shared union types
  lib/
    activities.ts         Filters, sorts, matching rules, eligibility, dates
    activity-state.ts     Validated collection persistence and ID toggling
    demo-role.ts          Validated role persistence with failure handling
    utils.ts              shadcn class-name merging helper
public/
  images/                 Locally served illustrative stock photography
  favicon.svg             Brand mark
tests/foundation.test.ts   Fixture, filter/rule/date/storage assertions
tests/browser-check.cjs    Optional real Chromium workflow and layout checks
components.json           shadcn aliases and component configuration
vercel.json               Static SPA route rewrites
PRODUCT.md                Confirmed product scope and constraints
DESIGN.md                 Implemented visual system and extension guidance
```

## Ready for Prompt 3

Discovery, Save/Interested state, deadlines, availability, and rule explanations are working. Extend the existing `Activity`, `UserProfile`, `GuardianProfile`, and submission models for editable preferences, explicit guardian consent, or organizer/admin demo workflows. Keep actual eligibility/consent decisions separate from discovery labels and keep one shared source of activity data.

The browser collection stores IDs rather than copying activity objects, so deadline/venue updates automatically appear everywhere. Available seats are static fictional values and do not decrement on Save, Interested, or preview registration. Per-person accounts, multi-tab conflict resolution, calendar reminders, real registration, guardian linking, submissions, and moderation actions are not implemented.

## Verification

`npm test` covers fixture integrity, publication filtering, compound discovery filters, inclusive age/date/budget boundaries, sorting without mutation, truthful matching explanations, registration status, and storage reload/corruption/failure behavior. `npm run build` type-checks and creates the production bundle.

The optional browser check requires a running development server, an already installed `playwright-core`, and Chromium:

```sh
PLAYWRIGHT_MODULE=/path/to/playwright-core BROWSER_BIN=/path/to/chromium node tests/browser-check.cjs
```

It checks 48 route/viewport combinations (320, 390, 768, 1440px), search and filters, URL refresh, registration preview, Save/Interested persistence and removals, empty collections, mobile navigation, and blocked storage/image fallbacks. Screenshots and its report are written to ignored `.impeccable/review/prompt2/`.

## Deployment

Import this repository into Vercel using the Vite preset, `npm run build`, and output directory `dist`. The committed `vercel.json` supports refreshes and direct links to client routes. No environment variables or external services are required. Hosting has not been deployed or tested on Vercel.

## Image credits

Illustrative photos downloaded from Unsplash and served locally. They do not depict these fictional events, organizers, or Dhaka venues:

- `community.jpg`: https://images.unsplash.com/photo-1529156069898-49953e39b3ac
- `basketball.jpg`: https://images.unsplash.com/photo-1546519638-68e109498ffc
- `workshop.jpg`: https://images.unsplash.com/photo-1452860606245-08befc0ff44b
- `nature.jpg`: https://images.unsplash.com/photo-1441974231531-c6227db76b6e

Fontsource packages provide locally served open-source fonts; their license files are included in the installed packages.
