---
name: Active Dhaka
description: A modern, welcoming activity discovery prototype for Dhaka.
colors:
  background: "#fbfcf9"
  foreground: "#203b33"
  card: "#ffffff"
  card-foreground: "#203b33"
  primary: "#164e40"
  primary-foreground: "#ffffff"
  secondary: "#edf2e9"
  secondary-foreground: "#315648"
  muted: "#f0f2ec"
  muted-foreground: "#64736c"
  accent: "#eaf0e7"
  accent-foreground: "#164e40"
  border: "#e0e6dc"
  input: "#d5ddd3"
  ring: "#3f7e65"
  amber: "#f1c65a"
  amber-foreground: "#293a29"
  supporting-text: "#596b58"
  hero-surface: "#f3f3e9"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(40px, 4.2vw, 58px)"
    fontWeight: 800
    lineHeight: 1.17
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Manrope, sans-serif"
    fontSize: "37px"
    fontWeight: 750
    lineHeight: 1.3
    letterSpacing: "-0.03em"
  section:
    fontFamily: "Manrope, sans-serif"
    fontSize: "28px"
    fontWeight: 750
    lineHeight: 1.35
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Manrope, sans-serif"
    fontSize: "16px"
    fontWeight: 750
    lineHeight: 1.5
    letterSpacing: "-0.02em"
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 400
  label:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "20px"
rounded:
  control: "8px"
  surface: "12px"
  card: "16px"
  pill: "calc(infinity * 1px)"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "8px 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "8px 20px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "8px 20px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "8px 20px"
  button-amber:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-foreground}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "8px 20px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 12px"
  badge:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.card}"
  navigation:
    textColor: "{colors.supporting-text}"
    padding: "12px 0"
---

# Design System: Active Dhaka

## Overview

The confirmed identity is a modern, polished SaaS interface with deep teal, off-white, warm amber, simple English, generous spacing, and equally visible demo roles. This document records the implemented system rather than adding a new creative metaphor.

Observed character: welcoming and restrained. Manrope headings, quiet green neutrals, outlined white cards, illustrative photography, and small Lucide icons carry the interface. Discovery views have generous space; workspaces use the same controls in denser lists and tables.

**Key Characteristics:**

- Deep teal actions and warm amber accents.
- Clear heading hierarchy and short, practical labels.
- Fine borders and rounded surfaces with little resting shadow.
- Responsive navigation and equal access to all four demo roles.

## Colors

### Primary

Deep teal (`primary`) identifies main actions, active navigation, and brand marks. White (`primary-foreground`) supplies button contrast; `ring` supplies control focus feedback.

### Secondary

Warm amber (`amber`) highlights the invitation to explore and small decorative accents. Its dark foreground preserves readable button labels. Pale green `secondary` and `accent` support quieter actions, badges, and hover states.

### Neutral

Off-white `background` is the main canvas, `hero-surface` is its warmer large-area counterpart, and white `card` separates content. Dark green `foreground` carries headings and text. `supporting-text` is the recurring custom-layout secondary text; shared input placeholders use `muted-foreground`. `border` and `input` are the fine surface and control strokes. Keep these distinct source roles even where values coincide.

Category icons and listing badges have existing muted category-specific tints; reuse their source styles when adding those categories. Workspace status pills also carry a written status, so color is never their sole meaning. Sidecar tonal ramps are preview aids, not additional shipping color tokens.

Map markers use one saturated pin colour per activity type (`.pin-*` in `index.css`), shared by the legend swatches and the popup type label. Markers sharing one location use the primary teal and show the count. The legend and popup always name the type, so colour is never the only cue.

## Typography

Both families are self-hosted. Use Manrope for headings and the brand; DM Sans for body copy, controls, navigation, and metadata. The frontmatter records the default observed roles, not an exhaustive size scale.

Display is reserved for the home headline. Route headings use `headline`, section headings use `section`, and activity titles use `title`. Body copy varies by context: the base is 15px, explanatory paragraphs commonly use 13–16px with 1.65–1.8 line height, and metadata is smaller. Button labels use `label`. Headings balance their wrapping and use tight tracking.

Responsive headings are explicit in the stylesheet: route headings become 31px on mobile; the home headline uses `clamp(38px, 8.2vw, 53px)` and 1.2 line height at 700px and below. Reuse the existing responsive rules rather than shrinking every text role uniformly.

## Layout

The shared centered container is `min(1240px, calc(100% - 96px))`. At 1150px and below it uses 32px side gutters; at 700px and below it uses 20px gutters. At 1500px and above it becomes `min(1280px, calc(100% - 120px))`.

The implemented thresholds are 1150px, 900px, 700px, and a wide-screen minimum of 1500px. Category grids move from six columns to three at 900px, then two at 700px. Activity grids use three columns and become one at 700px. Detail columns also stack at 700px. Workspace navigation leaves its sidebar at 900px, then becomes a two-column navigation grid at 700px. Tables retain a horizontal scrolling wrapper.

Reuse the spacing steps in frontmatter for controls and content interiors; broader section spacing is intentionally contextual. Typical card interiors use 20px and grid gaps use 16–24px. Give every demo role equivalent navigation prominence rather than hiding role access inside a privileged dashboard.

## Elevation & Depth

Observed depth comes chiefly from pale surface changes and fine borders. Shared cards have no resting shadow. The home search uses a soft shadow (`0 7px 25px #324a3010`); the floating home note uses a stronger local shadow (`0 8px 22px #253b2820`). These are local treatments, not a requirement for every surface.

Hover is quiet: color and border changes generally take 150–200ms; activity photos scale to 1.035 over 350ms. The home note enters over 800ms with `cubic-bezier(0.16, 1, 0.3, 1)`. Reduced-motion preference removes animations and transition duration and disables smooth scrolling.

## Shapes

Controls have gently rounded corners (`control`), category tiles and small panels use `surface`, and shared cards use `card`. Pill badges are fully rounded. Cards have a thin border and activity cards clip imagery to their surface. The asymmetric upper corner on home photography is a local signature; it is not the general card shape.

## Components

### Buttons

Shared buttons are compact, semibold, and 44px high by default. Small buttons are 36px high, large buttons 48px, and icon buttons 44px square. Primary, secondary, outline, ghost, and amber variants already exist. Outline uses the input stroke; outline and ghost hover into `accent`. Filled variants reduce their fill opacity on hover. Disabled controls block pointer interaction and use half opacity. Focus has a two-pixel `ring` with a two-pixel offset.

### Inputs / Fields

Shared text inputs are white, full width, 44px high, with an input-colored one-pixel stroke, control radius, and 12px horizontal padding. Focus adds a two-pixel ring; disabled inputs have half opacity. Explore overrides its search and neighborhood controls to 46px. The home search is a custom grouped control; do not mistake it for the default input.

### Chips

Shared badges use a pale secondary fill, dark secondary text, 12px medium-weight labels, and pill corners. Filter actions use small shared buttons with selected primary and unselected outline states; they are not static badges. Keep status and category wording visible.

### Cards / Containers

Shared cards use white, dark text, a one-pixel border, and 16px corners. The primitive does not impose padding. Activity cards add clipped imagery, a 20px content inset, a divided organizer/price footer, and visible date and age metadata. Hover changes the border and gently enlarges the image.

### Navigation

Desktop navigation uses 13px text, muted at rest, teal on hover, and bold teal with a small dot for the current route. At 700px the header switches to its menu button and stacked links; active links remain bold teal. Workspace navigation uses rounded rows with a pale green active fill. Keyboard focus remains visible; the general fallback is a two-pixel green outline with a four-pixel offset. Preserve the skip link and role switcher.

## Do's and Don'ts

### Do:

- **Do** reuse the existing token roles, shared controls, and responsive thresholds.
- **Do** keep practical labels in simple English and all four demo roles equally visible.
- **Do** keep age, sample-data, and sample-verification labels readable alongside the content they explain.
- **Do** preserve keyboard focus, reduced-motion behavior, and mobile navigation.

### Don't:

- **Don't** introduce a different accent palette or heading family for individual roles.
- **Don't** turn local photo corners, floating notes, or search shadows into universal surface rules.
- **Don't** replace written status or eligibility information with color or icons alone.

Source: `src/index.css`, `src/components/ui/`, `PRODUCT.md`, `.impeccable/direction.md`, and the desktop/mobile review screenshots. No approved image comp or quality-bar board was supplied.
