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

## Implemented foundation

- React + Vite + TypeScript, Tailwind CSS v4, shadcn-style owned UI primitives (Radix Slot / CVA), Lucide icons, and React Router.
- Deep teal, off-white, and amber identity; self-hosted DM Sans and Manrope fonts; responsive desktop/mobile navigation; keyboard focus and reduced-motion support.
- Home discovery search; Explore text, category, and neighborhood filters; combined and empty results; published-only activity detail pages.
- Shared public layout and shared dashboard workspace layout.
- Demo role switcher for Participant, Guardian, Organizer, and Admin. The selected view is persisted in `active-dhaka:demo-role:v1`; unavailable storage falls back to memory and displays a notice.
- Exactly 15 fictional activity fixtures covering Aftabnagar, Dhanmondi, Uttara, Mirpur, Badda, Gulshan, and Mohammadpur. Twelve are published, with draft, pending, and rejected samples for the dashboards.
- All eight requested TypeScript interfaces and linked fixture records.
- Read-only My Activities, Profile/Guardian, Organizer, and Admin workspaces with meaningful sample content and visible next-phase explanations.
- Unavailable activity and unknown-route fallbacks, plus static SPA routing for Vercel.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Home and discovery entry points |
| `/explore` | Published activities; query parameters `q`, `category`, `neighborhood` |
| `/activities/:activityId` | Published sample activity details |
| `/my-activities` | Sample saved activities and interest records |
| `/profile` | Sample profile and guardian dashboard; guardian role changes the lead profile |
| `/organizer` | Sample organizer verification and submission states |
| `/admin` | All sample listings and organizer verification overview |

All routes are accessible to everyone in this academic demo. A role change is a UI preview, **not authentication, authorization, or privacy protection**. Nothing registers a participant, verifies an organizer, sends a message, or takes payment. Only the demo role preference is written to localStorage. Saved and interest records are fixed fixtures.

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
    demo-context.tsx      Demo role state and persistence feedback
    activity-card.tsx     Reusable activity listing card
    page-parts.tsx        Page headings, notices, empty/next-phase states
  pages/                  Home, Explore, Details, four workspaces, not-found
  data/demo.ts            Fictional categories, listings, profiles, records
  types/index.ts          Eight domain interfaces and shared union types
  lib/
    activities.ts         Discovery filters and date/age/fee presentation
    demo-role.ts          Validated role persistence with failure handling
    utils.ts              shadcn class-name merging helper
public/
  images/                 Locally served illustrative stock photography
  favicon.svg             Brand mark
tests/foundation.test.ts   Fixture, discovery, formatting, persistence checks
components.json           shadcn aliases and component configuration
vercel.json               Static SPA route rewrites
PRODUCT.md                Confirmed product scope and constraints
DESIGN.md                 Implemented visual system and extension guidance
```

## Ready for Prompt 2

The routes, layouts, domain interfaces, sample data, reusable controls, role context, and basic discovery are in place. Prompt 2 can add one workflow at a time: age eligibility and guardian consent, editable interests and recommendations, saving/expressing interest, or the organizer submission/admin review loop. Reuse `src/types/index.ts` and `src/data/demo.ts` rather than inventing parallel models.

Registration, profile edits, saving actions, real guardian linking, organizer submissions, admin actions, and full personalization are intentionally deferred. No backend, database, external authentication, or payments are included.

## Verification

`npm test` checks fixture integrity, publication filtering, combined search, date/age/fee formatting, invalid stored roles, and storage failures. `npm run build` type-checks and creates the production bundle. Browser validation covers the public pages, all workspaces, unavailable routes, narrow-to-desktop layouts, filters, role persistence, and mobile navigation.

## Deployment

Import this repository into Vercel using the Vite preset, `npm run build`, and output directory `dist`. The committed `vercel.json` supports refreshes and direct links to client routes. No environment variables or external services are required. Hosting has not been deployed or tested on Vercel.

## Image credits

Illustrative photos downloaded from Unsplash and served locally. They do not depict these fictional events, organizers, or Dhaka venues:

- `community.jpg`: https://images.unsplash.com/photo-1529156069898-49953e39b3ac
- `basketball.jpg`: https://images.unsplash.com/photo-1546519638-68e109498ffc
- `workshop.jpg`: https://images.unsplash.com/photo-1452860606245-08befc0ff44b
- `nature.jpg`: https://images.unsplash.com/photo-1441974231531-c6227db76b6e

Fontsource packages provide locally served open-source fonts; their license files are included in the installed packages.
