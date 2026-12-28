# Simulator Visual Overhaul — Design

Date: 2026-12-27
Status: Approved direction (2026-12-27): approach A (evolve the Night
Workbench in place) with approach C's stage-first framing borrowed where
it fits the existing shell. Approach B (full premium-atelier re-skin) was
considered and rejected: it would break the unified token system in
`DESIGN.md`, make landing/Learn/simulator three different products, and
put default-zoom legibility at risk. The human partner delegated the
remaining calls ("go ahead with what you believe is best… make BIG
changes"), so builder-settled details are marked as such below.

## Intent and why

The site base (landing, Learn, simulator shell, tests) is liked. The
simulation itself "needs work": rendered evidence
(`tests/visual/__snapshots__/example-train-default.png`,
`escapement-max-zoom.png`) shows cropped, flat mustard wheels occluding
their pinions at default framing, a grey-star escape wheel and a thin
pallet-fork bar at max zoom, overlay pitch-ring spaghetti, and chrome
that fights the plate (eight equal layer/Solo boxes, tray and inspector
both listing parts, misaligned inspector rows). Underneath, shaft
angles are stateless functions of sim time
(`computeShaftAngles`, `src/ui/simulator-app.ts`), so re-meshing
teleports wheels, and ungated trains — specified to spin down and stall
(audit B4) — sit still because `spinDownFactor` (`src/sim/session.ts`)
is never consumed by the app.

## Goals

1. The plate reads as a real movement at default framing and at
   escapement zoom: legible teeth, visible pinions, a machined plate
   instead of a blueprint grid, materials with depth inside the
   pixelation pass.
2. The chrome recedes: one clear parts list, layers that read as
   layers, an inspector whose rows align, a transport that reads as an
   instrument. The stage becomes the hero at every viewport.
3. Motion is coherent: accumulated shaft angles (no teleport on
   re-mesh or eligibility change), visible spin-down-and-stall for
   powered-ungated trains, immediate freeze for locked/still shafts.
4. Nothing regresses: solver/clock/copy semantics, pinned strings,
   keyboard flows, axe-clean states, and the test suites stay green
   (visual baselines regenerated only where traced to this work).

## Non-goals and anti-goals

- No new identity: no second accent colour in chrome, no new fonts, no
  shadows-for-elevation, no site-wide reskin. (Anti-goal: a simulator
  that looks like a different product from Learn.)
- No solver semantics change: mesh rule, exact-rational ratios, states
  and coupling distances are untouched. Anti-goal: motion work that
  quietly changes what "running" means.
- No copy changes without the copy-doc process
  (`docs/superpowers/specs/2026-12-25-timepiece-copy.md` first).
- No persistence, accounts, or backend. No new dependencies.
- Failure if: default framing still crops the example train, meshing
  still teleports a wheel, or any gate (`validate:content`, `check`,
  `test`, `e2e`, `a11y`, `visual`) goes red unexplained.

## Constraints (from DESIGN.md and the repo)

- Tokens only in page/chrome styles (`--bg/--panel/--panel-deep/
  --border/--brass/--text/--muted/--faint`); canvas material colours
  live in the renderer and may evolve as materials, not as a second
  accent system.
- Every text pair ≥4.5:1 on its actual surface; targets ≥44px; 2px
  brass `:focus-visible`; `prefers-reduced-motion` honoured.
- DOM order (layers → tray → stage → inspector → transport), accessible
  names, deep-link contract (`?train=example`, `?part=`, `?speed=`),
  and keyboard paths are preserved unless a change is traced and
  covered by an updated e2e.
- Simulator chunk stays lazily loaded; landing/Learn ship no Three.js.

## Approaches considered

- **A. Evolve the Night Workbench in place (chosen).** Stage material/
  plate/framing pass, chrome restyle, overlay de-noising, accumulated
  motion. Lowest risk; preserves identity, tests and copy.
- **B. Premium atelier re-skin (rejected).** Serif display, photoreal
  PBR, Pixel/Clean toggle. Rejected for identity breakage and
  legibility risk (above).
- **C. Stage-first instrument layout (partially borrowed).** Full-bleed
  stage with floating rails. Rejected as a wholesale layout rewrite
  (tab order, mobile, mount composition churn); borrowed: stage-first
  hierarchy, caption moved off the escapement, camera framing that
  never crops, transport as a single instrument bar.

Evidence note: `ui-ux-pro-max` design-system searches returned two
verified-but-off-brief systems (slate/green developer palette; light
Liquid-Glass luxury). Both were rejected as misfits per that skill's
contract — there is no horology match in its database. Adopted from it
only the verified generic rules (dragging alternative, canvas text
alternative, 44px targets, visible focus, reduced motion), which the
repo already largely follows.

## The parts decided

### Stage and renderer (`src/render/`)

- Replace the `GridHelper` blueprint grid with a machined mainplate:
  deep aubergine-navy disc, one rim ring, concentric decorative rings
  as a single line-segments draw (static draw-call budget unchanged),
  subtle radial brushing via material roughness/env balance.
- Material families retuned for depth under `NoToneMapping` + pixelation:
  brass richer/warmer, steel lighter with cooler fill, blued pinion
  steel kept, ruby kept. Lighting rebalanced (key/fill/ambient/env)
  rather than adding lights.
- Pixelation base raised only if legibility evidence demands it; the
  zoom-adaptive curve (`pixelationScaleForZoom`) stays the mechanism.
  Any change to `PIXELATION_SCALE` requires updating the budget test
  with the rationale recorded. (Builder's call, evidence-driven.)
- Overlay de-noised: pitch circles no longer drawn for every element
  at all times. Full pitch rings show for the selected part, the
  dragged part, and escapement reach rings; meshed link lines and
  check-tick cues remain. Colour states keep their redundant shape/
  text cues.

### Motion (`src/sim/motion.ts`, new; app consumes it)

- A pure accumulated-angle integrator: state maps instance id → angle,
  plus previous escape-wheel total and per-shaft ungated elapsed sim
  time. `advanceMotion(state, instances, chain, escapeTotalRad,
  dtSimS)` returns the next angle map.
  - Running geared shafts: angle += Δescape × ratioToEscape (signed
    exact rational). Telescoping: frame partitioning does not change
    the result.
  - Powered-ungated shafts: angle advances with the escape-anchored
    component ratio scaled by the analytically averaged
    `spinDownFactor(elapsed)`, stalling as elapsed grows; elapsed
    resets when the shaft leaves the ungated state, and is driven by
    sim time, not wall time. Spin-down is B4-only (builder-check
    settlement, 2026-12-27): the escape wheel must be meshed in the
    component and the fork must not be gating it. B3 (no escape
    wheel: strain/shiver only) and B5 (fork engaged, balance absent:
    held at the pallets) hold still. A decreasing escape total
    (example-load clock reset) rebases with Δ=0.
  - Locked/still shafts and uncoupled fork/balance keep current
    behaviour (balance sinusoid, fork swing) layered on top in the app.
  - New instances start at their stored `shaftAngle`; removed
    instances are pruned; re-meshing never jumps a wheel by more than
    the escape advance since the last frame.
- The existing stateless `computeShaftAngles` is replaced by the
  integrator in `simulator-app.ts`; the headless harness keeps its
  analytic model (documented divergence: harness is a determinism
  probe from a fixed start, the app accumulates live edits).

### Chrome (`src/ui/`, mostly `simulator.css`)

- Layer bar becomes a segmented control; Solo toggles become small
  ghost attachments to their layer, not equal boxes.
- Tray items get a clear hover/active wash and stronger group
  hierarchy; sub-labels stay ≥4.5:1.
- Inspector rows become a real two-column grid (term/value), fixing the
  `dl` indentation seen in screenshots; the placed-parts list becomes
  compact rows with a selected indicator (shape + text, not colour
  alone). Both lists stay — tray lists types, inspector list selects
  instances; the duplication complaint is addressed by making their
  jobs visually distinct, not by deleting the keyboard path. (Builder's
  call.)
- Transport: Play/Pause is the one filled-brass primary; presets read
  as a segmented group; status/badge as a single quiet readout.
- Caption sits bottom-right of the stage cell (the empty plate quadrant
  at default framing, clear of barrel and escapement; bottom on
  mobile), keeping its live-region wiring and sibling-of-stage
  placement. Bottom placement became viable once the shell was capped
  to the viewport (next line); before the cap it hid below the fold.
  The desktop shell is capped to the viewport height
  (`clamp(30rem, 100dvh - 17.5rem, 58rem)`) so the stage, tray and
  transport are in view at load and the tray/inspector scroll
  internally.
- DOM order is now playback → layers → tray → stage → inspector →
  transport actions (a user-directed playback-bar move superseding the
  original no-DOM-change line). Accessible names and data attributes
  are unchanged; selectors already used by tests stay.

### Page (`src/pages/simulator.astro`)

- Keep the H1 and loading/failure states. Only spacing passes if the
  stage needs the room; pinned copy untouched.

## What's left to the builder

- Exact material/lighting values, ring radii/counts, and pixelation
  base (evidence-driven, verified by screenshot eyeball at default and
  max zoom, desktop and 390px).
- Component ratio computation inside `motion.ts` (mesh-graph BFS over
  element factors, reusing solver rules; no solver edit).
- Which visual baselines regenerate (only the two simulator shots,
  each traced to a named change here).

## Verification

`npm run validate:content && npm run check && npm test`, then
`test:e2e`, `test:a11y`, `test:visual` (updating only traced simulator
baselines, eyeballed before/after). New unit tests for `motion.ts`:
re-mesh continuity, ungated spin-down decay/stall, frame-partition
determinism for running shafts, prune/new-instance behaviour.
