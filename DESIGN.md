---
name: Clockwork
description: "One quiet aubergine-and-brass workshop system across landing, Learn, and simulator pages."
colors:
  bg: "#120b16"
  panel: "#1a1120"
  panel-deep: "#0d0714"
  border: "#33203f"
  brass: "#d9b26a"
  text: "#f0e6f5"
  muted: "#b094c4"
  faint: "#a583ba"
typography:
  display:
    fontFamily: "Silkscreen, monospace"
    fontSize: "clamp(2.4rem, 5.5vw, 4.2rem)"
    fontWeight: 400
    lineHeight: 1.12
  headline:
    fontFamily: "Silkscreen, monospace"
    fontSize: "clamp(1.6rem, 4vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.25
  title:
    fontFamily: "Silkscreen, monospace"
    fontSize: "1.3rem"
    fontWeight: 400
    lineHeight: 1.3
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
  label:
    fontFamily: "Silkscreen, monospace"
    fontSize: "0.95rem"
    lineHeight: 1.4
rounded:
  panel: "0.375rem"
  chip: "0.375rem"
  skip-link: "0.25rem"
spacing:
  shell: "72rem"
  read: "44rem"
  simulator: "80rem"
  gutter: "1.25rem"
components:
  nav-link:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    rounded: "{rounded.chip}"
    height: "44px"
    padding: "0 0.7rem"
  button-primary:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.panel-deep}"
    rounded: "{rounded.panel}"
    height: "44px"
    padding: "0.5rem 1.1rem"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.brass}"
    rounded: "{rounded.panel}"
    height: "44px"
    padding: "0.5rem 1.1rem"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
    padding: "1.25rem"
---

# Design System: Clockwork

## Overview

**Creative North Star: "The Night Workbench"**

Clockwork is one product in one dark workshop: deep aubergine surfaces, a
single brass accent (the metal of the wheels), and pixel-set Silkscreen
headings over calm system-ui body text. The same tokens, header,
and panel language serve every page; only the layout density changes with
the page's job. The landing persuades, the Learn pages are read, and the
simulator is operated — restraint increases as the user moves from
browsing to building.

The system is defined once in `src/layouts/BaseLayout.astro` (`:root` custom
properties plus global header/nav styles) and consumed everywhere.
Page components use `var(--*)` tokens only — no raw hex in page styles —
so a token change re-skins the whole site, simulator chrome included
(`src/ui/simulator.css` declares colours/borders/backgrounds only).

**Key Characteristics:**

- One token set, one brass accent, no second accent colour anywhere.
- One sticky formatted header and one minimal credit footer on every page.
- Three explicit widths: 72rem shell, 44rem reading measure, 80rem simulator.
- Flat tonal layering (bg → panel → panel-deep), 1px borders, no shadows.
- Every text/background pair ≥4.5:1 (verified); every target ≥44px.

## Colors

Aubergine Night and Brass: near-black plum surfaces warmed by a single
muted-brass accent. Brass `#d9b26a` is the sole accent — links, active
states, focus rings, and filled CTAs.

### Primary

- **Brass** (`#d9b26a`, `--brass`): the only accent. Links, eyebrow labels,
  current nav state, focus outlines, filled primary buttons (with
  `--panel-deep` text on it, 9.95:1).

### Neutral

- **Night** (`#120b16`, `--bg`): page background; nav-link fill.
- **Panel** (`#1a1120`, `--panel`): header band, cards/panels, simulator
  tray/inspector/transport mounts, button fills.
- **Panel Deep** (`#0d0714`, `--panel-deep`): hero band,
  note panels, text on filled brass.
- **Border** (`#33203f`, `--border`): 1px dividers and box borders only.
  Non-text decoration (1.24:1 on panel, 1.31:1 on bg) — never carries text
  or meaning alone.
- **Text** (`#f0e6f5`, `--text`): primary text and headings on hero.
- **Muted** (`#b094c4`, `--muted`): secondary text, panel body copy.
- **Faint** (`#a583ba`, `--faint`): tertiary text; still ≥5.73:1 on every
  surface it sits on.

Contrast (WCAG relative-luminance, verified in Task 1; every text pair
≥4.5:1, most ≥ AAA):

| Foreground | on `--bg` | on `--panel` | on `--panel-deep` |
|---|---|---|---|
| `--text` | 15.98:1 | 15.15:1 | 16.40:1 |
| `--brass` | 9.70:1 | 9.19:1 | 9.95:1 |
| `--muted` | 7.26:1 | 6.88:1 | 7.45:1 |
| `--faint` | 6.04:1 | 5.73:1 | 6.20:1 |

Filled-brass pairs: `--panel-deep` on `--brass` 9.95:1; `--bg` on `--brass`
9.70:1. Simulator captions (text on panel-deep at 88% over the stage) are
≥11.22:1 even over a white or brass plate.

### Named Rules

**The One Accent Rule.** Brass is the only accent. If a state is not
brass, it is not interactive/active — colour changes never introduce a
second hue.

**The Border Is Silent Rule.** `--border` (1.24–1.31:1) is decoration
only. It never carries text, and never is the sole signal of state.

## Typography

**Display / Label Font:** Silkscreen (400, monospace fallback) — pixel
letterforms for headings, wordmark, eyebrows, and button labels. Its
glyphs render caps-like by design; no CSS `text-transform: uppercase` is
ever applied to copy labels (eyebrows stay sentence-case text).

**Body Font:** system-ui stack (`system-ui, -apple-system, 'Segoe UI',
sans-serif`), line-height 1.6 — quiet, legible prose.

### Hierarchy

- **Display** (Silkscreen, `clamp(2.4rem, 5.5vw, 4.2rem)`, 1.12): landing
  hero h1 only; `--text` on `--panel-deep`, max-width 14ch.
- **Headline** (Silkscreen, `clamp(1.6rem, 4vw, 2.25rem)`, 1.25): page h1s;
  `--brass` via the global h1/h2 rule.
- **Title** (Silkscreen, 1.3–1.5rem, 1.3): panel/section h2s, step numbers
  (1.25rem brass CSS counter on the landing).
- **Body** (system-ui, 1–1.075rem lead, 1.6): prose; leads 1.075rem;
  hero sub 1.12rem `--muted` at max-width 36rem.
- **Label** (Silkscreen, 0.95rem, 1.4): eyebrows (`--brass`), wordmark
  (1.25rem `--text`), nav/buttons (1.05rem on hero CTAs).
- **Small** (system-ui, 0.85–0.95rem): tray sub-labels, hero note, panel
  secondary text — always a token colour ≥4.5:1 on its actual surface.

## Layout

One shell, three named widths — all explicit tokens/rules, never one-offs:

- **Shell 72rem** (`main`, header inner box): every page's outer
  measure. The header band is full-width; its inner box aligns
  to the same 72rem.
- **Read 44rem** (`main.read` via the BaseLayout `read` prop): Learn index,
  part pages, timeline, 404. Legibility measure inside the shell.
- **Sandbox 80rem** (`:global(#main)` in `SandboxPage.astro`, served at
  `/sandbox/` with `/simulator/` as a canonicalising alias): the working
  width for tray + stage + inspector. Explicit exception, not a hack.

Container behaviour: `margin: 0 auto`, padding 3rem/1.25rem desktop
(1.5rem/1rem ≤899px). Breakpoint is a single 899px (`max-width: 899px`)
everywhere. At ≤899px the header stacks (wordmark row, then one nav row;
nav links slim so all links fit one line at 390px with 44px targets,
and slim further at ≤560px so the row still fits one line at 320px),
grids collapse to one column, and there is no horizontal scroll at 390px
or 320px on any page.

Spacing rhythm: 1rem/1.25rem panel padding and gaps; 3rem hero-to-content
separation on the landing.

Anchor landing: `main` carries `scroll-margin-top` (4.75rem desktop,
10.5rem ≤899px) so the skip-link lands clear of the sticky header; timeline
entry headings and secondary ref anchors carry 6rem / 10.5rem likewise.

## Elevation & Depth

Flat. No box shadows for elevation anywhere in chrome.

Depth is tonal layering only: `--bg` page → `--panel` raised surfaces
(header, panels, simulator mounts) → `--panel-deep` recessed/full-bleed
bands (hero, notes). The 1px `--border` edge separates each step.
The sticky header (z-index 50) floats over scrolled content with no
shadow — its `--panel` fill and bottom border do the separating.

## Shapes

Small, consistent radius: 0.375rem (6px) on panels, nav boxes, buttons,
chips, and the hero band — one rounded vocabulary across the site. The
skip-link is 0.25rem. Everything else is square-edged; hairline 1px
`--border` outlines define boxes rather than shadows.

## Components

### Header / Navigation (signature)

Sticky full-width band (`--panel`, bottom 1px border), 72rem inner box:
Silkscreen wordmark left (`Clockwork` → `/`, `--text`, brass on hover).
Nav has five items — Home, Learn, Brands, Sandbox, Search — as threaded
text links, not boxes: each `.nav-link` is a 44px-minimum `--muted` text
link that turns brass on hover, with a short brass rule under the label on
hover/current (never colour alone); the current section gets brass text
+ rule. No nav item is filled or boxed: `Sandbox` (hook class
`.nav-cta`) follows exactly the same pattern as the others, muted at rest
and brass with the short underline when hovered or current, so it does not
dominate the header. Nav colour/background and underline transitions run
only under `prefers-reduced-motion: no-preference`; reduced-motion users
get instant state changes. `Learn` is a split control: the `Learn` link
navigates to the hub at `/learn/`, and the separate caret button beside it
is the disclosure (`aria-expanded`/`aria-controls`, named "Toggle Learn
menu") opening a panel (`--panel`, 1px border, 0.5rem radius) with the
learning paths first (each with a small decorative glyph), then every part by name (brass diamond markers,
grouped subheaders in `--faint`); Escape closes it and refocuses the
caret button, tabbing out closes it, and on mobile the panel spans
the header width. The caret is centred in its button with symmetric
padding, close to the `Learn` text. `Search` is a toggle button
(magnifier icon + label, `aria-expanded`/`aria-controls`) opening a search
panel under the header at full shell width: a labelled input filters a
build-time static index (`/search-index.json`, no backend) as you type,
results are links capped at eight, Arrow keys move through them,
Enter opens the active result, Escape closes and refocuses the toggle,
and a polite live region announces the result count. On narrow screens
the Search toggle sits on the wordmark row (icon only at ≤560px) so the
nav row keeps its one-line fit at 320px. The footer
is a single centred credit line (`Built with ❤️ by William Galvin`,
`--muted` on `--bg`) under a top border. Mobile: two rows, slimmer links, targets still 44px+. Focus:
global 2px brass `:focus-visible` outline, 2px offset.

### Icons

Inline stroke SVGs only (`src/components/Icon.astro`; `src/ui/icons.ts`
mirrors the same paths for JS-built simulator chrome): one 24-unit grid,
1.8 stroke rendered at 16–20px beside 400-weight labels, `currentColor`
with no new colours, fonts or shadows. Icons are decorative
(`aria-hidden`, `focusable="false"`) wherever a text label exists; an
icon-only control (the ≤560px Search toggle) keeps its `aria-label`.
Nav glyphs (Home, Learn, Brands, Sandbox) keep the muted text-link
treatment — Sandbox carries no filled pill — and drop out at ≤560px so
the header row stays one line at 320px. The same glyph set marks Learn
dropdown/hub wayfinding rows, hero/explore CTAs, Try-it and reading-order
links (play/arrows), source links (external arrow) and simulator
transport actions; eyebrows carry the small brass diamond marker.

### Panel

The recurring content surface: `--panel` fill, 1px `--border`, 0.375rem
radius, 1.25rem padding (1rem ≤899px). Carries Learn part rows, timeline
entries and landing cards. Body copy `--muted`; strong leads `--text`.
Note variant uses `--panel-deep`. Panels are flat neighbours — no nesting
cards inside cards.

### Buttons & CTAs

Minimum 44px tall, 0.375rem radius, Silkscreen label. Primary: filled
`--brass`, `--panel-deep` text. Secondary/boxed: `--panel` fill, brass
border and text; hover fills brass. Exactly one filled primary per
viewport (Persuade rule) — hero CTAs. The header nav carries no filled
primary. `:focus-visible`
2px brass outline, 2px offset, on every button and link.

### Eyebrow / Chips

Eyebrow: Silkscreen 0.95rem `--brass` sentence-case label above a heading
(no uppercase transform). Date/part chips: boxed `--panel` links (44px)
with tabular numerals on the timeline; hover turns brass border/text.

### Simulator chrome (Operate)

Stage-first shell (`src/ui/simulator.css`, 2026-12-27 overhaul): the
desktop shell is capped to the viewport
(`height: clamp(30rem, calc(100dvh - 17.5rem), 58rem)`) inside the 80rem
working width, so tray, stage, inspector and transport are in view at
load; tray and inspector scroll internally. Mobile (≤899px) drops the
cap (`height: auto`) and stacks. Tray, inspector, and transport mounts
sit on `--panel` with 1px `--border` and 0.5rem radius; the stage is the
recessed `--panel-deep` hero. Layer tabs read as a segmented control
(active = brass wash + border + weight) with Solo as a subordinate ghost
toggle at the same 44px hit area; inspector rows are a two-column
term/value grid; Play is the one filled-brass primary and presets a
segmented group. Shell buttons fill `--panel` so text contrast never
depends on the UA button face; captions are `--panel-deep` at 88% with
`--text`, bottom-right of the stage (the empty plate quadrant at
default framing; bottom on mobile). Tab order, markup, accessible names and
behaviour are unchanged. Canvas colours live in the renderer and are
outside this token pass; overlay cues keep redundant shape/text signals
(mesh ticks, lit power-path links when running).

Embedded working models (`SimEmbed`, 2026-12-28 refactor): the same
module in isolated configuration inside learning pages — a fourth,
narrower context inside the 44rem read measure. Placeholder-first: a
`--panel-deep` dashed panel ("A working model of this part loads here
when you scroll to it.") until the lazy chunk mounts on approach;
single-column shell (transport row over stage), `height: 26rem` at
desktop and content height at ≤899px (stage `min-height: 18rem`);
minimal transport (Play/Pause, presets, Fit view), no tray, layers,
inspector, help, captions or sound; keyboard shortcuts scoped to the
embed subtree; suspended while offscreen. The sandbox remains the
80rem Operate surface; embeds never widen the read measure.

### Focus, targets, motion (cross-cutting rules)

- **Focus:** every interactive element shows a 2px solid `--brass`
  `:focus-visible` outline (offset 2px; `main:focus` uses an inset outline
  so the skip-link landing is visible without shifting layout).
- **Targets:** ≥44px height and width for nav, buttons, chips, tray items.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables
  the hero wheel's 48s turn. The only transitions elsewhere are the nav
  link's colour change (120ms) and its brass rule (160ms). The sticky
  header itself never animates.

## Per-Mode Notes

- **Persuade — landing (`/`):** one dominant filled-brass CTA per viewport
  ("Start learning" to the guided path, beside the "Enter the sandbox"
  secondary) on every viewport, full-bleed `--panel-deep` hero band inside the
  72rem shell with decorative wheel glyph, then a "Learn more" panel with
  an intro line and four explore rows (parts, timeline, timepieces, brands).
  Motion (the hero wheel) is decorative-only and off under reduced-motion.
- **Read — Learn / timeline / part / 404:** 44rem measure (`read` prop),
  eyebrow → brass Silkscreen h1 → lead, panels/rows for scanning, boxed
  chip navigation, ≥5.73:1 for every text token on its panel background.
- **Operate — simulator:** 80rem working width, tokens only, stage-first:
  viewport-capped shell at desktop (tray/inspector scroll internally),
  stacked flow at ≤899px. Restraint is the design: one brass accent,
  flat tonal panels, Silkscreen group/heading labels, and a stage whose
  materials (brass/steel/blued pinion/ruby on a machined plate) carry the
  depth that chrome deliberately does not.

## Do's and Don'ts

### Do:

- **Do** use `var(--bg/--panel/--panel-deep/--border/--brass/--text/--muted/--faint)` for every colour in page styles; no raw hex outside `:root`.
- **Do** keep brass (`#d9b26a`) as the sole accent and the filled-CTA colour.
- **Do** verify every text pair ≥4.5:1 on its actual surface (panel included, not just page bg) and record the ratio.
- **Do** keep targets ≥44px and focus a 2px brass `:focus-visible` outline on every interactive element.
- **Do** respect the three widths: 72rem shell, 44rem `read`, 80rem sandbox.
- **Do** disable the hero wheel animation under `prefers-reduced-motion`.

### Don't:

- **Don't** add a second accent colour, new fonts, or raw hex in components.
- **Don't** apply CSS `text-transform: uppercase` to copy labels; Silkscreen renders caps-like by design.
- **Don't** use `--border` for text or as the only signal of state (1.24:1 — decoration only).
- **Don't** introduce shadows for elevation; layer `--bg`/`--panel`/`--panel-deep` tonally instead.
- **Don't** change simulator layout, markup, ARIA, or behaviour for a colour pass — tokens only (`src/sim/**` untouched).
- **Don't** rewrite pinned copy (h1s, hero mobile variants) as part of a styling change.
