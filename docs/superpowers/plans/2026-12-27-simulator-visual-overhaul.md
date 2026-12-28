# Simulator Visual Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the simulator stage, chrome, and motion so the plate reads as a real movement, the chrome recedes, and wheels never teleport — within the existing Night Workbench identity.

**Architecture:** A new pure-TS accumulated-motion integrator (`src/sim/motion.ts`) consumed by `simulator-app.ts`; renderer material/plate/lighting retune inside the existing Three.js pixelation pass; overlay de-noising; a `simulator.css` chrome pass with no DOM-order, name, or copy changes.

**Tech Stack:** Astro 7.5.3, TypeScript 6, Three.js 0.188, Vitest 5, Playwright 1.66 (e2e/visual/a11y).

**Spec:** `docs/superpowers/specs/2026-12-27-simulator-visual-overhaul-design.md`

## Global Constraints

- Tokens only in chrome styles; brass is the sole chrome accent; no new fonts, shadows-for-elevation, uppercase transforms, or dependencies.
- Every text pair ≥4.5:1 on its actual surface; targets ≥44px; 2px brass `:focus-visible`; `prefers-reduced-motion` honoured.
- Pinned copy strings unchanged (copy doc first for any change — this plan makes none).
- Solver semantics, mesh rule, coupling distances, deep-link contract, DOM order, accessible names, and `data-*` hooks unchanged.
- Static draw calls per frame stay 3 (plate disc + one line-segments decoration + pixelation quad); `MAX_DRAW_CALLS_PER_PART` stays 5; shadow maps stay disabled.
- Simulator chunk stays lazy; no Three.js on landing/Learn.

## Review Focus

- Paused at STUDY mid-beat, then re-meshed: wheel must hold its accumulated angle, not snap to the stateless-from-t=0 position.
- Partial chain (barrel→fourth, no escapement) at Play: train visibly spins, decays, stalls within ~3 sim-seconds; a still photo must not be the regression test — the unit test integrates `advanceMotion`.
- Balance removed mid-impulse: existing settle-to-lock event still fires; fork/balance overlay layering must not resurrect the removed balance.
- 390px mobile: caption at bottom-left must not cover the transport row or push the stage taller than the example train's fit.
- Keyboard-only build (tray Enter → arrows → Space): focus landing and stage label unchanged; CSS-only chrome changes must not move any focusable element.

---

### Task 1: Accumulated motion integrator

**Files:**
- Create: `src/sim/motion.ts`
- Test: `src/sim/__tests__/motion.test.ts`

**Interfaces:**
- Consumes: `chainState(instances)` → `ChainState` (already computed by callers); `spinDownFactor(simSecondsSinceUngated)` from `src/sim/session.ts`; `PART_BY_SLUG`, `meshPairs` from solver/data.
- Produces:
  - `createMotionState(): MotionState` where `MotionState = { angles: Map<string, number>; prevEscapeRad: number | null; ungatedElapsedS: Map<string, number> }`
  - `advanceMotion(state: MotionState, instances: Instance[], chain: ChainState, escapeTotalRad: number, dtSimS: number): Map<string, number>` (mutates and returns `state.angles`)
  - `componentRatios(instances: Instance[]): Map<string, Rational>` — signed ratio of each shaft's angular velocity to its component root's, mesh-graph BFS using the solver's wheel/pinion+plane+module rule.

- [ ] **Step 1: Write the failing tests**

```ts
test('running shafts telescope: angle = shaftAngle + escapeTotal × ratio (partition-independent)', () => {
  const a = createMotionState();
  for (const t of [0.3, 0.9, 1.7]) advanceMotion(a, train, chain, t, 0.1);
  const b = createMotionState();
  advanceMotion(b, train, chain, 1.7, 0.1);
  expect(a.angles.get('escape-wheel-1')).toBeCloseTo(b.angles.get('escape-wheel-1')!, 12);
});
test('re-mesh continuity: breaking then restoring the chain never jumps a wheel', () => {
  advanceMotion(state, fullTrain, fullChain, ESC, dt);
  const before = state.angles.get('centre-wheel-1');
  advanceMotion(state, brokenTrain, brokenChain, ESC, dt); // centre still/locked now
  expect(state.angles.get('centre-wheel-1')).toBe(before);
});
test('powered-ungated shaft spins, decays, and stalls (spinDownFactor consumed)', () => {
  // barrel→fourth without escape coupling; step dt=0.1 sim-s × 60
  expect(angle at 0.5s).not.toBe(0);
  expect(|Δangle| last 2s) < 0.02 × |Δangle| first 0.5s;
});
test('new instances start at shaftAngle; removed instances are pruned', () => { … });
```

Use `EXAMPLE_TRAIN` from `src/data/parts.ts` mapped to `Instance[]` with ids `<slug>-1`; build the ungated fixture by dropping the fork+balance from the train.

- [ ] **Step 2: Run to verify failure**

Run: `npx vitest run src/sim/__tests__/motion.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/sim/motion.ts`**

Pure TS, no DOM/Three imports (same rule as `clock.ts`/`escapement.ts`). Rules:
- Seed missing ids from `instance.shaftAngle`; prune ids not in instances; prune `ungatedElapsedS` likewise.
- `escapeDelta = prevEscapeRad === null ? 0 : escapeTotalRad - prevEscapeRad`; store new prev. Clamp negative dt to 0.
- Shaft `running` with `ratioToEscape`: `angle += escapeDelta × num/den`.
- Shaft `ungated`: `elapsed += dtSimS`; magnitude = `|escapeDelta| × canonicalSpeedRatio`, signed by `componentRatios` sign; canonical speed ratio = escape canonical period (5 s) ÷ this shaft's `canonicalPeriodS` (fallback 1 when undefined); multiply by `spinDownFactor(elapsedBeforeStep)`.
- `locked`/`still`: no change; clear ungated elapsed for non-ungated shafts.
- Balance/pallet-fork/hands are not integrated here (app layers them on); geared slugs only are advanced, others seeded-and-held.

- [ ] **Step 4: Run tests**

Run: `npx vitest run src/sim/__tests__/motion.test.ts src/sim/__tests__/determinism.test.ts`
Expected: PASS (determinism harness unchanged and still green).

- [ ] **Step 5: Commit**

```bash
git add src/sim/motion.ts src/sim/__tests__/motion.test.ts
git commit -m "feat(sim): accumulated shaft-motion integrator with ungated spin-down"
```

### Task 2: Wire accumulated motion into the app

**Files:**
- Modify: `src/ui/simulator-app.ts` (`computeShaftAngles` ~L601-657, render loop ~L1541-1588)
- Test: existing `src/ui/__tests__/simulator-app.test.ts` must stay green

**Interfaces:**
- Consumes: `createMotionState`, `advanceMotion` from Task 1; existing `escapeTotalRad` computation.
- Produces: `computeShaftAngles(session, clock, liveAmplitudeDeg, motion)` — same return type `Map<string, number>`; internally: call `advanceMotion` with the clock's sim-time delta since the last frame (`dtSimS`, 0 when paused), then layer balance (scaled sinusoid), coupled-fork swing, and coaxial hands (driver's accumulated angle) exactly as today.

- [ ] **Step 1: Run the existing app tests to see current state**

Run: `npx vitest run src/ui/__tests__/simulator-app.test.ts`
Expected: PASS before changes.

- [ ] **Step 2: Replace the stateless branch**

In `computeShaftAngles`, replace the `chain.eligible && running` stateless assignment and the `else inst.shaftAngle` fallback with: motion map angles for geared instances; balance/fork/hands layering unchanged. Hold one `MotionState` in `mountSimulatorApp` closure; reset it in `resetClockForExample`. Track `lastSimTimeS` beside the RAF loop to supply `dtSimS` (0 while paused).

- [ ] **Step 3: Run tests and typecheck**

Run: `npx vitest run src/ui/__tests__/simulator-app.test.ts && npx tsc --noEmit -p tsconfig.json`
Expected: PASS. If a test pinned stateless-from-t0 angles, update it to the accumulated expectation and note why in the commit body.

- [ ] **Step 4: Commit**

```bash
git add src/ui/simulator-app.ts
git commit -m "feat(simulator): consume accumulated motion; ungated trains spin down live"
```

### Task 3: Renderer — machined plate, material depth, pixelation legibility

**Files:**
- Modify: `src/render/renderer.ts` (`PIXELATION_SCALE` L52, `FAMILY_STYLE` L96-107, lights L281-287, plate/grid L308-324, static-draw comment L130)
- Test: `src/render/__tests__/geometry.test.ts:264` (pixelation pin), `budgets.test.ts` (static calls = 3)

**Interfaces:**
- Consumes: nothing new. Produces: same `RendererHandle` API; `STATIC_DRAW_CALLS_PER_FRAME` unchanged at 3.

- [ ] **Step 1: Update the failing pins first**

Set `PIXELATION_SCALE = 0.55` in renderer and `expect(PIXELATION_SCALE).toBe(0.55)` in geometry.test (screenshot evidence: teeth/pinions illegible at 0.4 default framing). Run to verify red, then implement.

- [ ] **Step 2: Plate pass**

Delete the `GridHelper`; add one `LineSegments` of concentric circles (radii 10/20/30/40/49 mm, 96 segments each, z just above plate), colour from the existing grid colours at low opacity, plus a rim ring mesh reusing the plate disc edge (torus flat, radius 51). Exactly one extra static draw is offset by removing the grid line draw — net static calls stay 3; update the L130 comment to "plate disc + plate rings + pixelation quad".

- [ ] **Step 3: Material/lighting retune**

`FAMILY_STYLE`: brass `#d9a84e` metalness .9 roughness .3; steel `#c7ccd6` .9/.28; pinion (blued steel) `#5f74c9` .85/.3; ruby unchanged; plate `#241d33` .45/.65 (deep aubergine); dial `#1a2340`; bridge `#aeb4c0`. Lights: ambient .3, key 1.9 warm, fill .65 cool; env panels unchanged. No shadow maps (budget test greps for them).

- [ ] **Step 4: Verify**

Run: `npx vitest run src/render/__tests__`
Expected: PASS. Then `npm run build` and eyeball `astro preview` screenshots at default + escapement zoom (capture via Playwright visual spec in Task 6).

- [ ] **Step 5: Commit**

```bash
git add src/render/renderer.ts src/render/__tests__/geometry.test.ts
git commit -m "feat(render): machined plate, deeper materials, legible pixelation base"
```

### Task 4: Overlay de-noising

**Files:**
- Modify: `src/render/overlay.ts` (`drawOverlay` pitch-circle block L118-124, snapshot interface L28-35)

**Interfaces:**
- Consumes: `OverlaySnapshot.selectedId` (already present).
- Produces: `OverlaySnapshot` gains optional `emphasisedIds?: ReadonlySet<string>` (selected + dragged ids from `simulator-app.ts` renderFrame). Pitch circles drawn only for emphasised instances and for the escape/pallet/balance reach rings; link lines for meshes/escapement unchanged.

- [ ] **Step 1: Implement**

In `drawOverlay`, gate the pitch-circle loop on `snap.emphasisedIds?.has(inst.id)`; when the set is absent, fall back to selected-only. In `simulator-app.ts` `renderFrame`, pass emphasised = selected ∪ grabbed/drag-ghost ids. Keep conflict/selection rendering byte-equivalent.

- [ ] **Step 2: Verify**

Run: `npx vitest run src/render && npm run build`
Expected: PASS; screenshot shows link lines without the ring thicket at default framing, full rings on the selected escape wheel at max zoom.

- [ ] **Step 3: Commit**

```bash
git add src/render/overlay.ts src/ui/simulator-app.ts
git commit -m "feat(render): pitch rings only for selected/dragged parts"
```

### Task 5: Chrome pass — layers, tray, inspector rows, transport, caption

**Files:**
- Modify: `src/ui/simulator.css` (whole file rewritten in place, same class names)
- Modify only if a class is missing: `src/ui/inspector.ts` (add `sim-inspector-row` class hooks if needed — no text/name changes)

**Interfaces:**
- Consumes: existing classes/DOM from `mount-simulator.ts`, `layers.ts`, `tray.ts`, `inspector.ts`, `transport.ts`.
- Produces: identical DOM; new visuals:
  - `.sim-layers`: segmented bar (shared border, dividers); `.sim-layer-tab--active` brass wash; `.sim-layer-solo` small ghost button attached after its tab, visually subordinate (smaller, muted until active).
  - `.sim-tray-item`: hover/active brass wash; group headings Silkscreen brass.
  - `.sim-inspector-rows`: CSS grid `dt`/`dd` two columns (term muted, value text, baseline aligned), fixing screenshot misalignment; `.sim-inspector-list-item[aria-current="true"]` brass left bar + tint.
  - `.sim-transport-play`: filled brass primary (`--brass` bg, `--panel-deep` text); presets share a segmented border group; `.sim-speed-preset--active` brass wash; badge/status quiet.
  - `.sim-captions`: bottom-left of the stage cell (`bottom: .5rem` in the caption anchor), max-width `min(24rem, 60%)`; mobile full-width bottom strip, never over the transport mount.
  - Stage frame: `.sim-stage` gets panel-deep background, 1px `--border`, `.375rem` radius, overflow hidden so wheels clip at the frame, not the page.

- [ ] **Step 1: Rewrite `simulator.css`**

Keep every existing class name and the 899px breakpoint structure; restyle values only. Verify each text colour pair against `--panel`/`--panel-deep` ≥4.5:1 by token table in `DESIGN.md`.

- [ ] **Step 2: Verify no selector used by tests was removed**

Run: `grep -o 'sim-[a-z-]*' tests/ src/ui/__tests__/ | sort -u` and confirm each appears in the new CSS or is a JS-toggled state class.

- [ ] **Step 3: Run gates**

Run: `npm run validate:content && npm run check && npm test`
Expected: PASS (visual suite excluded here; Task 6).

- [ ] **Step 4: Commit**

```bash
git add src/ui/simulator.css src/ui/inspector.ts
git commit -m "feat(simulator): stage-first chrome — segmented layers, aligned inspector, instrument transport"
```

### Task 6: Verification, visual baselines, screenshot review

**Files:**
- Modify: `tests/visual/__snapshots__/example-train-default.png`, `escapement-max-zoom.png` (only if diffs trace to Tasks 2–5)

- [ ] **Step 1: Full gates**

Run: `npm test && npm run test:e2e && npm run test:a11y`
Expected: all PASS, axe zero violations.

- [ ] **Step 2: Visual suite**

Run: `npm run build && npx playwright test --project=visual`
Expected: simulator baselines diff (traced to Tasks 3–5); landing/Learn baselines unchanged. Eyeball actuals (default framing whole train visible incl. pinions; escapement zoom fork/stones/jewel distinguishable) at 1440×900 and capture a 390×844 manual check via the e2e helpers.

- [ ] **Step 3: Update only the traced baselines, individually**

Run: `npx playwright test --project=visual -g "example-train" --update-snapshots` (and likewise escapement), then re-run the visual project to PASS. No blanket update.

- [ ] **Step 4: Commit**

```bash
git add tests/visual/__snapshots__/
git commit -m "test(visual): regenerate simulator baselines for overhaul (traced)"
```

## Self-review notes

- Spec coverage: stage (Task 3), overlay (Task 4), chrome (Task 5), motion (Tasks 1–2), verification (Task 6), page spacing: no change needed beyond CSS stage frame (Task 5) — h1/copy untouched per constraints.
- Review Focus items map to: Task 1 continuity/spin-down tests; Task 2 paused-dt handling; Task 5 mobile caption + focus-order preservation (DOM untouched).
- Type consistency: `advanceMotion(state, instances, chain, escapeTotalRad, dtSimS)` and `emphasisedIds` used identically in Tasks 1, 2, 4.

## Addendum (2026-12-27, post-implementation quality pass)

Tasks 1-6 above are complete. The following user-directed revisions
supersede parts of those tasks and are recorded here so the plan matches
the shipped simulator:

- **Pixelation base 0.55 → 0.85 with 4x MSAA** on the render target
  (Task 3 superseded in part): legibility at default framing won over
  chunk; the zoom curve still rises to 1.0. Test pin updated in
  `geometry.test.ts`.
- **Gear hub/rim detail and barrel drum:** merged hub disc + rim ring
  in `buildGearGeometry` (same draw calls), drum shrunk to 0.62 pitch
  radii in darker steel so great-wheel spokes read.
- **B3/B5 strain shiver** added to `motion.ts` (`heldElapsedS` +
  `strainOffsetRad`, app-layered): held ungated shafts oscillate by a
  bounded, ramped offset instead of sitting perfectly still.
- **Hands coaxial snap + session exemption**, **balance flick phase
  continuity** (`flickPhaseOffset`), and **lit power-path links**
  (`OverlaySnapshot.runningIds` / `powerFlowing`) landed as quality
  fixes beyond the original task list.
- **Playback bar moved above the layers row** (supersedes Task 5's
  DOM-unchanged constraint): `mountTransport` gained an optional
  `playbackMount`; DOM/tab order is now playback → layers → tray →
  stage → inspector → actions. Caption moved to bottom-right of the
  stage (later amended again in the design doc).
- **Live inspector amplitude:** the render loop syncs
  `session.amplitudeDeg` to the computed live amplitude (rounded-degree
  changes only) so the inspector decays in step with the balance
  instead of showing the stale flick value. Covered by an e2e test in
  `tests/e2e/flows.spec.ts`.
- **Drag-ghost angle continuity:** grabbing a running wheel captures
  its accumulated angle (`lastAngles` + `dragGhostAngle`) so the ghost
  does not snap back to the stored shaft angle in the hand.

Remaining known quality items (not in this plan's scope): timeline/
part-page dual texts (see post-merge audit), CI visual-environment
baseline failures (pre-existing infra), and reference-hardware perf
measurement (manual gate in the launch checklist).
