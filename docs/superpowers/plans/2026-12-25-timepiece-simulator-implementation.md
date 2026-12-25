# Timepiece Simulator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Vercel-hosted static site from the design doc: prerendered landing + horology Learn pages, and a `/simulator` sandbox where users place compound movement parts across named Y layers and watch a backward-causality escapement-driven train run at STUDY/SLOW/REAL speeds, in the demos' pixelated-metal look.

**Architecture:** Astro (SSG) site with TypeScript; Learn/landing are prerendered HTML from a single content registry, `/simulator` is one lazy island. A **pure-TS sim core** (no Three.js/DOM imports) owns the mesh-graph solver, escapement phase kinematics, amplitude model and session edits; a Three.js renderer consumes immutable core snapshots; DOM UI (tray/layers/inspector/captions/transport) talks to the session store only. Captions JSON is generated at build from the same content records as the Learn pages.

**Tech Stack:** Astro + TypeScript (strict), Three.js pinned via lockfile (r188-generation APIs per find-skills-verified `threejs-fundamentals`; do not float majors), Vitest (headless core tests), WebAudio (generated sounds, no assets), Vercel (static project, `vercel.json` headers/cleanUrls), GitHub Actions CI mirroring local gates.

**Spec:** `docs/superpowers/specs/2026-12-25-timepiece-simulator-design.md` (read it with this plan; audits it folds in: `2026-12-25-timepiece-audit-horology.md`, `-audit-game-design.md`, `-audit-simulation-screens.md`, `-spec-review-overhaul.md`). Find-skills application (via `npx skills use`, **nothing installed**): `threejs-game-director` sequencing discipline (playable loop first, browser evidence at each gate) and `threejs-fundamentals` renderer patterns; materials approach per verified `threejs-materials-lighting` shortlist entry. Astro framework skill was rejected as a source (22.5K installs but 14★); Astro is chosen because the spec's prerender + content-collection contracts fit it, not on skill authority.

## Global Constraints

Exact values from the spec — every task implicitly includes these:

- Beat: 21,600 vph = 3 Hz = 6 beats/s; escape advances 12°/beat (15 club teeth); fork travel ≈10°; lift ≈52°.
- Canonical illustrative train: barrel great wheel 84T → centre pinion 12 → centre wheel 80T → third pinion 10 → third wheel 60T → fourth pinion 8 → fourth wheel 120T → escape pinion 10 → escape wheel 15T. Periods: barrel 7 h, centre 1 h, third 7.5 min, fourth 60 s, escape 5 s. Overall 5,040:1.
- Amplitude: peak-from-equilibrium; coupled-running 290°±10°, decay half-life 20 s ±5 s sim-time, flick clamp [0°,315°]; acceptance 290°±15° at 10 s after first beat.
- Coupling: (i) escape→pallet arbor 1.155R ±3% R; (ii) pallet→balance = forkLength + rollerJewelRadius ±0.15 mm (1 unit = 1 mm; tunable bands in spec).
- Mesh: equal module + centre distance = Σ pitch radii ±2% (tunable ±1–3%) + sub-plane overlap; grid step ≤ mesh tolerance invariant.
- Solver: signed exact-rational ratios; component runs iff every cycle's signed product = 1; barrels impose no rate; no "nearest fork" (two in tolerance ⇒ couples to neither).
- Speeds: presets only — STUDY 0.1× / SLOW ⅓× / REAL 1×, first Play defaults STUDY, badge text must match the multiplier.
- Caps: 64 placed parts (refusal caption); undo 50 snapshots; fixed-step 1/240 s, catch-up cap 100 ms/frame.
- Art: no shadow maps v1; pixelation = one target ≈0.4× device pixels nearest-upscaled, block clamp(round(devicePixelRatio),1,4) scaled by zoom; overlay rings in one 2D layer exempt from pixelation; caption min 16 CSS px, contrast ≥4.5:1, flash cap ≤3/s, WCAG 2.2 AA target.
- Cut from v1: redo, RGB glitch, finishing textures (stripes/perlage/bevels/black polish), slider between presets, hour hand/motion work, localStorage, backend/analytics/accounts.
- Governance: git + `main` production branch from Task 1; lockfile committed; OFL/verified-licence pixel font with licence file committed; no demo footage/frames on the site; CSP `default-src 'self'`; `?debug=1` readout dev/preview builds only.
- Domain: `<custom-domain-TBD>` from one config constant (`site.config.ts`); all links relative until chosen.
- **Tone/theme (human change request): calm and relaxing.** All app copy in sentence case — no ALL-CAPS headings, no exclamation-led state/milestone text (e.g. "Meshed — the teeth are talking now.", "It's ticking — this is where time is cut.", "Locked — this loop asks for two speeds at once."); warm plain verbs; headings soft warm gold, sub-copy off-white; pixel display font must have true lowercase + OFL licence (uppercase-only pixel fonts disqualified). Demo-quoted text in docs/audits is historical and exempt. Content validation fails on ALL-CAPS app copy (>80% uppercase in Tier lines/headings).

## Review Focus

The five spec-implied failure modes most likely to bite a user, each pinned by a test in its owning task:

1. **Grabbing a running train part silently stalls it** — user expects a caption naming the broken link and the remaining graph's new state (Task 7 tests; Task 11 manual check).
2. **Pixelation erases pinion/pallet teeth at default framing** — user expects interleaving teeth + pallet action distinguishable in STUDY at default zoom (Task 9 screenshot gate; overlay rings must survive at fit-all).
3. **A shared `?train=example` link destroys a build** — user expects Replace/Keep-mine confirmation on a non-empty plate, direct load only when empty (Task 11 tests).
4. **Odd-cycle / mismatched-module "meshes" that look engaged but must lock or refuse** — user expects red minimal-cycle pulse or "wrong pitch" hint, never silent averaging (Task 5 fixtures).
5. **Tab-hidden burst of ticks / unknown phase on return** — user expects auto-pause with badge and no catch-up replay (Task 6 clock tests; Task 12 manual check).

## File Structure

```
astro.config.mjs                  Site config; reads site.config.ts domain constant
site.config.ts                    <custom-domain-TBD> single source for canonical/OG URLs
vercel.json                       cleanUrls, cache headers, trailing-slash policy
package.json / package-lock.json  Pinned deps (three, astro, vitest); licence-checked font in public/fonts/
src/data/parts.ts                 PartDef registry + EXAMPLE_TRAIN placements (numbers authority)
src/data/types.ts                 PartDef, ElementDef, LayerId, Rational, Instance (shared types)
src/content/parts/*.md            13 LearnPage content files (frontmatter schema in src/content.config.ts)
src/content.config.ts             Astro content schema for parts collection
src/generated/captions.json       Build output (scripts/) — sim bundles this only, never longform prose
scripts/build-captions.mjs        Content -> captions.json + Learn data join
scripts/validate-content.mjs      Build gates (slug parity, sourceUrl, Tier-1 ≤7 words, no ALL-CAPS app copy, deep links, anchors)
src/pages/index.astro             S1 landing
src/pages/learn/index.astro       S2 Learn index
src/pages/learn/parts/[slug].astro S3 part page (template §6.2)
src/pages/learn/timeline.astro    S4 timeline (anchors from content history items)
src/pages/simulator.astro         S5 shell HTML + lazy island bootstrap
src/pages/404.astro               Static branded 404
src/layouts/BaseLayout.astro      Shared head/meta/OG, caption font, landmarks
src/sim/types.ts                  Session, Instance, SolveResult, EscapementState
src/sim/solver.ts                 Mesh graph: exact-rational BFS from escapement seed, cycle check, B1–B10 solve
src/sim/escapement.ts             Phase kinematics: balanceAngleAt, escapeAngleForPhase, amplitudeAt, phaseAt
src/sim/clock.ts                  Fixed-step accumulator, pause/speed phase-fraction semantics
src/sim/session.ts                Edit transactions (place/grab/drop/remove/duplicate/clear/load/flick), undo, naming
src/sim/exampleTrain.ts           Canonical placements re-exported from EXAMPLE_TRAIN (data constant)
src/sim/__tests__/*.test.ts       Headless fixtures (solver, escapement, clock, session/B-matrix, determinism)
src/render/geometry.ts            Parametric gear/fork/bridge shapes from PartDef (cached per variant key)
src/render/renderer.ts            Three.js scene, ortho camera, materials, pixelation target, overlay sync contract
src/render/overlay.ts             2D pitch-ring/reach-ring/link drawing (exempt from pixelation)
src/ui/tray.ts                    Tray groups + sub-labels; keyboard placement path
src/ui/layers.ts                  Layer tabs, solo/eye, home-layer auto-switch, picking priority hookup
src/ui/inspector.ts               Instance panel (periods, amplitude, actions incl. Flick balance, Learn link new-tab)
src/ui/captions.ts                Caption queue (priority, tiers, aria-live), milestones, free-play prompts
src/ui/transport.ts               Play/Pause Space, presets+badge, mute, fit, Help, Load example, Home
src/ui/help.ts                    Shortcuts overlay (auto-pause/restore semantics, flick gesture, signal legend)
src/ui/audio.ts                   WebAudio: mesh click, tick/tock at drop→lock, lock thunk, first-beat chime
src/ui/simulator-app.ts           Island bootstrap: boot validation/deep links, loop, stores wiring, error states
src/ui/onboarding.ts              S8 3-beat first-run + one-line cold-visit variant
.github/workflows/ci.yml          validate:content + test + build + astro check
```

Boundaries: `src/sim/**` imports nothing from `three`, DOM, or Astro. `src/render/**` imports sim types + three. `src/ui/**` imports sim + generated captions JSON; renderer receives snapshots via `simulator-app.ts` only. Learn pages import `src/data/parts.ts` + content collection — never sim internals beyond the shared registry data.

---

### Task 1: Repo, scaffold, governance baseline

**Files:**
- Create: `package.json`, `astro.config.mjs`, `site.config.ts`, `vercel.json`, `.github/workflows/ci.yml`, `public/fonts/` (OFL font + `OFL.txt`), `src/layouts/BaseLayout.astro`, `src/pages/index.astro` (placeholder), `src/pages/404.astro`

**Interfaces:**
- Consumes: nothing (greenfield; project folder currently holds only `docs/` + `demos/`)
- Produces: `site.config.ts` exporting `SITE_DOMAIN` (default `<custom-domain-TBD>`); npm scripts `dev`, `build`, `test`, `validate:content` (stub exit 0 until Task 3), `check`; vercel.json contracts below.

- [ ] **Step 1: Init git + scaffold pinned stack.** `git init`, `npm create astro@latest` non-interactive equivalent by hand-written package.json (astro, typescript, three pinned exact versions in lockfile via `npm install --save-exact`), Vitest devDependency. Record the three version chosen (r188-generation per fundamentals skill) in package.json; never float.
- [ ] **Step 2: Write failing build smoke test.** `src/smoke.test.ts` asserting `SITE_DOMAIN` is a string and BaseLayout renders in build output: run `npm run build`, assert `dist/index.html` contains `<title>`.
  Run: `npm run build` — Expected: FAIL (no pages yet) then PASS after Step 3.
- [ ] **Step 3: Minimal pages + configs.** Placeholder landing + branded 404; `vercel.json`: `cleanUrls: true`, headers — hashed `/_astro/` + `/assets/` `public, max-age=31536000, immutable`, HTML `max-age=0, must-revalidate`, CSP `default-src 'self'`; `site.config.ts` domain constant; OFL pixel font **with true lowercase** (sentence-case tone rule; uppercase-only pixel fonts disqualified) self-hosted with licence file.
- [ ] **Step 4: CI.** `.github/workflows/ci.yml`: `npm ci && npm run validate:content && npm test && npm run build && npx astro check`. Push triggers PR Preview on Vercel (git integration configured in Vercel dashboard — documented in README step, not automatable from repo).
- [ ] **Step 5: Verify + commit.** Run CI-equivalent locally green; `git add -A && git commit -m "scaffold astro site, vercel config, ci baseline"`. Also verify: fresh clone `npm ci && npm run build` reproduces `dist/`.

### Task 2: Part registry, types, canonical train data

**Files:**
- Create: `src/data/types.ts`, `src/data/parts.ts`, `src/sim/__tests__/parts.test.ts`

**Interfaces:**
- Consumes: spec Global Constraints values
- Produces (exact): `LayerId = 'mainplate'|'gear-train'|'bridges'|'dial-hands'`; `interface ElementDef { teeth:number; moduleMm:number; pitchRadiusMm:number; planeY:number }`; `interface PartDef { slug:string; geared:boolean; wheel?:ElementDef; pinion?:ElementDef; greatWheel?:ElementDef; clubTeeth?:boolean; homeLayer:LayerId; trayGroup:string; trayLabel:string; canonicalPeriodS?:number }`; `PART_DEFS: PartDef[]` (13 Learn slugs; `going-train` is LearnPage-only, **no** PartDef — see Task 3 mapping); `PART_BY_SLUG: Map<string,PartDef>`; `EXAMPLE_TRAIN: { slug:string; x:number; y:number }[]` placements at true mesh distances for the canonical set; sub-plane table is derived: `planeTable(): {slug:string; wheelPlaneY?:number; pinionPlaneY?:number}[]`.

- [ ] **Step 1: Write failing tests.** Assert: 12 placeable PartDefs (13 slugs minus `going-train`); canonical chain centre distances equal Σ pitch radii within 1e-9 for barrel→centre, centre→third, third→fourth, fourth→escape placements in `EXAMPLE_TRAIN`; module equal within each mating pair; sub-planes: wheel plane ≠ pinion plane per compound part.
- [ ] **Step 2: Run test, verify FAIL** (`PART_DEFS` missing).
- [ ] **Step 3: Implement registry.** Numbers exactly as Global Constraints; escape wheel `clubTeeth: true`, 15T; barrel `greatWheel` 84T, no pinion; bridges/dial/hands/mainplate `geared:false` with null/absent teeth fields. Compute EXAMPLE_TRAIN coordinates from pitch radii layout (deterministic constants, not solver output).
- [ ] **Step 4: Run tests PASS; commit** `add part registry and canonical train data`.

### Task 3: Learn content, captions build, validation gates

**Files:**
- Create: `src/content.config.ts`, `src/content/parts/*.md` (13 files), `scripts/build-captions.mjs`, `scripts/validate-content.mjs`, `src/sim/__tests__/content.test.ts` (schema-facing assertions via generated JSON)

**Interfaces:**
- Consumes: Task 2 `PART_DEFS` slugs
- Produces: content frontmatter schema `{ slug, name, tier1, tier2: string[], tier3, role, connections, inSimulator, history: {date,text,sourceUrl}[], seeAlso: string[] }`; generated `src/generated/captions.json` shaped `{ [slug]: { tier1:string; tier2:string[]; tier3:string } }`; `validate:content` npm script (exit 1 on any gate).

Content source: **`docs/superpowers/specs/2026-12-25-timepiece-copy.md`** is the canonical copy for every string in Tasks 3–4 and 10–11 (landing, Learn pages, timeline, captions, chrome, errors) — transcribe from it, do not paraphrase; its history `sourceUrl`s trace to Audit 3 §6.5 (verge late-13th-c; mainspring c.1430; fusee 15th c; hairspring 1675 disputed; minute hand late-17th c; jewels 1704; lever c.1754–1756; overcoil **1795**; synthetic ruby 1902; Incabloc 1934; silicon 2006 context) — do not re-research or redate. The copy doc was audited (ux-writing + antislop via find-skills); all 15 blocking items are folded in there — if this plan and the copy doc disagree on string text, the copy doc wins.

- [ ] **Step 1: Write failing validation test.** Fixture-driven: a temp content file missing `sourceUrl` ⇒ validator exits 1; Tier-1 of 8 words ⇒ exit 1; slug with PartDef missing ⇒ exit 1. (Test the script via child_process on fixture dirs.)
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement schema + 13 content files + build/validate scripts.** Gates: slug parity (LearnPage slugs ↔ content files; every PartDef slug has a LearnPage; `going-train` LearnPage-without-PartDef allowed), every history item has date+sourceUrl, Tier-1 ≤7 words, **no ALL-CAPS app copy** (Tier lines + headings fail if >80% uppercase letters — calm tone rule), every part page would have `?part=<slug>` link (checked in Task 4 output), timeline anchors referenced exist. Write all 13 files' Tier lines in sentence case per spec Theme & tone (e.g. "Pallet fork — cuts the power into beats", never shouting caps).
- [ ] **Step 4: Run gates + tests PASS; commit** `add learn content registry, captions build, validation gates`.

### Task 4: Landing + Learn pages

**Files:**
- Create: `src/pages/learn/index.astro`, `src/pages/learn/parts/[slug].astro`, `src/pages/learn/timeline.astro`; Modify: `src/pages/index.astro`, `src/layouts/BaseLayout.astro`

**Interfaces:**
- Consumes: Task 3 content + captions; Task 2 numbers (Key numbers block generated from PartDef — never hand-typed in MD)
- Produces: routes `/`, `/learn`, `/learn/parts/<slug>`, `/learn/timeline`; part template blocks 1–8 in spec order; Try-it links `/simulator?part=<slug>` (+ `?train=example&part=<slug>` on escapement pages); prev/next by reading order; sitemap entries for all slugs.

- [ ] **Step 1: Write failing build-output test.** `tests/site.test.ts` (node, reads `dist/` after build): assert `dist/learn/parts/pallet-fork/index.html` exists, contains `Try it` link with `?part=pallet-fork`, contains `1795` on hairspring page, landing contains both CTA hrefs `/simulator` and `/simulator?train=example`, 404 page exists at `dist/404.html`.
- [ ] **Step 2: Run build+test, verify FAIL.**
- [ ] **Step 3: Implement pages.** Landing hero: CSS/SVG-original animation or poster (no Three.js chunk, no demo frames — B11 IP rule) with calm copy: heading "Build a watch, piece by piece.", sub-copy "Place the parts, listen for the mesh, and watch the escapement cut time — at your own pace." (never "BUILD A WATCH" caps). BaseLayout: OG/canonical from `SITE_DOMAIN` constant, `lang`, landmarks, skip-link. Timeline entries link to part anchors.
- [ ] **Step 4: Build + test PASS; commit** `add landing and learn pages`.

### Task 5: Sim core — mesh-graph solver

**Files:**
- Create: `src/sim/types.ts`, `src/sim/solver.ts`, `src/sim/__tests__/solver.test.ts`

**Interfaces:**
- Consumes: Task 2 `PartDef`/`EXAMPLE_TRAIN`
- Produces (exact): `type Rational = { num:number; den:number }`; `interface Instance { id:string; slug:string; x:number; y:number; shaftAngle:number }`; `interface ShaftState { ratioToEscape?: Rational; periodS?: number; state:'running'|'locked'|'ungated'|'still'; inConflictCycle:boolean }`; `interface SolveResult { shafts: Map<string,ShaftState>; conflicts: string[][]; firstMissingLink?: string }`; `solveTrain(instances: Instance[], coupledEscapeId?: string): SolveResult`. Mesh rule inside solver: equal module + |centreDist − Σ pitch radii| ≤ 2% + sub-plane overlap (planeY intervals of mating elements); wheel↔pinion only; escape wheel meshes nothing (escapement coupling is Task 6's domain).

- [ ] **Step 1: Write failing tests** (names are the contract): `canonicalTrainPeriods` (centre 3600 s, fourth 60 s, escape 5 s, barrel 25200 s ±0 exact-rational), `wrongSpareStillRuns` (96T fourth spare ⇒ fourth implied 48 s, centre 2880 s, state running; corrected ratio direction per Task 5 worker finding — escape fixed 5 s/rev × 96/10), `oddCycleLocks` (3-cycle ⇒ minimal cycle returned, locked), `evenCompatibleCycleRuns` (product = 1 signed ⇒ running), `twoBarrelsInTreeRun` (no barrel-count lock), `moduleMismatchRefuses` (correct distance, wrong module ⇒ no mesh), `selfMeshRefused`, `disconnectedIslandsSolveIndependently`.
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement.** Nodes=shafts (instance ids), edges carry signed rational (teeth ratio, sign −1 per mesh). BFS seed = coupled escape shaft; propagate; cycle witnesses via DFS back-edges comparing implied vs assigned ratio — inconsistent ⇒ minimal cycle recorded, component locked. No floating point in ratio math (integer num/den reduced by gcd). `firstMissingLink`: walk power order from barrel island toward escape (B10 tie-break: gated-escape island else Barrel 1 island) naming first absent slug.
- [ ] **Step 4: Tests PASS; commit** `add exact-rational mesh solver`.

### Task 6: Sim core — escapement kinematics, amplitude, clock

**Files:**
- Create: `src/sim/escapement.ts`, `src/sim/clock.ts`, `src/sim/__tests__/escapement.test.ts`, `src/sim/__tests__/clock.test.ts`

**Interfaces:**
- Consumes: Task 5 shaft states (which component is escapement-seeded)
- Produces (exact): `ESCAPEMENT = { palletArborRatio: 1.155, palletDistanceTolPct: 3, balanceDistanceTolMm: 0.15, liftDeg: 52, beatRateS: 1/6 }`; `phaseAt(simTimeS:number): { beat:number; fraction:number; name:'LOCK'|'UNLOCK'|'IMPULSE'|'DROP' }`; `escapeAngleForBeat(fraction:number): number` (radians within beat: dwell 0 → unlock recoil −1.5° dip → impulse to +12°−drop → lock at 12°; exact segment fractions are builder constants in one exported table `PHASE_SEGMENTS`); `balanceAngleAt(simTimeS:number, phaseOffset:number): number` (analytic sinusoid, never dt-integrated); `amplitudeAt(state:{coupled:boolean; running:boolean}, flickAmpDeg:number, tSinceFlickS:number): number` (coupled-running holds 290°; else decay half-life 20 s; clamp [0,315]); `createClock(): SimClock` with `advance(wallDtS, speed): number` returning sim-seconds consumed, `pause()`, `resume()`, `setSpeed(mult)` preserving phase fraction, max catch-up 0.1 s, hidden-tab ⇒ paused flag.

- [ ] **Step 1: Write failing tests:** `escapeAdvances12DegPerBeat` (angle at fraction 0.999 vs next beat start diff = 12°±1e-9 rad), `tickFiresOnlyAtLanding` (event emitted exactly when crossing DROP end, not at impulse start), `pauseFreezesPhaseFraction` (advance-pause-resume ⇒ no skipped/doubled tick over 1000 beats), `speedChangePreservesPhase`, `catchUpCapDiscardsExcess`, `decayHalfLife20s`, `coupledHolds290`.
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement** piecewise phase curves from `PHASE_SEGMENTS` (LOCK/UNLOCK/IMPULSE/DROP fractions summing to 1; recoil segment negative slope). Clock: fixed-step accumulator step 1/240 s.
- [ ] **Step 4: Tests PASS; commit** `add escapement kinematics and sim clock`.

### Task 7: Sim core — session edits, coupling, B-matrix fixtures

**Files:**
- Create: `src/sim/session.ts`, `src/sim/__tests__/session.test.ts`, `src/sim/__tests__/bmatrix.test.ts`

**Interfaces:**
- Consumes: Tasks 2, 5, 6
- Produces (exact): `interface Session { instances: Instance[]; counters: Record<string,number>; selectedId?: string; activeLayer: LayerId; simTimeS:number; amplitudeDeg:number; phaseOffset:number; milestones: Set<string> }`; `type Edit = {kind:'place',slug,x,y} | {kind:'grab',id} | {kind:'drop',id,x,y} | {kind:'remove',id} | {kind:'duplicate',id} | {kind:'clear'} | {kind:'loadExample'} | {kind:'flick',deg} | {kind:'nudge',id,dx,dy}`; `applyEdit(s:Session, e:Edit): { session:Session; events: SimEvent[] }` (events: `meshed`, `unmeshed`, `locked`, `brokenChain`, `firstBeatEligible`…); `undo(s:Session): Session` (snapshot ≤50, no redo); `couplingState(instances): { coupled:boolean; palletOk:boolean; balanceOk:boolean; escapeId?:string; forkId?:string; balanceId?:number }` implementing B3 two-distance rule + neither-fork rule; `displayName(instance): string` (`Centre wheel 3`, counter never reused).

- [ ] **Step 1: Write failing tests:** B1–B10 fixtures by name (build JSON → applyEdit/solve → assert states per matrix incl. B4 spin-down timing in sim-seconds, B6 decay-no-tick, B10 neither-fork), `grabLiftsOutOfGraphImmediately`, `dropPhasePreservedModuloPitch`, `balanceRemovedMidImpulseSettlesToLock` (≤12° forward, no tick event), `undoRestoresGraphNotClock`, `counterNeverReused`, `exampleLoadFiresNoMilestones` (events contain no milestone events; user place+mesh does).
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement** transactional edits: snapshot pushed before place/move/remove/duplicate/clear/load; grab removes edges immediately and re-solves at next `solveTrain` call; coincident-shaft drop refused (event `coincidenceRefused`, position unchanged). Cap: place beyond 64 ⇒ event `plateFull`, session unchanged.
- [ ] **Step 4: Tests PASS; commit** `add session edits, coupling, b-matrix fixtures`.

### Task 8: Determinism probe + headless verification harness

**Files:**
- Create: `src/sim/__tests__/determinism.test.ts`; Modify: `scripts/validate-content.mjs` (no-op reference), `.github/workflows/ci.yml` (already runs tests)

**Interfaces:**
- Consumes: Tasks 5–7
- Produces: `runHeadless(build: Instance[], simSeconds:number, speedMult:number): { beatCount:number; finalPhase:number; shaftAngles: Map<string,number> }` in `src/sim/__tests__/harness.ts` (test-only export, not shipped in sim bundle).

- [ ] **Step 1: Write failing test:** canonical build fast-forwarded 60 sim-seconds twice ⇒ beatCount exactly 360 both runs, finalPhase equal within 1e-12, escape shaft total rotation = 12 turns ±1e-9.
- [ ] **Step 2: Run, verify FAIL/PASS-as-written** (may pass immediately if core is pure — then it becomes the regression gate; record that outcome in commit message).
- [ ] **Step 3: Implement harness** using only core APIs (fixed-step accumulator seeded identically).
- [ ] **Step 4: Tests PASS in CI; commit** `add headless determinism probe`.

### Task 9: Procedural geometry + Three.js renderer + pixelation

**Files:**
- Create: `src/render/geometry.ts`, `src/render/renderer.ts`, `src/render/overlay.ts`, `src/render/__tests__/geometry.test.ts`

**Interfaces:**
- Consumes: Task 2 `PartDef`; Task 5/7 snapshot shape (`Instance` + shaft angles)
- Produces (exact): `geometryKey(def:PartDef): string` (`${slug}:${teeth}:${moduleMm}`); `buildGearGeometry(el:ElementDef, opts:{club?:boolean; spokes:number}): THREE.BufferGeometry` (extruded shape, tooth gap straddles 0 rad, addendum clearance so mates interleave without overlap — geometry params from spec C5); `buildForkGeometry(): THREE.BufferGeometry` (pallet arms at ±30° layout from coupling constants, horns/guard pin/banking pins); `buildBalanceGeometry()` (rim, spokes, roller + impulse jewel, safety roller); `createRenderer(canvas:HTMLCanvasElement): { render(snap):void; setCamera(c:{cx:number;cy:number;zoom:number}):void; dispose():void; webglOK:boolean }`; overlay: `drawOverlay(ctx2d, snap, camera)` pitch circles/reach rings/link lines (2D canvas absolutely positioned over WebGL canvas, same CSS size, transform-synced).

Three.js discipline (find-skills, fundamentals r188): `WebGLRenderer` with explicit `setPixelRatio(1)` into the 0.4× target (pixelation owns scaling, not devicePixelRatio), `setAnimationLoop`, resize handler updating ortho frustum + target size, full `dispose()` of geometries/materials on teardown. Materials: `MeshStandardMaterial` metalness/roughness per part family (steel fork/escape, brass wheels, blued screws), environment via PMREM from a tiny generated gradient scene (no external HDR), **no shadowMap**. Pixelation: render scene to `WebGLRenderTarget` at 0.4× linear size, then fullscreen quad with `NearestFilter` upscale — one temp target, no post chain.

- [ ] **Step 1: Write failing geometry tests:** gear outer radius = pitchRadius + addendum(clearance), tooth count preserved in shape points count ≥ teeth×4, `geometryKey` stable & distinguishes module, club-tooth profile differs (lean angle >0), fork stones at ±30°±2° around line of centres in local space.
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement geometry builders** (pure math → `THREE.Shape` → `ExtrudeGeometry`, bevel small) with a module-level `Map<key, BufferGeometry>` cache; dispose clears cache.
- [ ] **Step 4: Geometry tests PASS.**
- [ ] **Step 5: Implement renderer** per above; ortho top-down camera, Y layers as real Z offsets (plate 0, gear-train sub-planes ±, bridges above, dial above bridges), ghost opacities applied per inactive layer (35/25/20%).
- [ ] **Step 6: Manual screenshot gate (browser evidence, game-director discipline):** run dev server, load example train in STUDY, capture at 1440×900 PR-preview-equivalent viewport; checklist: meshed pair teeth distinguishable, pallet stones + jewel distinguishable at max zoom, pitch rings visible at fit-all. Record screenshot path + checklist result in commit/PR. If illegible: adjust default framing/block per spec (legibility wins) before proceeding.
- [ ] **Step 7: Commit** `add procedural geometry, three renderer, pixelation pass`.

### Task 10: Simulator UI shell (tray, layers, transport, inspector, captions, audio, help)

**Files:**
- Create: `src/ui/tray.ts`, `src/ui/layers.ts`, `src/ui/transport.ts`, `src/ui/inspector.ts`, `src/ui/captions.ts`, `src/ui/audio.ts`, `src/ui/help.ts`, `src/ui/onboarding.ts`, `src/ui/__tests__/captions.test.ts`

**Interfaces:**
- Consumes: Task 7 `Session`/`applyEdit`/`displayName`; Task 3 `captions.json`; Task 9 overlay contract
- Produces (exact): `mountSimulator(root: HTMLElement, opts:{ session: Session; onEdit(e:Edit):void }): { destroy():void }` composed by Task 11; `CaptionQueue` class with `push({priority, tier, text})` implementing R8 single-slot/latest-wins + aria-live region; `playMeshClick()`, `playTick(alt:boolean, gain:number)`, `playLockThunk()`, `playFirstBeatChime()` in audio.ts (single `AudioContext` resumed only on first Play gesture; master mute persisted in-memory); tray items grouped with `trayLabel` sub-labels, keyboard place path (focus item → Enter places at plate centre → arrows nudge).

- [ ] **Step 1: Write failing tests:** caption queue priority (lock pre-empts tier1, dropped lower queue), tier suppression after 3 showings, audio graph creation deferred until first `playTick` after gesture (mock AudioContext), tray keyboard placement emits `place` edit at centre.
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement UI modules** per spec: layer tabs + solo/eye + home-layer auto-switch caption; transport presets STUDY/SLOW/REAL with matching badge text, Space play/pause, mute prominent; inspector (name/teeth/module/partners/implied-vs-canonical period via solver output, amplitude readout, Flick/Duplicate/Remove, Learn-more `target=_blank rel=noopener`); captions top-left, typed reveal first-encounter only, milestones (example-load suppression per B1); Help overlay with auto-pause/restore-unless-paused-inside rule; audio per spec cut order.
- [ ] **Step 4: Tests PASS; commit** `add simulator ui shell`.

### Task 11: Interaction wiring — drag, magnet, flick, deep links, app bootstrap

**Files:**
- Create: `src/ui/simulator-app.ts`; Modify: `src/pages/simulator.astro` (island mount point, loading state S11, noscript)

**Interfaces:**
- Consumes: Tasks 5–10
- Produces (exact): `bootSimulator(search: string): BootResult` where `BootResult = { start:'empty'|'example'|'confirm-replace'|'part-focused'; speedPreset:'study'|'slow'|'real' }` with allowlist validation; pointer handlers implementing: raycast onto active-layer plane (picking active-layer-first), grab-lifts-out (G1), drag ghost chip naming home layer, magnet-snap within tolerance (pitch rings brighten ≥2× tolerance, green+brightened in tolerance), rim-flick vs centre-move disambiguation (≥20° tangential from rim = flick), coincident-shaft spring-back winning over magnet, visibilitychange auto-pause.

- [ ] **Step 1: Write failing tests** (pure logic extracted from handlers): `parseBootParams` table (unknown train/speed/part ignored; `focus` without valid `part` inert; speed param wins next-Play only), `trainExampleOnNonEmptyRequiresConfirm`, `magnetToleranceWindow` (inside → snap target exact centre distance; outside → grid), `flickVsMove` classifier (rim+tangential≥20° ⇒ flick; centre ⇒ move).
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement** `simulator-app.ts` wiring Pointer Events → session edits → solver → renderer snapshot → overlay/UI refresh; loading state ("Loading the movement…") until first render; WebGL-failure static fallback (probe before renderer creation; Learn link, no retry loop); chunk-failure retry button.
- [ ] **Step 4: Tests PASS; manual browser check:** drag barrel→centre to magnet snap (click sound + pulse), pause mid-impulse at STUDY (phase label shows), flick balance at rim, `?part=pallet-fork` on empty and non-empty plates (never clears), `?train=example` on non-empty shows confirm. Record results in PR description.
- [ ] **Step 5: Commit** `wire simulator interaction, deep links, boot states`.

### Task 12: Responsive/mobile, error states, screenshot + perf verification

**Files:**
- Modify: `src/layouts/BaseLayout.astro`, `src/ui/*.ts` (breakpoint classes), `src/pages/simulator.astro`; Create: `docs/qa/launch-checklist.md`

**Interfaces:**
- Consumes: Tasks 4, 9–11
- Produces: <900px behaviour per spec (tray bottom strip, inspector bottom sheet collapsed, compact transport, landing CTA copy switch, Learn-first); `?debug=1` dev/preview-only readout (FPS p95, beat count, part count) stripped from production build (`import.meta.env.DEV || PREVIEW` guard); launch checklist doc.

- [ ] **Step 1: Write failing tests:** resize-preserves-build is a manual protocol (documented, below); `debugReadout` absent when `PROD` (build-output grep test).
- [ ] **Step 2: Run, verify FAIL.**
- [ ] **Step 3: Implement** breakpoint CSS/logic; live resize must not lose instances/phase (state is in session store, layout is CSS — assert by construction + manual check).
- [ ] **Step 4: Verification pass (browser evidence):** (a) screenshot checklist at 1440×900 default framing + escapement max-zoom, STUDY (from Task 9, re-run); (b) perf: example train at REAL, `?debug=1` p95 frame <16.7 ms on reference integrated-GPU laptop class; (c) mobile viewport pass (Learn usable, sim degraded-but-functional, no blocked content); (d) WebGL-disabled browser/profile shows fallback. Record all four in `docs/qa/launch-checklist.md` with date + commit SHA.
- [ ] **Step 5: Commit** `add responsive states, debug readout, launch checklist`.

### Task 13: Vercel production wiring + user-test protocol

**Files:**
- Modify: `vercel.json`, `site.config.ts` (domain when chosen), `README.md`; Create: `docs/qa/user-test-protocol.md`

**Interfaces:**
- Consumes: Tasks 1–12; CI green
- Produces: production project config recorded in README (Git integration, production branch `main`, preview Deployment Protection setting stated, first-deployment-is-production sequencing noted), user-test protocol doc.

- [ ] **Step 1: Config test.** Build-output grep: no `innerHTML` sinks for params (code review item in PR template), CSP header present in vercel.json, all internal links relative (grep `href="http` in dist Learn pages ⇒ only sourceUrl externals with `rel=noopener`).
- [ ] **Step 2: Run, verify FAIL/PASS accordingly; fix config.**
- [ ] **Step 3: Write `docs/qa/user-test-protocol.md`:** 3-of-4 first-time testers, unmoderated remote, mesh barrel→centre ≤3 min captions-only; fail = spec iteration note.
- [ ] **Step 4: Deploy production from `main`** (or previews-only if domain/GitHub not yet available — record which in README; `<custom-domain-TBD>` remains until human buys domain).
- [ ] **Step 5: Commit** `wire vercel production and user test protocol`.

---

## Self-review checklist (run before execution handoff)

1. **Spec coverage:** solver (T5) ↔ Topology/B2; escapement+coupling (T6/T7) ↔ B3/B4; B-matrix (T7) ↔ acceptance; example/milestones (T7/T10) ↔ B1; hands continuous (T9 geometry + T10 inspector caption) ↔ B5; accessibility (T10/T11) ↔ B7; verification (T8/T12) ↔ B8; deep links (T11) ↔ B9; schema/captions (T2/T3) ↔ B10; governance (T1/T13) ↔ B11; budgets (T9/T12) ↔ B12; screens/flows/Vercel (T1/T4/T11/T13) ↔ Audit 3; Learn (T3/T4) ↔ §6 spec. No § of the design doc lacks a task.
2. **Step scan:** every step names one checkable action with exact file/function/value; bodies only where tests don't determine the algorithm (solver cycle witness, phase segments table).
3. **Type consistency:** `Instance`, `PartDef`, `ElementDef`, `SolveResult`, `Session`, `Edit` defined once (T2/T5/T7) and referenced identically later (harness T8, renderer T9, UI T10–11).
4. **Review Focus:** each of the 5 lines maps to tests in T5 (cycle), T6 (clock), T7 (grab/edit), T9 (screenshot), T11 (deep-link confirm).
5. **Proportion:** plan carries signatures + assertions, not code bodies; length is justified by 13 independently-testable tasks across 4 subsystems, each committable alone.
