# Clockwork — UI/UX Audit, Cycle 1 Findings

> ⚠️ DEGRADED: single-context (delegated subagent run; Impeccable critique
> Assessments A+B run inline per `reference/critique.md` read-only path —
> no subagents dispatched, per controller instruction). `impeccable detect`
> run on `src/pages`+`src/layouts` (no findings) and on the live
> `/simulator` URL (1 warning, judged false positive — see C1-02 note).
> Overlay injection / snapshot persistence skipped (delegated run).

## Summary header

- **Total findings: 24** (C1-00 … C1-23)
- **By severity:** critical 1 · high 7 · medium 10 · low 6
- **By surface:** build gate 1 · landing/global chrome 5 · Learn index + part page 3 ·
  timeline 1 (+C1-07 shared) · simulator chrome 13 · 404 1
- **Gates at baseline:** `validate:content` PASS · `npm test` PASS (197) ·
  `npm run test:a11y` PASS (5/5, zero serious/critical axe on home, Learn,
  part page, simulator empty + example) · `npm run check` FAIL (C1-00).
  Axe passing is necessary but not sufficient: most findings below are
  invisible to axe (focus order, target size, overlay occlusion, tap≠place).
- **Impeccable audit health (overall):** Accessibility 2/4 · Performance 3/4 ·
  Theming 2/4 · Responsive 1/4 · Implementation Integrity 2/4 = **10/20 (Acceptable)**.
- **Impeccable critique heuristics (overall):** Visibility of status 2 ·
  Real-world match 3 · User control 2 · Consistency 2 · Error prevention 3 ·
  Recognition 2 · Flexibility 2 · Aesthetic/minimalist 3 · Error recovery 3 ·
  Help 2 = **24/40 (Acceptable)**.
- **Method:** every baseline screenshot eyeballed at both sizes; source read
  for every surface; live measurements via Playwright/Chromium (headless,
  SwiftShader) against `astro preview` on 127.0.0.1:4321 (server stopped
  after); UI UX Pro Max searches run per category (see sweep at end);
  `impeccable detect` as above. No source files edited in this task.

## Baseline screenshots (uncommitted — preserved by this record)

Task 1 left 14 PNGs at `docs/qa/ui-ux-audit/baseline/` (390×844 and
1440×900 for each surface below). Sizes (bytes) and sha256 recorded here so
the baseline survives a `git clean` / worktree switch:

| File | Bytes | sha256 |
|---|---:|---|
| 404-1440x900.png | 31635 | be0bb34ee6dccc53b79d05f2b9e0343e57233240916722eef2a079949aeff461 |
| 404-390x844.png | 26780 | 4a8ef6f3d89ac5cefdef2c1259a78bfbac075271840fa8312ecbcd77feee922a |
| home-1440x900.png | 128846 | 8c21bcbf4ef40c99e9f72fc87a06f756e4350a079525ef709588c8f283b9e6e5 |
| home-390x844.png | 106482 | 536a4f9f4b594c19b25e1a852656480df3254182c849fd6f1f5ed6d1e02add4c |
| learn-1440x900.png | 169461 | 50566e229882e5dc0c854f54acde9d236c72344138423e9da1d43296e5158824 |
| learn-390x844.png | 155554 | ce2a14588091f85b565e2c41f0c0fdd9fc24adf60a422cf9c2f65e285758b44e |
| part-escape-wheel-1440x900.png | 159778 | ef97c729f8ee9e961fae382d03ecc88076d91f5e6da6a91a35ab729d29ffe8f7 |
| part-escape-wheel-390x844.png | 138153 | 4cf861069b7bbf27646fafcd0b45dd4f191b633c2701a68c85000d5bf2594d41 |
| simulator-1440x900.png | 107246 | 36fbdf6a4282a90ccf482bc044f046b002ac7dd19a8427bdb8bbd8ae922cca11 |
| simulator-390x844.png | 56135 | 1d639f34beae699e5ec53b6fd8d76f847ee546e8f3730940bd5bdd861ac9eb7d |
| simulator-meshed-1440x900.png | 145226 | abba614ced4b8f4e53bba81269c7cc557f626922158e3a6000ae68b588e97918 |
| simulator-meshed-390x844.png | 63662 | a4b29c406fcddfde0d94095c43cdbd04211e72b47e25e9d74d63c8c1d91b3854 |
| timeline-1440x900.png | 257984 | eca8d3d68a33b9ec9db9d4e1df0b4d88c4401a642b07f5ff03757c8b70793248 |
| timeline-390x844.png | 228368 | b040919cfa6dd0e4296c26893dbfcd6d37232593a65b20abe68443c5946df01e |

## Build gate

### C1-00 — `npm run check` fails: `Cannot find name 'style'` — **critical**
- **Surface:** simulator mount / build gate. **Severity:** critical (pre-existing, controller-reserved ID).
- **Evidence:** `npm run check` output, verbatim: `src/ui/mount-simulator.ts:332:7 - error ts(2304): Cannot find name 'style'.` — Result (71 files): 1 error, 0 warnings, 22 hints. Line 332 is `style.remove();` inside `destroy()`; no `style` variable exists in scope (the stylesheet is imported at `mount-simulator.ts:47`, never assigned).
- **Cited:** Impeccable audit §5 Implementation Integrity (P0 blocking — gate red).
- **Proposed fix (Task 3):** delete the dangling `style.remove();` line in `src/ui/mount-simulator.ts:332` (or wire a real stylesheet handle if one is intended), then re-run `npm run check` to green.
- **Disposition:** Fixed — removed dangling `style.remove()` in `mount-simulator.ts` destroy() (stylesheet is a bundled import, nothing to remove); `npm run check` 0 errors.

## Landing + global chrome (`src/layouts/BaseLayout.astro`, `src/pages/index.astro`)

### C1-01 — Header/footer nav links are 16px tall (below 24px WCAG minimum) — **high**
- **Surface:** landing (all pages share this chrome). **Severity:** high.
- **Evidence:** live measurement, both viewports, every page: nav/footer links render 14.4px font, bounding height **16px** (`BaseLayout.astro:75` `font-size: 0.9rem`, no padding/min-height). Screenshots `home-390x844.png` et al. show the same cramped row. 16px < WCAG 2.2 SC 2.5.8's 24×24px minimum and there is no spacing exception (targets stack vertically in the footer).
- **Cited:** UI UX Pro Max Cat 2 (Touch & Interaction — "Target Size (Minimum)", 24px web floor / 44px touch guidance); Impeccable audit §4 Responsive (touch targets).
- **Proposed fix:** in `src/layouts/BaseLayout.astro` give header/footer nav links `display:inline-flex; align-items:center; min-height:44px` (or at minimum 24px with verified spacing), keeping the visual row height sane via padding on the `ul`.
- **Disposition:** Fixed — header/footer nav links `min-height:44px` inline-flex in BaseLayout; measured 44px at 390px.

### C1-02 — Content links render default purple-blue, not the site gold — **medium**
- **Surface:** landing + all content pages. **Severity:** medium.
- **Evidence:** computed style measured live: header/footer links `rgb(217,178,106)` (gold), body links `rgb(158,158,255)` on every page (`/`, `/learn/`, part pages, 404). Root cause: the `a { color: var(--gold) }` rule lives in a scoped `<style>` in `BaseLayout.astro:54-56` — Astro scopes it to layout-owned elements, so slot content falls back to the UA dark-scheme link colour. Contrast still passes (~7:1), so this is a consistency defect, not a contrast one. (Impeccable `detect`'s "overused font: arial" warning on `/simulator` is a false positive — the stack is `system-ui,…` and reads as Arial to the detector; ignore.)
- **Cited:** Impeccable audit §3 Theming (inconsistent tokens) + critique H4 Consistency; UI UX Pro Max Cat 4 (Style consistency) / Cat 6 (semantic colour tokens).
- **Proposed fix:** make the base link/typography rules global in `src/layouts/BaseLayout.astro` (`<style is:global>` for `a`, `body`, headings) so gold applies to slot content too; verify visited/hover states deliberately.
- **Disposition:** Fixed — layout `<style>` is now `is:global`; body links take `--gold` (single accent per K-1); hover underline + selection tint added.

### C1-03 — Mobile landing drops the simulator CTAs but keeps a sentence that references them — **medium**
- **Surface:** landing. **Severity:** medium.
- **Evidence:** `home-390x844.png`: hero shows only "Best on desktop — Learn works anywhere." + "Start with Learn"; the desktop CTAs ("Enter the simulator", "Load the example train") are `display:none` under 900px (`index.astro:122-131`), yet the next line still reads "The example train starts paused, so nothing runs away from you." — referring to a link that is not there. Mobile simulator entry is left to the 16px header link (C1-01).
- **Cited:** Impeccable critique H6 Recognition rather than recall / H1 Visibility of system status; UI UX Pro Max Cat 9 (Navigation — one clear primary action per view).
- **Proposed fix:** in `src/pages/index.astro` keep a simulator CTA visible on mobile (the example-train link especially — links are cheap even if the plate is best on desktop), or hide the orphaned sentence with the desktop block. Prefer showing the CTA; update the mobile sub-copy accordingly.
- **Disposition:** Fixed — mobile CTA row now includes “Load the example train” beside “Start with Learn”.

### C1-04 — Skip link does not move focus to `<main>` — **medium**
- **Surface:** global. **Severity:** medium.
- **Evidence:** live keyboard test: first Tab focuses "Skip to content" (`#main`); pressing Enter scrolls but `document.activeElement` remains `BODY` — `<main id="main">` (`BaseLayout.astro:117`) has no `tabindex="-1"`, so the next Tab restarts from the top of the document in several browsers. The revealed skip link also has no background/padding (`.skip-link:focus`, lines 61-64), so it sits transparently over the header nav.
- **Cited:** UI UX Pro Max Cat 1 (Keyboard Navigation — logical, complete keyboard path); Impeccable audit §1 Accessibility (keyboard navigation).
- **Proposed fix:** add `tabindex="-1"` to `<main>` in `src/layouts/BaseLayout.astro` and give `.skip-link:focus` a solid background, padding, and `z-index` so it reads as a bar over the page.
- **Disposition:** Fixed — `<main tabindex="-1">` and solid-background padded skip-link bar on focus.

### C1-05 — No `aria-current="page"` (or visual active state) in site nav — **low**
- **Surface:** global nav. **Severity:** low.
- **Evidence:** `BaseLayout.astro:107-116,125-131` — all four header links styled identically on every page; no `aria-current` anywhere in `src/layouts`/`src/pages` (grep: zero hits). A screen-reader user gets no "you are here".
- **Cited:** UI UX Pro Max Cat 9 (Navigation — Active State); Impeccable critique H1 Visibility of system status.
- **Proposed fix:** set `aria-current="page"` on the matching header/footer link in `src/layouts/BaseLayout.astro` (compare `Astro.url.pathname`) with a subtle non-colour-only cue (underline/weight).
- **Disposition:** Fixed — `aria-current="page"` on matching header/footer link (path-derived) with underline+weight cue.

## Learn index + part page (`src/pages/learn/index.astro`, `src/pages/learn/parts/[slug].astro`)

### C1-06 — Section `id`s contain spaces; `aria-labelledby` references broken — **medium**
- **Surface:** Learn index. **Severity:** medium.
- **Evidence:** built HTML `dist/learn/index.html`: `aria-labelledby="group-Going train"` with `id="group-Going train"` (also `group-Dial and hands`). IDs with spaces are invalid HTML and the labelledby token-list resolves to non-existent ids (`group-Going`, …), so those `<section>`s have no accessible name. Source: `index.astro:32-33` builds ids straight from the heading text. (Timeline part-page anchors use `slugify()` in `src/data/learn.ts:191-205` and are fine — the pattern exists, it just isn't used here.)
- **Cited:** Impeccable audit §1 Accessibility (semantic HTML / ARIA); UI UX Pro Max Cat 1 (Accessibility — aria labelling must resolve).
- **Proposed fix:** in `src/pages/learn/index.astro` generate ids with the existing `slugify()` helper from `src/data/learn.ts` for both `id` and `aria-labelledby`.
- **Disposition:** Fixed — section ids/`aria-labelledby` now built with existing `slugify()`.

### C1-07 — Every citation link reads only "Source" — **medium**
- **Surface:** part page History list + timeline (shared). **Severity:** medium.
- **Evidence:** `part-escape-wheel-390x844.png` shows two identical "Source" links; timeline has eleven. Source: `[slug].astro:101`, `timeline.astro:148-150`. In a links list (or heading-jump navigation) a screen-reader user hears "Source, link" eleven times with no way to tell which date/part each supports without backing out.
- **Cited:** UI UX Pro Max Cat 1 (accessible names must describe purpose); Impeccable critique H6 Recognition rather than recall.
- **Proposed fix:** add `aria-label={`Source for ${item.date} — ${part.name}`}`-style labels in `src/pages/learn/parts/[slug].astro` and `src/pages/learn/timeline.astro` (keep visible text "Source").
- **Disposition:** Fixed — aria-labels `Source for {date} — {part}` (part page) and `Source for {heading}` (timeline); visible text unchanged.

### C1-08 — Learn index promises an ending "button"; part pages end with plain text links — **low**
- **Surface:** Learn index / part page. **Severity:** low.
- **Evidence:** `src/pages/learn/index.astro:25`: "Each page ends with a button that puts that part in front of you in the simulator." — but `[slug].astro:109-122` renders "Try it" as ordinary inline links (see `part-escape-wheel-390x844.png`). Copy/behaviour mismatch; also the primary action of the page is visually the weakest element on it.
- **Cited:** Impeccable critique H4 Consistency/standards; UI UX Pro Max Cat 4 (style consistency: primary action styled as such).
- **Proposed fix:** style the Try-it link(s) as buttons in `src/pages/learn/parts/[slug].astro` (a scoped `<style>` block is fine), or correct the sentence in `src/pages/learn/index.astro` — styling is preferred; note the no-copy-rewrite constraint (styling needs no copy change).
- **Disposition:** Fixed — Try-it links styled as 44px bordered button links (preferred option; no copy change).

## Timeline (`src/pages/learn/timeline.astro`)

### C1-09 — Eleven entries, no in-page index; secondary anchors land on empty spans — **low**
- **Surface:** timeline. **Severity:** low.
- **Evidence:** `timeline-390x844.png` is a single 700-year scroll with no contents list or jump links; entries are `<section>`s (`timeline.astro:127`) reachable only by scrolling. Secondary per-part anchors are empty `<span id=…/>` (line 138) — a deep link from a part page lands on a zero-height span inside the previous entry's link row, not on a heading. Primary anchors are fine.
- **Cited:** UI UX Pro Max Cat 9 (Navigation — predictable, indexable structure); Impeccable critique H6 Recognition rather than recall.
- **Proposed fix:** add a compact date index at the top of `src/pages/learn/timeline.astro` linking to each primary anchor; keep secondary anchors as-is or move them onto the section. No new content needed.
- **Disposition:** Fixed — compact date index nav at top of timeline linking each primary anchor; secondary anchors unchanged.

## Simulator chrome (`src/ui/simulator.css` + tray/inspector/transport/help/onboarding/captions)

Desktop chrome is broadly sound (real buttons, `aria-pressed` states,
labelled Solo buttons, visible `:focus-visible` ring at
`simulator.css:3`, help dialog with labelled heading). The mobile layout
and several interaction details are not. Measured live at 390×844 unless
stated: `scrollWidth` vs `clientWidth` from the DOM, tap/tab behaviour via
synthesised touch + keyboard.

### C1-10 — Caption bar permanently covers the layer tabs — **high**
- **Surface:** simulator chrome (both viewports). **Severity:** high.
- **Evidence:** `simulator-1440x900.png` and `simulator-meshed-390x844.png`: the caption ("Mainspring barrel — drag it onto the plate." / "Power is waiting…") sits over the Mainplate/Gear-train tabs, hiding their labels. Cause: `.sim-captions` is `position:absolute; top:.5rem; left:.5rem; z-index:20` in the shell (`simulator.css:4`), and its anchor is `display:contents` in normal flow order before the layers mount (`mount-simulator.ts:100-103,137-139`), so "top-left of shell" = on top of the layer row (grid row 1). `pointer-events:none` keeps tabs clickable but their labels — and any focused tab's ring — are visually obscured. On mobile the caption stretches `left:.4rem;right:.4rem` (css:46) across the whole tab row.
- **Cited:** UI UX Pro Max Cat 1 (Focus Not Obscured) + Cat 5 (Layout/No overlap); Impeccable audit §4 Responsive + §1 (focus obscured by author content).
- **Proposed fix:** anchor captions inside the stage instead of the shell — append the caption anchor to the stage element in `src/ui/mount-simulator.ts` (or reserve a caption row above the stage in `simulator.css` grid) so they overlay the plate corner, never the layer controls.
- **Disposition:** Fixed — caption anchor mounted inside the stage; captions overlay the plate corner, layer tabs fully visible desktop+mobile.

### C1-11 — Mobile parts tray is a 3×-wide horizontal scroll; groups clipped with no affordance — **high**
- **Surface:** simulator tray, ≤899px. **Severity:** high.
- **Evidence:** measured `.sim-tray` at 390px: `scrollWidth 1118` vs `clientWidth 366`. `simulator-meshed-390x844.png`: "Power" and "Going train" columns are side-by-side giants; "Escapement" is cut to a lone "E" at the right edge. Cause: `.sim-tray { display:flex; flex-direction:row; overflow-x:auto }` with each group `flex:0 0 auto` (css:38-40) — six vertical groups laid out as six horizontal columns. No fade, shadow, or partial-item cue tells the user more exists off-screen right; vertical tray items (`min-width:8.5rem`) make each column tall, so the strip is both wide and tall.
- **Cited:** UI UX Pro Max Cat 5 (Horizontal Scroll — content must fit viewport / affordance required); Impeccable audit §4 Responsive (broken mobile layout).
- **Proposed fix:** in `simulator.css` mobile block, make the tray a single horizontally scrolling row of tray *items* (groups become inline headings or a wrapping 2-column grid), or a vertically stacked accordion-limited tray. Any fix must keep all 13 parts reachable without undiscoverable horizontal paging; add a right-edge fade/shadow if horizontal scroll remains.
- **Disposition:** Fixed — mobile tray is a 2-column grid (no horizontal scroll; measured scrollWidth==clientWidth 366 at 390px), all 13 parts reachable by vertical scroll.

### C1-12 — Mobile transport overflows horizontally; speed badge wraps into a column — **high**
- **Surface:** simulator transport, ≤899px. **Severity:** high.
- **Evidence:** measured `.sim-transport` at 390px: `scrollWidth 912` vs `clientWidth 366`. `simulator-390x844.png`: "Study speed · 10× slower" badge stacks vertically between Play and the presets; "Real time" is cut at the right edge and Fit view / Open help / Load example / Go home / status are entirely off-screen. Cause: `.sim-transport { flex-wrap:nowrap; overflow-x:auto }` (css:44) with nine controls in one row.
- **Cited:** UI UX Pro Max Cat 5 (no horizontal scroll) + Cat 9 (primary controls reachable); Impeccable audit §4 Responsive.
- **Proposed fix:** in `simulator.css` mobile block let `.sim-transport` wrap (`flex-wrap:wrap` — the desktop rule) with the badge on its own full-width row, and give transport buttons the C1-13 minimum size. Primary actions (Play/Pause, presets, Help) must be visible without scrolling the bar.
- **Disposition:** Fixed — mobile transport wraps, speed badge on its own full-width row; measured no overflow at 390px, all controls visible.

### C1-13 — Every simulator button is 21px tall (WCAG target-size floor is 24px; touch guidance 44px) — **high**
- **Surface:** simulator layers/transport/inspector buttons. **Severity:** high.
- **Evidence:** measured live (desktop and mobile): layer tabs, Solo buttons, Play, speed presets, mute, Fit/Help/Load/Go-home all **21px** bounding height, 13.3px font (`simulator.css` sets no button size; mobile transport padding is only `.3rem .55rem`, css:45). Solo buttons are 43px wide × 21px tall and sit ~6px apart. These are standalone controls, not inline-text exceptions.
- **Cited:** UI UX Pro Max Cat 2 (Target Size Minimum 24px web / 44pt touch; Touch Spacing ≥8px); Impeccable audit §4 (touch targets <44px).
- **Proposed fix:** in `src/ui/simulator.css` add `.sim-shell button { min-height:44px; min-width:24px; padding:.45rem .8rem }` (44px height preferred for touch; 24px is the hard WCAG floor) and keep ≥8px gaps in `.sim-layers`/`.sim-transport`. Re-check the shell grid rows after the size change.
- **Disposition:** Fixed — `.sim-shell button {min-height:44px; min-width:24px; padding:.45rem .8rem}`, inspector Learn-more link likewise, ≥8px gaps; measured 44px.

### C1-14 — Tapping a tray item places nothing (tap ≠ drag, tap ≠ Enter) — **high**
- **Surface:** simulator tray (touch/mouse). **Severity:** high.
- **Evidence:** live touch test at 390px: tapping the Mainspring-barrel tray item left 0 placed-parts buttons and only the caption "Mainspring barrel — drag it onto the plate." Cause: `tray.ts:85-89` — click handler fires only the Tier-1 encounter; placement happens on Enter/Space keydown (lines 78-84) or via the app's tray *drag* pointer wiring (`simulator-app.ts:1399` `onTrayPointerDown`). A tap that doesn't drag is indistinguishable from a dead button, and there is no `:active` pressed feedback in `simulator.css` to say otherwise. Keyboard users are fine (Enter places, focus moves to stage — `mount-simulator.ts:170-177`); touch users who tap — the most natural gesture — are not.
- **Cited:** UI UX Pro Max Cat 2 (no hover/drag-only reliance; tap feedback within 80–150ms); Impeccable critique H3 User control/H7 Flexibility.
- **Proposed fix:** in `src/ui/tray.ts` make click/tap place the part at plate centre (same `trayPlaceEdit` as the keydown path), keeping drag-to-position working; add a pressed state (`.sim-tray-item:active`) in `simulator.css`.
- **Disposition:** Fixed — tray click/tap places at plate centre via same `trayPlaceEdit`; drag placement suppresses the trailing click via `data-drag-placed`; `:active` pressed state added. Unit + e2e tests.

### C1-15 — Help dialog: `aria-modal` but Tab escapes to the page behind; focus not restored on close — **high**
- **Surface:** simulator help overlay. **Severity:** high.
- **Evidence:** live test: opening help focuses Close (`help.ts:166` ✓), but after 6 Tabs focus was **outside** the dialog (on the site "Home" link) while the modal was still open, and after Escape-close focus landed on "Home" too, not back on "Open help". Cause: `help.ts:153-156` handles only Escape; there is no Tab trap and `close()` (lines 168-173) never returns focus to the trigger. Background content stays interactive behind an `aria-modal="true"` dialog (line 85).
- **Cited:** UI UX Pro Max Cat 1 (Focus States — including inside modals; no keyboard traps *or* leaks); Impeccable audit §1 (keyboard navigation).
- **Proposed fix:** in `src/ui/help.ts` trap Tab/Shift+Tab within the dialog while open, and restore focus to the opening control on close (capture `document.activeElement` in `open()`). Same treatment should be checked for the confirm-replace bar (C1-21).
- **Disposition:** Fixed — help traps Tab/Shift+Tab inside dialog and restores focus to the opening control on close (Escape or Close). E2e test.

### C1-16 — Simulator tab order ≠ visual order (layers are visually first, tabbed fourth) — **medium**
- **Surface:** simulator chrome (keyboard). **Severity:** medium.
- **Evidence:** DOM append order in `mount-simulator.ts:100-139` is tray → stage → inspector → layers → transport, while the CSS grid presents layers (row 1) → tray/stage/inspector → transport. A keyboard user tabs through all 13 tray items and the inspector before ever reaching the layer tabs sitting at the top of the screen. Focus order should follow the visual layout the help overlay itself describes ("tab follows it there", `help.ts:117-118`).
- **Cited:** UI UX Pro Max Cat 1 (tab order aligned with visual order); Impeccable critique H4 Consistency.
- **Proposed fix:** reorder the appends in `src/ui/mount-simulator.ts` to layers → tray → stage → inspector → transport → onboarding (CSS grid placement is unchanged); add/adjust a keyboard-order e2e assertion in `tests/e2e` if one exists for this flow.
- **Disposition:** Fixed — DOM append order now layers → tray → stage → inspector → transport (grid placement unchanged). E2e DOM-order test.

### C1-17 — The plate canvas has no accessible name or text alternative — **medium**
- **Surface:** simulator stage. **Severity:** medium.
- **Evidence:** `simulator-app.ts:1334-1337` creates `<canvas data-sim-canvas>` with no `role`, `aria-label`, or fallback text; the focusable stage (`mount-simulator.ts:110-118`, `tabindex="-1"`) is a bare `<div>` with no label. Keyboard placement moves focus to this unlabelled stage. Mitigation exists (inspector text state, captions, transport status) — hence medium, not high — but nothing announces the plate itself or its contents as a whole.
- **Cited:** Impeccable audit §1 (alt text / ARIA for meaningful visuals); UI UX Pro Max Cat 1 (meaningful non-text content needs a text alternative) + Cat 10 (data exposed as text).
- **Proposed fix:** give the stage/canvas `role="img"` with an `aria-label` summarising the plate (e.g. "Movement plate: 2 parts placed, barrel meshed with centre wheel") updated on selection/mesh changes — in `src/ui/simulator-app.ts` where the canvas is created, driven from the same session state the inspector uses.
- **Disposition:** Fixed — stage is `role="img"` with live-updated aria-label (parts placed, mesh count, conflict, selection) from session state in simulator-app; canvases aria-hidden.

### C1-18 — Mobile inspector is height-clipped; action buttons run together — **medium**
- **Surface:** simulator inspector, ≤899px. **Severity:** medium.
- **Evidence:** `simulator-meshed-390x844.png`: the inspector's gold top-border strikes through the "Meshed, waiting for the escapement" line (content scrolled inside the box, heading gone), and Duplicate / Remove / "Learn more" are jammed edge-to-edge with no gap. Cause: `.sim-inspector { max-height:8.5rem; overflow-y:auto }` (css:42) plus an unclassed actions container in `inspector.ts:164-172` with no flex gap.
- **Cited:** UI UX Pro Max Cat 5 (content not clipped by its own container) + Cat 2 (touch spacing); Impeccable audit §4 Responsive.
- **Proposed fix:** in `simulator.css` raise/remove the mobile inspector `max-height` (or make the whole inspector page-scroll instead of internally scrolled), give the actions row `display:flex; gap:.5rem; flex-wrap:wrap` via a class in `src/ui/inspector.ts`, and ensure the selected part's State line is fully visible without inner scrolling.
- **Disposition:** Fixed — mobile inspector max-height/overflow removed; `.sim-inspector-actions` flex wrap with .5rem gap.

### C1-19 — Canvas state (in-tolerance / conflict) is colour-and-pulse only — **medium**
- **Surface:** simulator plate rendering. **Severity:** medium.
- **Evidence:** help overlay legend (`help.ts:122-124`): "green and brighter means in tolerance · a pulsing red loop means remove one link in it · a lit path means power is flowing." Hue + brightness + pulse are the only carriers; red/green is the classic colour-vision failure pair, and "brighter" vanishes for low-vision users. The legend's own words mitigate for readers of the help text, and the inspector states mesh state in words — but at a glance on the plate there is no shape/icon/text redundancy.
- **Cited:** UI UX Pro Max Cat 10 (colour alone never conveys meaning; pair with icon/shape/label) + Cat 1 (Color Only); Impeccable audit §1.
- **Proposed fix:** add a redundant cue in the renderer/overlay for the two states (e.g. mesh tick/check glyph at a contact, dashed vs solid conflict loop) — presentation-layer work in `src/ui/simulator-app.ts` overlay drawing only (in-tolerance/conflict presentation logic, e.g. `MagnetWindow` at `simulator-app.ts:202`; overlay canvas at `simulator-app.ts:1338`) — no `src/sim/**` edits. Verified under a deuteranopia simulation and with reduced-motion (pulse must have a static equivalent). Do not change simulation behaviour.
- **Disposition:** Fixed (presentation only, src/ui/simulator-app.ts) — check tick drawn at each meshed contact; conflicts redrawn dashed with × marks at link midpoints. No src/sim or render changes; static cues work under reduced-motion/deuteranopia. Help legend copy left as-is per copy doc (note).

### C1-20 — Captions auto-dismiss after 4s; transport status is `aria-live="off"` — **medium**
- **Surface:** simulator captions/transport SR experience. **Severity:** medium.
- **Evidence:** `captions.ts:322-330`: every caption (including first-encounter teaching text like "Mainspring barrel — drag it onto the plate.") is deleted after 4000ms. `transport.ts:95`: the beat/phase status span is `aria-live="off"`, so paused-phase changes ("Paused — locked") are never announced. A slow reader or SR user who arrives late gets silence where the only explanation of what just happened was.
- **Cited:** UI UX Pro Max Cat 8 (Feedback must persist/ be recoverable); Impeccable critique H1 Visibility of system status.
- **Proposed fix:** in `src/ui/captions.ts` keep the latest caption visible until replaced (drop the blind 4s delete, or extend and pause dismissal while focus/hover is inside the shell); in `src/ui/transport.ts` announce phase *changes* politely (live region on status text changes at pause/preset change, not per-beat).
- **Disposition:** Fixed — captions stay until replaced/dismissed (no 4s delete); transport announces phase/preset changes via a polite sr-only live region, beat readout stays aria-live="off".

### C1-21 — Confirm-replace bar focuses the destructive button first; no Escape path — **low**
- **Surface:** simulator (deep-link confirm). **Severity:** low.
- **Evidence:** `simulator-app.ts:778-813`: `role="alertdialog"` focuses `replaceBtn` ("Replace…") on open — the irreversible choice gets initial focus, so a reflexive Enter destroys the user's build. No Escape-to-cancel handler. (Credit: a confirm exists at all, and Keep is adjacent.)
- **Cited:** Impeccable critique H5 Error prevention; UI UX Pro Max Cat 8 (destructive-action confirmation defaults to the safe choice).
- **Proposed fix:** in `src/ui/simulator-app.ts` focus the Keep button on open and add Escape → keep, mirroring the help dialog's Escape handling.
- **Disposition:** Fixed — confirm-replace focuses Keep mine first; Escape cancels to keep.

### C1-22 — Onboarding "Dismiss" is unqualified; two polite live regions compete — **low**
- **Surface:** simulator onboarding/captions. **Severity:** low.
- **Evidence:** `onboarding.ts:79` sets `aria-label="Dismiss"` on a button whose visible text is also just "Dismiss" — in a button list it reads as dismissing *what*? The onboarding region is `aria-live="polite"` (line 73) at the same time as the caption region (`captions.ts:312`), so placement/mesh moments can double-announce.
- **Cited:** UI UX Pro Max Cat 1 (descriptive accessible names); Impeccable critique H6 Recognition rather than recall.
- **Proposed fix:** in `src/ui/onboarding.ts` label it "Dismiss tips" and consider `aria-live="off"` on the onboarding container (captions already cover announcements), keeping the text visible.
- **Disposition:** Fixed — dismiss button aria-label “Dismiss tips”; onboarding region aria-live="off" (captions announce).

## 404 (`src/pages/404.astro`)

### C1-23 — 404 omits the Timeline link the rest of the site offers; inconsistent `/learn` href — **low**
- **Surface:** 404. **Severity:** low.
- **Evidence:** `404-390x844.png` + `404.astro:11-17`: body links are Home · Learn · Simulator (no Timeline, though header/footer both carry it), and Learn points to `/learn` without the trailing slash used everywhere else (`/learn/`). A lost visitor's recovery set differs from the site's own nav.
- **Cited:** UI UX Pro Max Cat 9 (error recovery: predictable next steps); Impeccable critique H9 Error recovery.
- **Proposed fix:** in `src/pages/404.astro` add the Timeline link and normalise to `/learn/` (and consider matching the footer set exactly).
- **Disposition:** Fixed — 404 adds Timeline link, Learn href normalised to `/learn/` (e2e expectation updated).

## Inspiration: krillion.io — decisions for the fix cycle (not counted above)

Partner direction: use krillion.io as *visual inspiration* — deep layered
navy (`#050a14` → `#0d1830`/`#123048`/`#1b3050`), ice-white text
(`#e8f1ff`), muted blue-greys (`#a8bad2`, `#7d93b8`), ONE cyan accent
(`#4de3ff`) for eyebrows/links/active states, ONE warm accent (`#ff5d8f`)
for a single focal moment, VT323 pixel display type, terse lowercase
status lines, one centred focal artifact with vast negative space, chrome
receding. Mapped to Clockwork (no Krillion branding/assets):

- **K-1 (decision, medium) — Accent mapping.** Clockwork already has the
  warm-sparing-accent analogue: gold `#d9b26a` (9.2:1 on `#171410`) is
  used for headings, links-in-chrome, active layer/preset borders, and
  the inspector heading. Introducing BOTH krillion cyan *and* pink would
  create a second competing accent system. Recommended mapping for Task 3
  to resolve explicitly: keep gold as the single warm accent and reserve
  it for the "moment" (meshed/first-beat states, cf. C1-19/C1-20);
  optionally adopt krillion navy depth for the simulator plate background
  (the canvas grid is already navy in the screenshots) and cyan *only* if
  it replaces gold for links/active states wholesale (single-accent rule),
  which would also fix C1-02 by making the token global. Do not ship
  gold+cyan+pink together.
- **K-2 (decision, medium) — Cyan-as-text contrast is safe; muted steps need care.**
  Measured: `#4de3ff` on `#050a14` = **12.97:1**, on Clockwork's `#171410`
  = 12.02:1 — passes 4.5:1 for normal text with huge margin. `#e8f1ff`
  17.41:1, `#a8bad2` 10.02:1 safe. `#7d93b8` on `#0d1830` = 5.66:1 —
  passes AA for normal text but leaves little headroom over glows/panels;
  restrict `#7d93b8`-class greys to large/secondary text only. Pink
  `#ff5d8f` on navy = 6.81:1 (fine for large/focal text, and per K-1 it
  should stay out of Clockwork entirely).
- **K-3 (decision/blocker for the type treatment, medium) — Uppercase
  eyebrows conflict with the content gate.** `scripts/validate-content.mjs:8-9,100-108`
  fails any app copy >80% uppercase letters ("no ALL-CAPS app copy").
  Krillion-style wide-tracked uppercase eyebrows therefore **cannot** be
  applied to part names/tier copy/captions without either (a) CSS
  `text-transform: uppercase` on non-gated chrome labels only (validate
  the gate: it checks copy strings, not CSS — but the *spirit* is a calm
  sentence-case tone; a CSS-only transform on 1-2 chrome eyebrows is a
  deliberate, recorded exception), or (b) skipping the eyebrow treatment.
  Task 3 must choose explicitly and record it; do not silently propose
  uppercase copy. Relatedly, VT323 is not bundled and the plan forbids
  new dependencies — Clockwork's self-hosted Silkscreen (32KB TTF,
  `BaseLayout.astro:29-34`) already provides the pixel-display voice;
  swapping in VT323 would need its own decision. Terse lowercase status
  lines ("descending…") map well onto existing captions ("Power is
  waiting…", `captions.ts`) without copy-gate issues — lowercase is the
  gate's native register.
- Applicable findings if the direction is adopted: C1-02 (tokenise one
  accent globally), C1-10/C1-19/C1-20 (status/caption presentation is the
  krillion "terse status + warm moment" surface), landing hero
  composition (single focal gear artifact + negative space already
  half-exists in `index.astro:10-29`).

## UI UX Pro Max category sweep (1→10, in priority order)

1. **Accessibility** — findings C1-04, C1-06, C1-07, C1-15, C1-16, C1-17, C1-19, C1-20, C1-22. Positives kept: skip link exists, sim `:focus-visible` ring, Solo/preset `aria-pressed`, labelled icon-ish buttons, axe clean.
2. **Touch & Interaction** — findings C1-01, C1-11, C1-12, C1-13, C1-14, C1-18.
3. **Performance** — checked, clean. Simulator chunk is a dynamic `import()` (`simulator.astro:51`) so Three.js isn't on the landing path; Silkscreen is one 32KB self-hosted TTF with `font-display: swap` (`BaseLayout.astro:29-34`); no raster images to lazy-load; hero gear animation is transform-only. Minor note, not a finding: TTF vs woff2 would shave a few KB.
4. **Style Selection** — finding C1-02; `detect` overused-font warning judged false positive (system-ui stack). Pixel/dark-demo aesthetic is consistent site-wide; krillion mapping decided in K-1.
5. **Layout & Responsive** — findings C1-03, C1-10, C1-11, C1-12, C1-18. Positives: no page-level horizontal scroll at 390px on any content page (measured `scrollWidth == clientWidth` everywhere except inside the sim's own scrollers).
6. **Typography & Color** — checked, clean. Body 16px/1.6; measured contrasts: off-white on bg 15.7:1, gold on bg 9.2:1, UA content-link blue ~7:1, tray sub-label (0.8 opacity blend) ~10.3:1. No text below 12px except sim button labels at 13.3px (covered by C1-13 sizing, not legibility).
7. **Animation** — checked, clean. Hero gears and caption typed-reveal both honour `prefers-reduced-motion` (`index.astro:132-137`, `simulator.css:8`, `captions.ts:318-319`). Escapement motion is user-initiated content (Play button, study speed default 0.1×) with a visible Pause — acceptable; the pulsing-alert half is C1-19.
8. **Forms & Feedback** — checked, clean (no form inputs exist anywhere; the only "submit" is the chunk-failure Retry, `simulator.astro:12-16`, which is a model recovery). Feedback failures are interaction findings C1-14/C1-20, not form findings.
9. **Navigation Patterns** — findings C1-05, C1-09, C1-23. Positives: deep links (`?train=example`, `?part=`) work and are handled (`simulator-app.ts` popstate), part pages have Previous/Next reading-order nav (`[slug].astro:155-170`), breadcrumbs back to Learn.
10. **Charts & Data** — checked, clean / n/a. There are no charts; the inspector's `<dl>` text rows are exactly the accessible text equivalent Cat 10 wants, and timeline data is prose with sources. Colour-alone risk lives on the canvas, filed as C1-19.

## Positive findings (protect these in Cycle 1 fixes)

- Axe AA clean on all five audited states; semantic landmarks, real
  `<button>`s, `aria-pressed`/`aria-current` used correctly inside the sim.
- Reduced-motion handled in all three places it matters (hero, captions).
- Keyboard placement path is genuinely thought through (Enter places →
  focus to stage for arrow-nudge → Space plays), help documents it.
- Chunk-load failure has a human recovery ("Reload the movement"), and
  every content page works with JS disabled/noscript messaging.
- Deep-link example train has a destructive-action confirm (fix its
  focus default per C1-21, keep the confirm itself).

## Self-review

- Every surface covered: landing/global ✓, Learn index ✓, part page ✓,
  timeline ✓, simulator chrome (layers/tray/stage/inspector/transport/
  help/onboarding/captions) ✓, 404 ✓, build gate ✓.
- Every finding carries severity, evidence (screenshot / file:line /
  live measurement), cited rule (skill + playbook/category), and a
  concrete fix naming the file to edit ✓.
- Counts above were recomputed from the IDs in this file ✓.
- No source files edited; only this findings file was created ✓.

## Cycle 1 verification (Task 4, independent verifier, 2026-12-25)

Gates: `validate:content` PASS · `npm run check` PASS (0 errors, 22 hints) ·
`npm test` PASS (199) · `test:e2e` PASS (13/13) · `test:a11y` PASS (5/5) ·
`test:visual` PASS (4/4). (a11y/visual needed the stale preview daemon
stopped between runs — `astro preview stop` — then passed; no gate failure.)

Screenshots: 14 PNGs re-shot into `docs/qa/ui-ux-audit/cycle-1/` (same
routes/viewports/naming as baseline, reduced-motion, meshed state asserted
via inspector text before capture) and eyeballed. Left uncommitted, same
rule as baseline (recorded here to survive `git clean`):

| File | sha256 |
|---|---|
| 404-1440x900.png | d8dd4dee01f8f3b70f8de99f09aa44841535a80315327feecda4ab3e5452584b |
| 404-390x844.png | 71b8e70e6c6c65beda0373dbc0e74b2ce510d2a164743092327cfdcd8ad9a39e |
| home-1440x900.png | 5b5ea8af43b4babac23c08588b6ad022a72652c558e87d7280b54c1f4b6da6d4 |
| home-390x844.png | f702b7ddafbe10236ffcfe7551057edd450ba112fb9e23a50db4516439bc22cc |
| learn-1440x900.png | 31ae6d7764633e7a2a9f428fe41bf5ee09144a4c689e81b6b0154c53f2e09ba8 |
| learn-390x844.png | 423ab77bc9cb1b692968cd91f4b137553b566729b8db7fb82672b5f3066e503f |
| part-escape-wheel-1440x900.png | e11897c1c560fa939b6247fa1119a1094b55e32770c37d4c79c89c2e0afb440e |
| part-escape-wheel-390x844.png | ad89d333e343de358020953b9f936eace15f534ed948dd439deeed5f82b0d67d |
| simulator-1440x900.png | 781e80d73c3218d320a9c0cf52de3d96f0af58dde361023c8d1a5f0da3d49fb0 |
| simulator-390x844.png | 82089be055aad41fccdaf668a028a8015c743b09bd747182a2abea83d739e17b |
| simulator-meshed-1440x900.png | e304069e8acab7147b00d9a1889b182c92d16d58d6b516b7bf9267a7e5bdf6b0 |
| simulator-meshed-390x844.png | 2d48d943f326847635f1bca058d730c679a460cbf2dc2146391e36ebb40d2a25 |
| timeline-1440x900.png | bfd05074bcc8ec77892f99ff8c4de77fddde868edd50caf731789127bbcf3105 |
| timeline-390x844.png | 30a1162aaa1e7750b7b761fa45718c5978f67afcfed6717af7aace1b64b446c4 |

Per-finding verification (live probes at 390×844 unless stated; e2e =
`tests/e2e/keyboard.spec.ts`/`deep-links.spec.ts`):

- C1-00 VERIFIED — `npm run check`: 0 errors (Result 71 files).
- C1-01 VERIFIED — header/footer nav links measured 44px tall (7/7).
- C1-02 VERIFIED — body links computed `rgb(217,178,106)` (gold) on home.
- C1-03 VERIFIED — mobile home shows "Load the example train" beside
  "Start with Learn" (screenshot `home-390x844.png`).
- C1-04 VERIFIED — first Tab = skip link; Enter → `activeElement` is
  `MAIN#main tabindex=-1`.
- C1-05 VERIFIED — `aria-current="page"` = Home on `/`, Learn on `/learn/`;
  underline+weight cue visible in shots.
- C1-06 VERIFIED — all 6 `aria-labelledby` ids resolve (`group-going-train`
  etc.), no spaces.
- C1-07 VERIFIED — part page labels "Source for {date} — Escape wheel" ×2;
  timeline "Source for {heading}".
- C1-08 VERIFIED — `.try-it-link` button-style, measured 60px tall ×2.
- C1-09 VERIFIED — timeline date index (11 anchor links) at top.
- C1-10 VERIFIED — caption inside stage top; caption∩layer-tab overlap =
  false; tabs fully labelled in both simulator shots.
- C1-11 VERIFIED — tray `scrollWidth==clientWidth` 366/366 at 390px;
  2-column grid, all groups visible by page scroll.
- C1-12 VERIFIED — transport 366/366; wraps, badge own row, all controls
  visible without horizontal scroll (`simulator-390x844.png`).
- C1-13 VERIFIED — min visible `.sim-shell button` height 44px (33 buttons,
  none <44px) at 390px.
- C1-14 VERIFIED — e2e tap/click test passes; own probe: click placed
  1 inspector item.
- C1-15 VERIFIED — own probe: 8 Tabs stay inside help dialog; Escape
  restores focus to "Open help". E2e test also passes.
- C1-16 VERIFIED — DOM order layers→tray→stage→inspector→transport
  (`compareDocumentPosition` all FOLLOWING); live tab sequence starts
  skip→nav→layer tabs→Solo→tray(13)→transport; focus ring on transport
  asserted by e2e (2px solid gold outline).
- C1-17 VERIFIED — stage `role="img"`, label "Movement plate: 2 parts
  placed, 1 mesh, selected Centre wheel"; caption live region outside
  the img (e2e); canvases `aria-hidden` (code).
- C1-18 VERIFIED — mobile inspector `scrollHeight==clientHeight` (517px,
  no inner scroll/clip); State line + Duplicate/Remove/Learn-more present
  in DOM text at 390px.
- C1-19 VERIFIED — white check tick at the meshed contact visible in
  `simulator-meshed-390x844.png` (shape cue, hue-independent); conflict
  dashed-loop + × marks verified by code inspection
  (`drawStateCues`, `simulator-app.ts` diff) — conflict state not
  reproduced visually in this pass.
- C1-20 VERIFIED — caption still present after 5s (no 4s delete); polite
  `aria-live` caption region; transport phase announced via sr-only
  polite region, beat readout stays `aria-live=off`.
- C1-21 VERIFIED — own probe: same-tab `?train=example` on 1-part build →
  focus lands on "Keep mine"; Escape dismisses bar, build intact (1 item).
- C1-22 VERIFIED — onboarding region live-probed `aria-live="off"`;
  dismiss button `aria-label="Dismiss tips"` (`onboarding.ts:81`, appended
  on the cold-visit mount path; queue-path tips route via captions).
- C1-23 VERIFIED — 404 body links Home · Learn(`/learn/`) · Timeline ·
  Simulator.

Review Focus: (a) keyboard path tray→canvas→inspector→transport logical
with visible focus; help trap/restore works. (b) 390px: ≥44px targets, no
overflow anywhere measured, tray/inspector reachable by page scroll.
(c) reduced-motion: `media` true, 0 running animations on home and
simulator; escapement stills readable. (d) colour-not-alone: mesh tick +
inspector words + stage label; gold is sole accent (no cyan/pink/VT323/
uppercase CSS added — grep clean). (e) presentation-only: `git diff
700fba1..HEAD` touches no `src/sim/**`, no `package.json` change; session
diff lines are read-only (label/cue drawing) plus the tray click-placement
presentation path.

Result: 24/24 VERIFIED, 0 FAILED.
