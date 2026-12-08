# MIDAN — Brand Concept & Design System

## Naming

- Arabic: **ميدان** (means "arena / field / square" — literally the place
  where sport happens; strong, one-word, no translation needed)
- English: **MIDAN** / **MIDAN Sports**
- Both names are stored in Settings (`general.platformNameAr/En`), not
  hardcoded — see `docs/ARCHITECTURE.md §6`.

## Logo concepts (three directions, then one chosen)

**Concept A — Dynamic M.** Two abstract diagonal strokes forming the
letter M, where the right leg sweeps outward into a motion trail — reads
as a person mid-stride as much as a letterform. Works at 16px (favicon)
because it's two strokes, not a detailed illustration.

**Concept B — Abstract Arena / Track.** A rounded square/track shape
(stadium plan view) with a lane line cutting through it. Strong as an app
icon, but reads more "venue" than "brand," and is harder to pair
convincingly with the wordmark at small sizes.

**Concept C — Motion Symbol.** A pure chevron/speed-mark (no letterform),
similar to generic "sport app" marks already common in the category —
distinctive but doesn't encode the name at all.

**Chosen: Concept A (Dynamic M).** It's the only direction that is
simultaneously a real wordmark initial (brand recognition), an abstract
motion cue (energy/speed, per the brief), and legible as a single-color
16px favicon. Implemented as inline SVG at
[`src/components/ui/logo-mark.tsx`](../src/components/ui/logo-mark.tsx)
so it scales losslessly from favicon to app icon to print, with no raster
asset to regenerate per size.

### Logo variants (from the one symbol + wordmark)

| Variant | Construction |
|---|---|
| Primary | Symbol + `ميدان` (stacked, RTL contexts) |
| Horizontal | Symbol + `MIDAN` (English, headers/footers, business docs) |
| Icon / Symbol | Symbol alone (app icon, favicon, social avatar) |
| Monochrome | Symbol with `monochrome` prop → single `currentColor`, for print/stamps/watermarks |
| Dark background | Lime stroke + white secondary stroke on Navy |
| Light background | Navy strokes on white/off-white |
| Favicon | Symbol only, simplified to 2 strokes, tested legible at 16×16 |

## Color system

Qatar-appropriate premium palette — **deliberately not** the national
flag's maroon/white, and no government or national emblems anywhere in
the identity. Deep Navy carries the "professional sports brand" weight;
Lime is the only high-energy accent (used sparingly: CTAs, active states,
badges); Burgundy/Maroon is an optional warm secondary accent for premium
moments (never paired with white in a flag-like band).

| Token | Hex | Use |
|---|---|---|
| `navy` (900/800/700) | `#0B1730` / `#101F3C` / `#16294C` | Primary — dark surfaces, headers, admin sidebar |
| `lime` (600/500/400) | `#A8CE1F` / `#C6F135` / `#D4F566` | Energy accent — CTAs, active/selected states, badges. Used as an accent, never as a large flat field |
| `maroon` (600/500) | `#5C1830` / `#7A2444` | Optional secondary accent — premium badges, trainer/VIP moments |
| `charcoal` (900/700) | `#111827` / `#374151` | Body text, secondary text |
| `surface` / `surface-muted` | `#FFFFFF` / `#F5F6F8` | Backgrounds |
| `border` | `#E5E7EB` | Dividers, card borders |
| `success` / `warning` / `error` / `info` | `#16A34A` / `#D97706` / `#DC2626` / `#2563EB` | System states only |

All values are CSS variables in
[`src/styles/tokens.css`](../src/styles/tokens.css), consumed by
[`tailwind.config.js`](../tailwind.config.js) via an opacity-aware
`rgb(var(--x) / <alpha>)` pattern — so `bg-navy-900/80` etc. works, and
the whole palette can be swapped centrally (e.g. `.dark` overrides are
already defined for a future dark-mode toggle).

## Typography

- Arabic: **IBM Plex Sans Arabic** (`next/font/google`, weights
  400/500/600/700) — modern, highly legible at UI sizes, strong Arabic
  numeral support.
- Latin: **Inter** — neutral, high x-height, pairs cleanly with Plex
  Arabic at matching optical weight.
- `<html dir="rtl" lang="ar">` by default; `globals.css` swaps the
  font-family priority when `dir="ltr"` is set for English contexts, so
  Latin text in an RTL page (product codes, phone numbers) still renders
  in the Latin face via `font-latin` utility class where needed.

## Shape & elevation

Rounded corners (`--radius-md: 10px` for inputs/buttons, `--radius-lg:
16px` for cards, `--radius-2xl: 28px` for hero panels/sheets), soft
layered shadows (`shadow-soft`, `shadow-card`, `shadow-raised`) rather
than heavy drop shadows — see `tailwind.config.js`. No skeuomorphic
gradients, no default Bootstrap-style flat borders.

## Cultural fit for the Qatari market

- Photography direction favors modern facilities (indoor courts, premium
  pools, urban running tracks, padel courts) over generic stock "beach
  volleyball" imagery, and defaults to modest athletic wear across
  genders/ages — see `docs/image-prompts/`.
- No specific real Qatari venue, club crest, or government mark is used
  without an actual partnership — generic "modern Gulf sports facility"
  environments only.
- Family orientation: kids' activities, women-only session support
  (`Activity.genderRequirement`), and guardian/dependent accounts are
  first-class in the data model, not bolted on.
