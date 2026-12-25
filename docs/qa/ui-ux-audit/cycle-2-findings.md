# Clockwork — UI/UX Audit, Cycle 2 Findings

> ⚠️ DEGRADED: single-context (delegated subagent run; Impeccable critique
> Assessments A+B run inline per `reference/critique.md` read-only path —
> no subagents dispatched, per controller instruction). `impeccable detect`
> run on `src/pages`+`src/layouts` (no findings) and on the live
> `/simulator` and `/` URLs (see C2-04; overused-font "arial" warning is
> the same false positive as Cycle 1 — stack is `system-ui,…`).
> Overlay injection / snapshot persistence skipped (delegated run).
> `impeccable context` not rerun (NO_PRODUCT_MD/incumbent already
> established in Cycle 1).

## Summary header

- **Total findings: 5** (C2-01 … C2-05)
- **By severity:** critical 0 · high 0 · medium 1 · low 4
- **By surface:** global chrome 1 · simulator chrome 4
- **Cycle-1 comparison:** 24 findings in Cycle 1 → 5 in Cycle 2. No Cycle-1
  finding recurs unchanged as a high; two Cycle-1 fixes are only partial in
  the live app (C1-19 conflict half → C2-02, C1-22 → C2-01) and one deferred
  Task-3 minor is confirmed real (→ C2-03), one verified-ok-with-caveat
  (→ C2-04). No new high-severity regressions from Cycle-1 fixes.
- **Impeccable audit health (overall):** Accessibility 3/4 · Performance 3/4 ·
  Theming 3/4 · Responsive Design 3/4 · Implementation Integrity 3/4 =
  **15/20 (Good)** — Cycle 1 was **10/20 (Acceptable)**; Δ +5, every
  dimension that scored 1–2 in Cycle 1 improved for the reason recorded
  under "Cycle-1 fixes verified good" below; no dimension regressed.
- **Impeccable critique heuristics (overall):** Visibility of status 3 ·
  Real-world match 3 · User control 3 · Consistency 3 · Error prevention 3 ·
  Recognition 3 · Flexibility 3 · Aesthetic/minimalist 3 · Error recovery 3 ·
  Help 3 = **30/40 (Good)** — Cycle 1 was **24/40 (Acceptable)**; Δ +6.
  No heuristic reaches 4: each 3 is held off 4 by a named C2 finding
  (status→C2-03, control→C2-01, help→C2-02, visibility/aesthetic→C2-05, …).
- **Gates:** this is an audit-only task; no gates were run as evidence
  (Task 4 verified all gates green on this tree). Build was re-run
  (`npm run build` PASS) to serve the audited `dist/`.
- **Method:** fresh `npm run build` + `astro preview` on 127.0.0.1:4321
  (server stopped after); every Cycle-2 screenshot eyeballed (14 surface
  shots + 3 probes); live Playwright/Chromium probes for the three
  mandated catch-ups and the two deferred Task-3 minors; WCAG contrast
  ratios computed from the exact token hex values (script below);
  `impeccable detect` as above; UI UX Pro Max searches run per category
  (see sweep at end). Temporary probe specs were used and deleted;
  no source files edited.

## Cycle-2 screenshots (uncommitted — preserved by this record)

17 PNGs in `docs/qa/ui-ux-audit/cycle-2-probes/` (14 surface shots at
390×844 and 1440×900, reduced-motion, meshed state via `?train=example`,
plus cold-visit, skip-link and square-loop probes). sha256 recorded so
they survive `git clean`:

| File | sha256 |
|---|---|
| cold-visit-1440x900.png | d1469101af3ebf6b8f5ef54bec3769071261be532ebb72dc44a77f78a6c3603c |
| cycle2-404-1440x900.png | d8dd4dee01f8f3b70f8de99f09aa44841535a80315327feecda4ab3e5452584b |
| cycle2-404-390x844.png | 71b8e70e6c6c65beda0373dbc0e74b2ce510d2a164743092327cfdcd8ad9a39e |
| cycle2-home-1440x900.png | e6d9cfa2efd9e320ff644619207ab8cf8af315ea8d15efc59a2e0b7fa81bf123 |
| cycle2-home-390x844.png | 7a709a2817ec9c1d5add9e1df46d833539e5bbaccecc0fe15f87388e399bceec |
| cycle2-learn-1440x900.png | 7d62951f1e3d4657a894ad68c873399bc8fff416392bfd5df0412e46e18e6915 |
| cycle2-learn-390x844.png | c9e283d0eadbcf8e54e1986d26c67d6e77aa9dea8b2e846e24c0e5742705bda6 |
| cycle2-part-escape-wheel-1440x900.png | d66b0860f4cc16edd1e21ced5c42e79fa391a93727f7d6cbb081caf2c70dd08a |
| cycle2-part-escape-wheel-390x844.png | 21ca04e97dcbe99e17d5411f0988d2b151988962b640f413f551e48bcc79742a |
| cycle2-simulator-1440x900.png | 781e80d73c3218d320a9c0cf52de3d96f0af58dde361023c8d1a5f0da3d49fb0 |
| cycle2-simulator-390x844.png | 82089be055aad41fccdaf668a028a8015c743b09bd747182a2abea83d739e17b |
| cycle2-simulator-meshed-1440x900.png | 5a1de2001a2f5ab81b9b0c0d6610de712453267c5720d6389ec744e4b0f362ef |
| cycle2-simulator-meshed-390x844.png | 274b0713117af82a9f1c64de61c975fadeababba362d3a094312e70c2317b50b |
| cycle2-timeline-1440x900.png | d3c9c636aa5dfca40887514b85274a3d6dee51f488ad5bfd90e49d39390dab49 |
| cycle2-timeline-390x844.png | ecf54d5b27bc87c89dccc7ec38385a8df37e19d6f6ac5846c1ec24a54da57355 |
| skip-link-landing-1440x900.png | 29467cd7044792a437cdf0c586c174156ae5d0599254fbaec7ace55529e0c96a |
| square-loop-1440x900.png | f8cce4b50c1968d727377f1d0ba80d46f9eb7880ea343d833ceb54eec46353fe |

Note: `cycle2-404-*` and `cycle2-simulator-*` (empty state) are
byte-identical to their Cycle-1 counterparts — those screens did not
change between the Cycle-1 verification shots and now.

## Mandated catch-ups (from Task 4 review)

### Catch-up 1 — C1-19 conflict cue: NOT reproducible in the shipped UI (→ C2-02)

The dashed-loop + × cue (`drawStateCues`, `src/ui/simulator-app.ts:894-940`)
could not be visually verified because **a conflict state cannot be
produced with the shipped part set at all**. Evidence, three ways:

1. **Enumeration.** Every geometrically possible mesh edge between
   canonical parts (all slug pairs × element pairs, plane-overlap and
   cross-kind rules from `src/sim/solver.ts:54-101`, run against the real
   `PART_DEFS` in a temporary Vitest probe, since deleted) joins
   *consecutive* canonical stages only: barrel↔centre (84T wheel pl0 ↔
   12T pinion pl0), centre↔third (80T pl1 ↔ 10T pl1), third↔fourth
   (60T pl2 ↔ 8T pl2), fourth↔escape (120T pl3 ↔ 10T pl3). The type
   graph is a path, and every edge factor depends only on the stage pair,
   so around any closed instance loop the forward crossings of each cut
   cancel the backward ones — the ratio product is always exactly 1 and
   `analyseComponent` (`solver.ts:185-202`) can never find an inconsistent
   edge. (The solver's conflict tests all use synthetic part defs —
   `solver.test.ts:121-144`, `solver-fuzz.test.ts:607-645` — precisely
   because canonical parts cannot conflict; `session.test.ts:329-350`
   even notes "no loop can close with canonical parts".)
2. **Random search.** 4,000 random meshed assemblies built from canonical
   slugs only (instances placed at exact mesh distances, duplicates
   allowed): **0 conflicts**.
3. **Live UI attempt.** Built a closed 4-loop through the real keyboard
   flow (Barrel1→Centre1→Barrel2→Centre2, 12 mm square, arrow-nudged):
   stage label "Movement plate: 4 parts placed, 4 meshes", inspector
   "Meshed, waiting for the escapement", check ticks visible at all four
   contacts in `square-loop-1440x900.png` — and no conflict, as the
   algebra requires. (Side-discovery: placing at an occupied centre is
   refused via `coincidenceRefused` with a caption, `captions.ts:292-293`
   — good error prevention, retained.)

So the meshed-contact tick half of C1-19 is visually verified live; the
dashed-loop + × half is correct-by-inspection code for a state the
shipped UI cannot reach. Filed as C2-02 (help copy promises it).

### Catch-up 2 — C1-22 cold visit: region verified, button ABSENT live (→ C2-01)

Fresh browser context (empty storage), `/simulator`, live DOM probe:

```json
{"regionExists":true,"regionLive":"off","regionText":"",
 "regionChildCount":0,"regionHidden":false,"dismissInDom":false,
 "dismissVisible":false,"captionText":"Mainspring barrel — drag it onto the plate.",
 "captionLive":"polite"}
```

`aria-live="off"` ✓ (no double-announce). But the "Dismiss tips" button
is **not in the live DOM**: the app always mounts with `coldVisit:false`
(`simulator-app.ts:1378`) and a caption queue (`mount-simulator.ts:151-154`),
so `show()` routes tips through the CaptionQueue and never appends
`dismissBtn` (`onboarding.ts:90-98`); the only append paths are the
queue-less branch and the `coldVisit` branch (`onboarding.ts:122-127`),
neither reachable in the shipped app. Cycle-1's verification ("appended
on the cold-visit mount path") verified a path the app never takes.
Screenshot: `cold-visit-1440x900.png`. Filed as C2-01.

### Catch-up 3 — numeric contrast ratios: all pass ≥4.5:1

Computed (WCAG relative-luminance formula) from token hexes in
`BaseLayout.astro:46-51`, `simulator.css`, and the renderer plate colour
(`src/render/renderer.ts:239`, scene background `0x17142b` — pre-existing,
not a Cycle-1 addition). Live computed styles confirmed:
gold `rgb(217,178,106)`, off-white `rgb(242,237,227)`, sim button
background `rgb(107,107,107)`.

| Pair | Ratio | Verdict |
|---|---:|---|
| gold `#d9b26a` on bg `#171410` | 9.20:1 | AAA |
| gold on help panel `#211c16` | 8.47:1 | AAA |
| gold on plate navy `#17142b` | 8.99:1 | AAA |
| off-white `#f2ede3` on `#171410` | 15.73:1 | AAA |
| off-white on `#211c16` | 14.49:1 | AAA |
| off-white on plate navy | 15.37:1 | AAA |
| bg-text `#171410` on gold (skip link / selection) | 9.20:1 | AAA |
| caption off-white on rgba(23,20,16,.82) over plate | ≈15.7:1 | AAA |
| tray sub-label (off-white @0.8 opacity ≈ `#c6c2b9`) on bg | 10.33:1 | AAA |
| sim button text off-white on UA grey `#6b6b6b` | **4.57:1** | AA pass, minimal headroom |

No text pair fails 4.5:1. The one marginal pair (sim button label,
4.57:1 at 13.3px) is recorded here rather than filed: it passes AA, and
the Cycle-1 44px sizing (not colour) was the defect. Cycle 1 introduced
**no new text colours** — the fix-commit diff contains only `#d9b26a`
and `#f2ede3` hexes (see Krillion judgement).

## Landing + global chrome (`src/layouts/BaseLayout.astro`)

### C2-04 — Skip-link landing focus is invisible; skip link grows on focus — **low**

- **Surface:** global. **Severity:** low. (Deferred Task-3 minor (b),
  confirmed real with a caveat.)
- **Evidence:** live keyboard probe on `/`: Tab focuses the skip link
  (gold bar, `rgb(217,178,106)` bg ✓); Enter moves focus to `MAIN#main`
  (`tabindex="-1"` ✓) but computed style of `main` on focus is
  `outline-style: none` (from `main:focus { outline: none }`,
  `BaseLayout.astro:102-104`) — screenshot
  `skip-link-landing-1440x900.png` shows no landing indicator. The
  standard defence ("the scroll position shows arrival") is weaker here
  because `main` is the whole page container: sighted keyboard users get
  no persistent cue of where focus sits until the next Tab. Separately,
  `impeccable detect` flags `hover-layout-shift` on the skip link itself:
  padding exists only in `:focus` (`BaseLayout.astro:92-101`), so the
  revealed link grows ~42px when focused (absolute-positioned, so no
  neighbours move — cosmetic, hence low).
- **Cited:** UI UX Pro Max Cat 1 (Focus States — "Don't: remove focus
  outline without replacement"; search.py "focus indicator visible
  keyboard" → ux-guidelines Focus States); Impeccable audit §1
  Accessibility (keyboard navigation / visible focus).
- **Proposed fix:** in `src/layouts/BaseLayout.astro` replace
  `main:focus { outline:none }` with a subtle non-layout-shifting cue
  (e.g. `main:focus { outline: 2px solid var(--gold); outline-offset:-2px }`
  or a top border), and give `.skip-link` its padding at rest (off-screen)
  so `:focus` only changes position/background. Also scope-check the
  `is:global` block while there (see verified-good note on breadth).
- **Disposition: Fixed.** `main:focus` now
  `outline: 2px solid var(--gold); outline-offset: -2px` (no layout
  shift); `.skip-link` padding/border-radius/font-weight moved to rest
  so `:focus` only changes position/background. E2E:
  `skip-link landing shows a visible focus indicator on main (C2-04)`
  (computed outline solid, non-zero width, `MAIN#main` focused).
- **Note (weakest contrast pair):** sim-button text 4.57:1 passes AA;
  no C2 fix naturally passed through that rule, so palette left
  unchanged (recorded per controller note, not churned).

## Simulator chrome

### C2-01 — Onboarding "Dismiss tips" button never renders in the live app — **medium**

- **Surface:** simulator onboarding (first visit). **Severity:** medium.
  Carry-over: C1-22 half-fixed (live region fixed; button unreachable).
- **Evidence:** Catch-up 2 probe above — fresh-context DOM:
  `.sim-onboarding` exists with `aria-live="off"` but `childElementCount 0`,
  and `.sim-onboarding-dismiss` absent from the document. Code path:
  `simulator-app.ts:1378` hardcodes `coldVisit:false`;
  `mount-simulator.ts:151-154` passes a queue; `onboarding.ts:90-98`
  `show()` with a queue pushes to `CaptionQueue` and never appends the
  button; the appends at `onboarding.ts:97,126` are in the queue-less /
  coldVisit branches only. Consequence: the labelled dismiss control
  C1-22 asked for does not exist for users; the first tip
  ("Mainspring barrel — drag it onto the plate.") rides in the caption
  slot and, since C1-20, stays until replaced — a user who wants the
  tips gone has no control, only the next event.
- **Cited:** UI UX Pro Max Cat 1 (descriptive accessible names must exist
  for the control they label) + Cat 8 (feedback must be dismissible/
  recoverable); Impeccable critique H3 User control and freedom.
- **Proposed fix:** in `src/ui/onboarding.ts` append `dismissBtn` in the
  queue branch too (or drop the queue special-case so the region always
  renders text + button while captions handle announcements), keeping
  `aria-label="Dismiss tips"` and `aria-live="off"`. Add an e2e assertion
  that a fresh `/simulator` visit contains a visible "Dismiss tips"
  button — the absence is exactly what unit-level checks missed.
- **Disposition: Fixed.** Rendering model **(a)** chosen explicitly:
  the queue branch now also appends `dismissBtn`, and the button's
  visible text is "Dismiss tips" (not a lone "Dismiss"), while the tip
  text itself stays only in the caption slot via `CaptionQueue` — so
  there is one rendering of the tip (no visual duplication) and the
  control exists beside what it dismisses. Model (b) (region renders
  text+button) was rejected because it would duplicate the caption text
  visually. `aria-live="off"` and `aria-label="Dismiss tips"` kept.
  Proven by e2e `cold visit shows a working Dismiss tips button on the
  queue path (C2-01)` (fresh `/simulator`, visible, click hides region).

### C2-02 — Help legend and caption machinery describe a conflict state users cannot reach — **low**

- **Surface:** simulator help overlay / captions. **Severity:** low.
  Catch-up 1 outcome; C1-19's conflict half.
- **Evidence:** Catch-up 1 (enumeration + 4,000-assembly search + live
  square loop). The help legend reads "a pulsing red loop means remove
  one link in it" (`src/ui/help.ts:122-123`), the renderer/caption paths
  for `locked`/conflict exist (`captions.ts:244-252`,
  `simulator-app.ts:914-938`), but with shipped parts no placement —
  keyboard, drag, tap or deep-link — can produce a solver conflict.
  The dashed-loop + × cue itself is correctly implemented for when
  conflicts exist (e.g. future custom parts), but today the legend
  teaches a signal that never appears, and Cycle-1's "VERIFIED by code
  inspection" could not be upgraded to a visual verification.
- **Cited:** Impeccable critique H6 Recognition rather than recall /
  H4 Consistency (help must describe the actual system); Impeccable audit
  §5 Implementation Integrity (misleading/dead UI text). UI UX Pro Max
  Cat 10 (colour-alone cues) is *satisfied* by the cue design itself —
  this finding is about reachability/copy, not the cue.
- **Proposed fix:** either (a) soften the legend in `src/ui/help.ts:123`
  via the copy-doc process so it no longer promises an unreachable state
  (keep the cue code as defence for future part sets), or (b) record a
  deliberate decision in the copy doc that the legend is forward-looking.
  Do not remove the cue drawing — it is correct and tested at solver level.
- **Disposition: Fixed (option a).** Copy doc §5 legend softened first
  (red-loop clause removed, rationale recorded there), then
  `src/ui/help.ts` legend matched. Cue drawing/caption code untouched.
  Algebra (lean evidence, not the deleted 4,000-assembly probe): shipped
  geared parts are a single chain — barrel 84T great wheel → centre
  12T pinion/80T wheel → third 10T/60T → fourth 8T/120T → escape 10T
  pinion (`src/data/parts.ts:27-75`), one shared module (`parts.ts:16`)
  with pinion planes staircasing to the driver's wheel plane
  (`parts.ts:36-64`). Solver edges need cross-kind + plane overlap +
  exact centre distance (`src/sim/solver.ts:54-101`, escape wheel itself
  excluded at `solver.ts:61-63`), so every possible edge is between
  consecutive stages with a factor depending only on the stage pair
  (`solver.ts:94`); around any closed loop forward/backward crossings
  of each cut cancel, product ≡ 1, and `analyseComponent`
  (`solver.ts:185-202`) can never find an inconsistent edge. Hence no
  shipped placement can conflict; the legend no longer promises one.

### C2-03 — Changing speed preset while paused is not announced — **low**

- **Surface:** simulator transport. **Severity:** low. Deferred Task-3
  minor (a), confirmed real.
- **Evidence:** live probe, paused state: initial live region "Paused",
  badge "Study speed · 10× slower", `aria-pressed` on Study. Clicking
  "Real time" while paused → badge updates to "Real time", pressed states
  update, but the polite live region stays "Paused". Clicking "Slow" →
  badge "Slow · 3× slower", live still "Paused". After Play, the same
  preset click announces "Real time" correctly. Cause:
  `transport.ts:127-131` — when paused the announcement is the visual
  status ("Paused…"), never the preset badge; and the dedup at
  `transport.ts:132-135` then swallows repeats. A sighted user sees the
  badge change; an SR user activating the preset button hears the
  pressed-state change on the button itself but not which speed
  (10× slower vs 3× slower vs real time) now applies when they press Play.
- **Cited:** UI UX Pro Max Cat 8 (feedback for state changes must be
  perceivable, not visual-only); Impeccable critique H1 Visibility of
  system status.
- **Proposed fix:** in `src/ui/transport.ts:127-131` announce
  `Paused — {badge}` (or badge alone) when the preset changes while
  paused, e.g. track preset separately in the announcement composition
  so a preset change while paused yields `"Paused · Real time"`.
- **Disposition: Fixed.** Paused announcement is now
  `{visualStatus} · {badge}` (e.g. "Paused · Real time"); dedup still
  applies to the composed string. E2E: `changing speed preset while
  paused announces the new speed (C2-03)`.

### C2-05 — Default camera frames part centres, so large wheels clip at the stage edge — **low**

- **Surface:** simulator stage framing (both viewports). **Severity:** low.
- **Evidence:** `cycle2-simulator-meshed-390x844.png` (example train,
  mobile): the fourth/escape wheels extend past the stage's bottom edge
  and are cut off; `square-loop-1440x900.png` shows the same at desktop
  when parts sit low in the frame. Cause: `defaultSimulatorCamera`
  (`simulator-app.ts:509-516`) frames `boundsOfPoints(EXAMPLE_TRAIN)` —
  centre points only, at 0.8 fill — ignoring pitch radii up to 15 mm
  (fourth wheel), and the on-edit refit (`simulator-app.ts:1561`) uses
  the same centres-only bounds. The framing choice is deliberate
  (legibility comment, lines 503-508: whole-plate fit occludes pinions)
  and Fit view (F) recovers the full build, hence low — but at first
  load on mobile the example train's far end is simply not visible.
- **Cited:** Impeccable audit §4 Responsive (content clipped by its own
  container at shipped sizes); Impeccable critique H1 Visibility of
  system status. UI UX Pro Max Cat 5 (Layout — content must fit).
- **Proposed fix:** in `src/ui/simulator-app.ts` expand the bounds used
  by `defaultSimulatorCamera`/`cameraForBounds` callers by each
  instance's max pitch radius (presentation-only camera change; keep the
  0.8-fill legibility intent by framing the gear-train area *including*
  radii rather than centres).
- **Disposition: Fixed.** New `boundsOfParts`/`maxPitchRadiusMm`
  (`src/ui/simulator-app.ts`) expands bounds by each part's max pitch
  radius (balance uses its rim radius); used by
  `defaultSimulatorCamera` (still 0.8 fill) and `fitAllCamera`.
  Presentation-only; e2e helper replica updated to match. Unit tests
  assert expanded centre/bounds (fourth wheel ±15mm) and Fit coverage.
  Visual baselines `example-train-default.png` and
  `escapement-max-zoom.png` regenerated for this + C2-01 (see report).

## Cycle-1 fixes verified good (re-audited live in Cycle 2)

Every C1 finding was re-checked against the fixed UI (live probes +
code + Cycle-2 screenshots). Status:

- **C1-00 VERIFIED GOOD** — build/check story unchanged (Task 4 gates;
  `npm run build` PASS this cycle).
- **C1-01 VERIFIED GOOD** — header/footer nav links measured min-height
  **44px** at 390×844 and 1440×900 on all six routes.
- **C1-02 VERIFIED GOOD** — body links compute `rgb(217,178,106)` on the
  part page; single gold accent everywhere. `is:global` breadth checked:
  no harmful leak found live — sim links keep off-white via the more
  specific `.sim-shell a` rule (`simulator.css:3`), `main` max-width is
  overridden on the simulator page (computed 1280px), inspector heading
  gold is the same accent. The remaining `is:global` caveat is only
  C2-04's `main:focus` rule living in that block.
- **C1-03 VERIFIED GOOD** — `cycle2-home-390x844.png`: "Load the example
  train" beside "Start with Learn" on mobile.
- **C1-04 VERIFIED GOOD (with C2-04 caveat)** — skip link reveals as a
  solid gold bar and Enter lands focus on `MAIN#main` (probe); only the
  landing indicator is missing (C2-04).
- **C1-05 VERIFIED GOOD** — `aria-current="page"` measured correct on
  `/` (Home), `/learn/` (Learn), part page (Learn), timeline
  (Timeline), `/simulator` (Simulator); underline+weight visible.
- **C1-06 VERIFIED GOOD** — all six Learn section `aria-labelledby` ids
  (`group-power` … `group-dial-and-hands`) resolve, no spaces.
- **C1-07 VERIFIED GOOD** — part page: "Source for Late 13th century —
  Escape wheel", "Source for c. 1754–1756 — Escape wheel"; timeline:
  "Source for {heading}" ×11.
- **C1-08 VERIFIED GOOD** — Try-it links render as bordered button-style
  links (Cycle-1 measurement 60px; unchanged code path).
- **C1-09 VERIFIED GOOD** — timeline date index (11 links) at top,
  visible in `cycle2-timeline-390x844.png`.
- **C1-10 VERIFIED GOOD** — caption renders inside the stage top;
  layer tabs fully visible in all simulator shots; caption is *not*
  inside the `role="img"` stage (probe: `captionInsideStage:false`).
- **C1-11 VERIFIED GOOD** — mobile tray 2-column grid; `scrollWidth ==
  clientWidth` 366/366 at 390px.
- **C1-12 VERIFIED GOOD** — mobile transport wraps, badge own row; no
  horizontal overflow in any measured container (all routes × both
  viewports `overflowX:false`).
- **C1-13 VERIFIED GOOD** — 29 visible `.sim-shell button`s at 390px,
  minimum height **44px**, none below.
- **C1-14 VERIFIED GOOD** — unchanged from Task 4 (e2e tap test +
  `:active` state in `simulator.css:30`); tray click exercised in the
  square-loop probe's inspector-list selection path.
- **C1-15 VERIFIED GOOD** — unchanged code (`help.ts` trap/restore,
  e2e-verified in Task 4); help legend text itself is C2-02's subject.
- **C1-16 VERIFIED GOOD** — DOM order layers→tray→stage→inspector→
  transport (e2e + live stage label probe consistent).
- **C1-17 VERIFIED GOOD** — stage `role="img"`, live label measured:
  "Movement plate: 7 parts placed, 4 meshes" (example) and
  "…4 parts placed, 4 meshes, selected Mainspring barrel" (square loop).
- **C1-18 VERIFIED GOOD** — mobile inspector unclipped (Cycle-1 shots +
  `cycle2-simulator-meshed-390x844.png` tray/inspector reachable by
  page scroll, actions gapped).
- **C1-19 VERIFIED GOOD in part; conflict half → C2-02** — check ticks
  visually verified live at every meshed contact (square-loop and
  example shots); dashed-loop + × cannot be produced (Catch-up 1).
- **C1-20 VERIFIED GOOD in part; paused-preset half → C2-03** — caption
  persists >4.5 s unchanged (probe); transport announces preset while
  playing; beat readout stays `aria-live="off"`.
- **C1-21 VERIFIED GOOD** — unchanged (keep-first focus + Escape);
  code re-read at `simulator-app.ts:779-813`.
- **C1-22 VERIFIED IN PART → C2-01** — `aria-live="off"` live ✓; the
  "Dismiss tips" button does not render in the shipped app (Catch-up 2).
- **C1-23 VERIFIED GOOD** — 404 body links measured
  `["/","/learn/","/learn/timeline/","/simulator"]`.

## Regressions

- **No new regressions** from Cycle-1 fixes were found: target sizes,
  tab order, overflow, gold-token theming and reduced-motion handling
  all re-measured clean (see verified-good list).
- Two Cycle-1 fixes are **incomplete in the live app** rather than
  regressed: C1-22's button (C2-01 — the fix landed on a code path the
  app never takes, and Cycle-1 verification accepted that path) and
  C1-19's conflict cue (C2-02 — correct code, unreachable state). Both
  are verification-scope lessons, not behaviour regressions.
- One detector-visible side effect of a Cycle-1 fix: the skip link's
  focus-only padding (C1-04 fix) triggers `impeccable detect`
  `hover-layout-shift` (folded into C2-04, low).

## Krillion direction — drift judgement

Cycle 1's Krillion mapping was applied **within the controller rulings**
(gold single accent; navy depth only where contrast-verified/replacing;
no uppercase eyebrows or CSS-uppercase on copy; no VT323/new deps):

- Patch audit of the Cycle-1 fix commits (`d05bc87^..d28be0f`, `src/`):
  the only hex colours introduced are `#d9b26a` (existing gold) and
  `#f2ede3` (existing off-white). No cyan `#4de3ff`, no pink `#ff5d8f`,
  no Krillion navy hexes added.
- `grep` of `src/` for `VT323`, `text-transform`, `uppercase`, eyebrow
  treatments: clean (one test-string false positive). Silkscreen
  retained as the pixel face.
- The navy present on screen (plate `#17142b`, `renderer.ts:239`) is
  pre-existing renderer depth, contrast-verified in Catch-up 3
  (gold 8.99:1, off-white 15.37:1 on it) — consistent with the ruling.
- **No drift found.** The one aesthetic note: `simulator.css` hard-codes
  `#d9b26a` in ~9 rules instead of a token (Theming 3/4 not 4) — same
  value, no competing accent.

## UI UX Pro Max category sweep (1→10, in priority order)

1. **Accessibility** — findings C2-01, C2-03, C2-04; contrast measured
   clean ≥4.5:1 everywhere (Catch-up 3 table). Positives kept: axe-clean
   states from Task 4, stage text alternative, help trap, 44px targets.
2. **Touch & Interaction** — checked, clean. All sim buttons ≥44px
   measured; tap-to-place works; 8px+ gaps in layers/transport/inspector
   actions. (Pro Max search "touch target size minimum" confirms the
   44px web practice applied.)
3. **Performance** — checked, clean. Unchanged architecture: dynamic
   `import()` for the simulator chunk, one 32KB self-hosted TTF with
   `font-display: swap`, no raster images; Cycle-1 CSS additions are
   static rules (no new animation loops).
4. **Style Selection** — checked, clean. Single gold accent, consistent
   pixel/dark-demo aesthetic; `detect` overused-font warning judged
   false positive (system-ui stack), same as Cycle 1.
5. **Layout & Responsive** — finding C2-05 (camera clipping). Otherwise
   clean: zero page-level horizontal overflow at 390×844 and 1440×900 on
   all six routes (live measurement); tray/inspector/transport reachable
   by page scroll on mobile.
6. **Typography & Color** — checked, clean. Body 16px/1.6; ratios in
   Catch-up 3 (gold 9.20:1, off-white 15.73:1 on bg). No `<12px` text;
   smallest live text is the 13.3px sim button label (paired with the
   44px target fix).
7. **Animation** — checked, clean. Hero gears, caption typed-reveal and
   conflict pulse all honour `prefers-reduced-motion`; Cycle-1
   screenshots taken under reduced-motion emulation show static,
   readable states. (The pulse half is unreachable today — C2-02.)
8. **Forms & Feedback** — finding C2-03 (paused preset announcement).
   No form inputs exist; feedback elsewhere is strong (captions persist,
   coincidence-refusal caption, stage text label).
9. **Navigation Patterns** — checked, clean. `aria-current` correct on
   all routes; timeline index; 404 recovery set matches site nav;
   deep links (`?train=example`, `?part=`) exercised by probes.
10. **Charts & Data** — checked, clean / n/a. No charts; inspector `<dl>`
    rows and the stage aria-label are the text equivalents; canvas
    state now has shape cues (ticks) independent of colour.

## Positive findings (protect these)

- The Cycle-1 interaction core — keyboard placement (Enter → stage →
  arrows → Space), tap-to-place, help trap/restore, safe-default
  confirm — all re-verified working live; the square-loop probe
  completed a full keyboard-only build with correct meshing.
- Axe AA clean (Task 4) plus the numeric contrast table above: every
  text pair ≥4.5:1, most ≥8:1.
- Honest error feedback: coincidence-refused placement explains itself
  via caption instead of silently failing.
- Single-accent discipline held through the Krillion pass: no second
  accent, no uppercase eyebrows, no new dependencies.

## Self-review

- Every surface covered: build gate (via Task 4 + rebuild) ✓,
  landing/global chrome ✓, Learn index ✓, part page ✓, timeline ✓,
  simulator chrome (layers/tray/stage/inspector/transport/help/
  onboarding/captions) ✓, 404 ✓.
- Scores comparable: same audit dimensions and critique heuristics as
  Cycle 1, both ≥ Cycle 1 (audit 10→15/20, critique 24→30/40), deltas
  explained per dimension above.
- Catch-ups actually closed with evidence: (1) conflict — attempted
  live, proven unreachable with shipped parts, filed C2-02 with proof;
  (2) cold visit — fresh-context live DOM probe, filed C2-01;
  (3) contrast — computed table, all ≥4.5:1. Deferred minors (a)/(b)
  probed live → C2-03 / C2-04.
- Every finding carries severity, evidence (screenshot / file:line /
  live measurement), cited rule (skill + playbook/category) and a
  concrete fix naming files ✓.
- Counts recomputed from IDs in this file: 5 findings (1 medium, 4 low) ✓.
- No source files edited in this task; only this findings file was
  created (probe specs and the Vitest probe were temporary and deleted;
  screenshots left uncommitted under `cycle-2-probes/` per the baseline
  rule) — `git status` clean of source changes ✓.

## Cycle 2 verification (Task 7, independent verifier, 2026-12-25)

> ⚠️ DEGRADED (scoring): single-context delegated run; no subagents
> dispatched. Impeccable scores were **not re-scored** post-fix — the
> recorded final scores are the Cycle-2 audit scores above (audit
> **15/20**, critique **30/40**, vs Cycle-1 10/20 and 24/40), measured
> on the Cycle-1-fixed tree before C2 fixes. All five C2 fixes are
> verified below, so the closing state is ≥ those scores; inventing a
> precise post-fix integer without a full independent critique pass
> would be false precision. `impeccable detect` re-run on
> `src/pages`+`src/layouts`: no findings (regex-only caveat as before).

Gates (full chain, in order): `validate:content` PASS ·
`npm run check` PASS (Result 71 files: 0 errors, 0 warnings, 22 hints) ·
`npm test` PASS (20 files, 200 tests) · `test:e2e` PASS (16/16, incl.
C2-01/C2-03/C2-04 tests) · `test:a11y` PASS (5/5, axe [] all states) ·
`test:visual` PASS (4/4). a11y/visual needed `astro preview stop`
between suites (known daemon quirk); preview server stopped after.

Screenshots: 14 PNGs re-shot into `docs/qa/ui-ux-audit/cycle-2/`
(same routes/viewports/naming as baseline; reduced-motion; full-page
except 404; meshed state via the `keyboard.spec.ts` flow —
Tab→Enter barrel, 48×ArrowLeft, Enter centre wheel, 48×ArrowRight —
with inspector text "Meshed, waiting for the escapement" asserted at
both viewports before capture). All 14 eyeballed. Left uncommitted;
sha256 recorded here to survive `git clean`:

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
| simulator-1440x900.png | a05685d87dd47a437682e96df2ab7d6338faebf52522d3e853aaf0f0bc705987 |
| simulator-390x844.png | 566637ff71de5bfffc783f243b840d6ec18c0eeaa594b68d1ad99456fd350e34 |
| simulator-meshed-1440x900.png | 807864ef8f0cd0c976f69e6dc2acb56bb00a4cbd5b3383aef99616f10570197e |
| simulator-meshed-390x844.png | 52daa0d0e759baad57017d41f4a89e461172c943211d41607638a27509390128 |
| timeline-1440x900.png | bfd05074bcc8ec77892f99ff8c4de77fddde868edd50caf731789127bbcf3105 |
| timeline-390x844.png | 30a1162aaa1e7750b7b761fa45718c5978f67afcfed6717af7aace1b64b446c4 |

Note: home/learn/part/timeline/404 hashes are byte-identical to the
Cycle-1 verification shots — C2 fixes did not change those screens'
paint (skip-link focus cue is focus-only). Simulator shots differ:
"Dismiss tips" button now renders (below transport).

Per-finding verification (live probes, both viewports unless stated):

- **C2-01 VERIFIED** — fresh `/simulator` visit: `.sim-onboarding-dismiss`
  exists, visible, text+aria-label "Dismiss tips", region
  `aria-live="off"`; click hides region (e2e C2-01 test also passes).
  Carried minor confirmed: button renders **below the fold** at both
  sizes (1440×900: rect y=1186 h=44, viewport 900; 390×844: y=1459,
  viewport 844) — pre-existing onboarding-row placement; recorded as
  known follow-up, not a C2-01 failure (control exists and works).
- **C2-02 VERIFIED** — live help legend reads "green and brighter means
  in tolerance · a lit path means power is flowing." (red-loop/conflict
  clause gone); cue-drawing code retained untouched. Copy doc §5
  softened in the same commit `f829a4c` as `help.ts` (wording matches;
  carried minor: one commit means history cannot show copy-doc
  precedence — process note only).
- **C2-03 VERIFIED** — paused on empty `/simulator`: live region starts
  "Paused · Study speed · 10× slower"; clicking "Real time" announces
  "Paused · Real time"; "Slow" announces "Paused · Slow · 3× slower"
  (both viewports; e2e C2-03 passes).
- **C2-04 VERIFIED** — first Tab = skip link; Enter lands on `MAIN#main`
  with computed outline `solid 2px rgb(217,178,106)` at both viewports
  (e2e C2-04 passes).
- **C2-05 VERIFIED** — example train (`?train=example`, stage label
  "Movement plate: 7 parts placed, 4 meshes") framed including pitch
  radii: full-page shots at 1440×900 show barrel and fourth wheel
  wholly inside the stage (viewport-only crops truncate below the fold
  — that is the screenshot crop, not stage clipping; pre-fix baseline
  clipped wheels at the stage's own right/bottom edges). At 390×844
  the train fits the stage width; the topmost escapement sits partly
  behind the in-stage caption box (pre-existing caption placement,
  not camera clipping). Visual baselines `example-train-default.png`
  + `escapement-max-zoom.png` regenerated in Task 6 pass unchanged.

Review Focus (all five re-checked live):

- (a) **Keyboard/focus PASS** — skip-link landing indicator verified
  (C2-04); DOM/tab order layers→tray→stage→inspector→transport (e2e);
  help trap: 8 Tabs stay inside dialog, Escape restores focus to
  "Open help"; transport focus ring asserted by e2e.
- (b) **390px PASS** — no horizontal overflow on any of the 7 routes
  (`scrollWidth==clientWidth` 390/390); tray/transport 366/366;
  36 visible shell buttons, min height 44px, none below; inspector
  not internally clipped (scrollHeight==clientHeight 504).
- (c) **Reduced motion PASS** — `prefers-reduced-motion: reduce`
  matched in all screenshot/probe contexts; 0 running animations on
  home and simulator; meshed stills readable (tick + wheels legible).
- (d) **Contrast/colour-not-alone PASS** — recomputed from token
  hexes: gold on bg 9.20:1, gold on help panel 8.47:1, gold on plate
  navy 8.99:1, off-white on bg 15.73:1, off-white on navy 15.37:1,
  bg-text on gold 9.20:1 (all AAA); weakest pair sim-button text
  off-white on UA grey `#6b6b6b` = **4.57:1** (AA pass, unchanged —
  deliberate non-change, see report). Meshed state carried by check
  tick (shape) + inspector words + stage aria-label, not hue alone.
- (e) **Presentation-only PASS** — `git diff b842053..HEAD`: no
  `src/sim/**`, no `package.json`/`package-lock.json` changes, no new
  dependencies; touches are BaseLayout (focus CSS), `src/ui`
  (onboarding/help/transport/camera), copy doc §5, tests, and the two
  traceable visual baselines. No VT323/cyan/pink/uppercase-CSS
  (grep-clean in Cycle 2; detect re-run clean on pages/layouts).

Carried minors disposition (verified current state, not fixed here):

1. Dismiss below fold at both shipped sizes — **still true** (above);
   known follow-up.
2. Copy doc + `help.ts` same commit `f829a4c` — confirmed via
   `git show --stat`; wording matches live legend.
3. `simulator-app.test.ts` default-centre test partly circular —
   confirmed: expects centre derived from `boundsOfParts(EXAMPLE_TRAIN)`
   itself (`simulator-app.test.ts:330-334`); the independent
   ±15mm fourth-wheel test below it is not circular. Follow-up only.
4. Visible "Dismiss tips" text absent from copy doc — confirmed:
   `grep` finds the string only in `src/ui/onboarding.ts:83-84`
   (visible text set in Task 6; aria-label pre-existing); copy doc has
   no entry. Follow-up only.

Result: **5/5 VERIFIED, 0 FAILED.** No source files edited in Task 7.
