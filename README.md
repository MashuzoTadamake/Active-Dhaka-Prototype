# Active Dhaka

A responsive, clickable faculty presentation prototype for discovering age-appropriate activities in Dhaka. **All listings, people, venues, organizer verification labels, and records are fictional demonstration content.**

The [five-minute demo guide](DEMO_GUIDE.md) includes exact form values and the faculty presentation sequence. [Prototype limitations](PROTOTYPE_LIMITATIONS.md) explains browser storage and what a real service would need.

## Run locally

Requires Node.js 22.18+ (tested with Node.js 24) and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Vite prints the development URL. The production build is written to `dist/`.

## Implemented discovery experience

- Preserved Prompt 1’s React/Vite/TypeScript architecture, Tailwind theme, shadcn-style owned controls, Lucide icons, local fonts, and responsive shared layouts.
- Home search, category shortcuts, featured samples, separate free and low-cost sections, a simple how-it-works guide, and activity discovery CTAs. Low-cost means paid activities from ৳1 to ৳300.
- Explore combines text/category/area/free-paid-low-cost/budget/inclusive-date-range filters with the selected profile’s age. “Show all ages for comparison” reveals incompatible listings with explicit reasons; old `age` query values never override the active profile. Date and price sort options, result counts, clear filters, invalid-input feedback, and empty results work from URL query parameters.
- Details show age and guardian requirements, Dhaka date/time, optional registration deadlines and seats, fictional fees, organizer data, and an area-only external map link. Missing organizer, venue, date, deadline, seats, and image data have fallbacks.
- Shared Save and Interested actions work on cards and details. My Activities offers upcoming saved, all saved, and interested views, including persistent removals and empty lists.
- Matching explanations use explicit age, interest, budget, and area rules. No machine learning or numerical recommendation score is used.
- Registration preview explains what a real organizer would handle. It creates no booking, reserves no seat, sends no details, and takes no payment. Past, started, full, and deadline-closed samples explain why the preview is unavailable.
- The 15 original listings are fictional, with 12 initially published. Organizer submissions and admin decisions update the shared catalog. Public discovery shows published listings only.
- No backend, database, external authentication, payment system, dependency, route, or application module was added for the profile experience. Existing models, context, helpers, and components were extended.

## Working user journey

1. Choose Child (10), Teen (16), Adult (21), or Guardian from the persistent fictional-profile switcher. A guardian can select either linked minor.
2. Search from Home or select an age-suitable category, free activity, or low-cost shortcut.
3. Combine filters in Explore, sort the results, and read the plain matching explanations.
4. Open an activity, review its requirements, deadline, availability, and organizer. The map links to the real area, never to the fictional venue.
5. Save or mark age-eligible interest, then open My Activities. Remove a save or interest at any time; refresh to verify the collection persists.
6. Preview registration without making a real reservation. Guardian consent and actual registration remain outside this demo.

## Faculty demonstration profiles

| Identity | Demonstration |
| --- | --- |
| Child: Riya, 10 | Three published age-suitable samples; guardian accompaniment notices; incompatible-age explanations in comparison mode; first name/age plus guardian contact preview. |
| Teen: Nabil, 16 | Eight age-suitable samples; separate saves and interests; organizer preview shows first name and age only, even when adult sharing was enabled earlier. |
| Adult: Ariyan, 21 | Nine age-suitable samples with interest and area matching; separate collection; optional fictional name/email/phone sharing, off by default. |
| Guardian: Samira, 36 | Switch between Riya (10) and Nabil (16), explore for the active minor, inspect their basic profile, saves and interests, and compare the same proposed privacy rules. |

These counts describe age suitability, not live seat availability or registration approval. All relationships are fixed fictional fixtures. New interest and registration previews are unavailable for incompatible ages; saving remains available for comparison. Existing interest flags can always be removed. Guardian review does not record attendance approval or consent.

### Proposed organizer-facing information

- Under 13: child first name and age, guardian name, fictional guardian email and phone placeholder.
- Ages 13–17: first name and age only. No email, phone, guardian contact, or last name appears in the preview.
- Adults: no details by default. The voluntary checkbox includes the fictional name and any provided fictional email/phone. It never inserts contact details that are missing.

The preview is on `/profile`, updates immediately for the active person, and sends nothing. These are proposed prototype rules, not legal compliance or secure privacy controls. Addresses use the reserved `.invalid` domain; phone placeholders contain `XXX` and cannot be called. No real personal data is collected.

## Organizer-to-user demo

1. Open the organizer workspace and create an activity for Neighbourhood Circle. Enter fictional details and use Dhaka local time. Submit to put the activity in the Pending queue.
2. Open the admin workspace, expand the listing details, and approve to publish. To reject instead, enter a reason. The organizer sees that reason and can edit and resubmit. Editing a published listing also sends it back to review.
3. Find the published activity in Explore with an eligible profile and mark Interested. In the organizer workspace, expand the listing’s Interested users preview. The preview applies the existing age rules and the adult sharing preference.
4. Use Reset Demo Data in the workspace and confirm to restore the original examples. This clears custom listings and review decisions, profile selections, saved activities, and interests from this browser.

The shared catalog persists listing changes in `active-dhaka:listings:v1`. The demo starts with seeded Pending and Rejected submissions and calculates dashboard counts from the current catalog. Editing a listing retains its ID and associated interest records. The 80-layout browser test also exercises the submission, rejection, editing, approval, interest, and reset journey.

## Browser demo state

- `active-dhaka:demo-role:v1` stores the role preview preference.
- `active-dhaka:demo-profile:v1` stores the selected identity, active linked minor ID, and adult sharing choice.
- `active-dhaka:activities:v2:<profile-id>` stores `{ savedIds, interestedIds }` separately for Riya, Nabil, and Ariyan. A guardian and a linked minor intentionally use the same minor collection.
- Prompt 2’s `active-dhaka:activities:v1` shared record remains intact and is read only as legacy adult data when no v2 adult record exists. Saving an empty v2 adult list prevents old data from reappearing. Other profiles never inherit that shared record.
- A fresh browser starts with fictional example selections belonging to each profile. An intentionally empty saved collection stays empty after refresh.
- Stored activity IDs are validated and deduplicated; unknown IDs are discarded. A listing temporarily hidden during review keeps its saved and interested records. Malformed or inaccessible storage displays an explanation. Actions remain usable in memory when writing fails.
- This state belongs to the browser, not an authenticated account. Other tabs are not synchronized live; reload to read another tab’s changes. Clearing site data resets the examples.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Home and discovery entry points |
| `/explore` | Published activities; query parameters `q`, `category`, `neighborhood`, `ages=all`, `fee`, `maxFee`, `from`, `to`, `sort`; age follows the selected demo profile |
| `/activities/:activityId` | Published sample activity details |
| `/my-activities` | Persistent saved/interested collection and upcoming view |
| `/profile` | Four demo identities, proposed organizer-data preview, and guardian management of linked minors |
| `/organizer` | Create and edit listings, track review decisions, and preview interests |
| `/admin` | Review the Pending queue and see approved, rejected, and draft listings |

All routes are accessible to everyone in this academic demo. A role change is a UI preview, **not authentication, authorization, or privacy protection**. Nothing registers a participant, verifies an organizer, sends a message, or takes payment. Role/profile preferences, the voluntary fictional sharing choice, and per-profile activity IDs are written to localStorage. Matching uses filters and the active fictional profile. These controls simulate permissions only; real profile editing, authentication, and guardian consent remain outside scope.

## Folder structure

```text
src/
  App.tsx                 Route definitions and providers
  main.tsx                React entry point and local font imports
  index.css               Tailwind theme tokens, shared styles, breakpoints
  components/
    ui/                   Reusable Button, Badge, Card, and Input primitives
    layout.tsx            Public header, workspace/profile/child switchers, footer, focus
    dashboard-layout.tsx  Shared workspace navigation and layout
    demo-context.tsx      Active identity/child and per-profile collection persistence
    activity-card.tsx     Reusable listing card with actions and explanations
    activity-actions.tsx  Shared Save / Interested controls
    activity-deadline.tsx Deadline and closed-state presentation
    activity-image.tsx    Image with unavailable-image fallback
    discovery-reasons.tsx Age eligibility, guardian notices, and matching reasons
    page-parts.tsx        Page headings, notices, empty/next-phase states
  pages/                  Home, Explore, Details, four workspaces, not-found
  data/demo.ts            Fictional categories, listings, profiles, records
  types/index.ts          Eight domain interfaces and shared union types
  lib/
    activities.ts         Filters, sorts, matching rules, eligibility, dates
    activity-state.ts     Per-profile collections and legacy adult-data migration
    demo-role.ts          Identity/role persistence and organizer-data minimization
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

## Verification

`npm test` covers all four identities, age limits and guardian explanations, privacy boundaries at 13/18, voluntary sharing, per-profile isolation, legacy migration, corruption/storage failure, and the existing discovery/date/budget/sort logic. `npm run build` type-checks and creates the production bundle.

The optional browser check requires a running development server, an already installed `playwright-core`, and Chromium:

```sh
PLAYWRIGHT_MODULE=/path/to/playwright-core BROWSER_BIN=/path/to/chromium node tests/browser-check.cjs
```

It checks all four identities over 80 route/viewport combinations (320, 390, 768, 1440px), immediate eligibility updates, guardian child switching, privacy previews and adult opt-in, separate collections across refresh/removal, legacy data migration, existing discovery filters, registration preview, mobile navigation, and blocked storage/image fallbacks. Screenshots and its report are written to ignored `.impeccable/review/prompt4/`.

## Deploy to Vercel

1. Push the version you want to present to GitHub and import that repository as a Vercel project.
2. Select the **Vite** framework preset and the repository root. The checked-in `vercel.json` sets the build command to `npm run build` and the output directory to `dist`. Leave environment variables empty.
3. Deploy. Open the generated URL and directly load and refresh `/explore`, `/activities/creative-studio`, and `/admin`. The SPA rewrite serves the React entry point for these routes while leaving images and bundled assets at their own paths.
4. On the presentation browser, use **Reset Demo Data** from a dashboard before a rehearsal. Use the deployed URL throughout the demo, because it has its own browser storage separate from localhost.

To rehearse the production bundle locally, run `npm run build` and `npm run preview`. Use the URL Vite prints. [Vercel’s Vite deployment guide](https://vercel.com/docs/frameworks/frontend/vite) covers SPA deep links.

## Image credits

Illustrative photos downloaded from Unsplash and served locally. They do not depict these fictional events, organizers, or Dhaka venues:

- `community.jpg`: https://images.unsplash.com/photo-1529156069898-49953e39b3ac
- `basketball.jpg`: https://images.unsplash.com/photo-1546519638-68e109498ffc
- `workshop.jpg`: https://images.unsplash.com/photo-1452860606245-08befc0ff44b
- `nature.jpg`: https://images.unsplash.com/photo-1441974231531-c6227db76b6e

Fontsource packages provide locally served open-source fonts; their license files are included in the installed packages.
