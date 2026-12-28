# Simulator Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the single-page simulator into a reusable simulator module that powers both the standalone sandbox (today's page, rebranded "Sandbox", free placement/interaction unchanged) and embedded isolated-part simulations inside learning content, and remove the sandbox's proactive teaching tips once the tutorial teaches the same mechanics.

**Architecture:** `src/ui/simulator-app.ts`'s existing mount becomes the module's public API: `mountSimulatorApp(root, opts)` gains a `mode: 'sandbox' | 'isolated'` config (part slug, initial placements/speed/camera, per-region chrome toggles, transport full/minimal/none, sound on/off, host-event callback) threaded through `mount-simulator.ts`'s chrome builders, so the sandbox page and an embedded part demo run the identical session/clock/solver/renderer code with different presentation. The standalone page moves to `/sandbox/` with `/simulator` kept as a same-content alias page (canonical `/sandbox/`) so every existing deep link — including query strings — keeps working locally and in production. Embedded mounts lazy-load the existing dynamic chunk on visibility, pause offscreen, and dispose on unmount; proactive tips (onboarding beats, tier-1 placement captions, milestone narration) are deleted only after the guided overview and part pages teach building-in-the-sandbox content, with diagnostic/state captions and the user-invoked help overlay retained.

**Tech Stack:** Astro 7.5.3 (static, `build.inlineStylesheets: 'never'`), TypeScript, Three.js 0.188 (single lazy chunk), Vitest 5, Playwright 1.66 (e2e/a11y/visual against `astro preview`), Vercel static hosting (`vercel.json`, CSP `default-src 'self'`, `frame-ancestors 'none'`).

**Spec:** `docs/superpowers/specs/2026-12-25-timepiece-simulator-design.md` (simulator design; captions/milestones §§ "Milestones", "Captions & learning staging", accessibility contract, budgets), `docs/superpowers/specs/2026-12-27-simulator-visual-overhaul-design.md` (deep-link contract line 69, lazy-chunk constraint line 72, motion), `docs/superpowers/plans/2026-12-25-timepiece-simulator-implementation.md`, `docs/superpowers/plans/2026-12-27-simulator-visual-overhaul.md`, `DESIGN.md` (constitution: widths, tokens, nav, simulator chrome), `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (copy-doc-first rule), `docs/superpowers/plans/2026-12-28-learn-guided-course-redesign.md` (post-2026-12-27; see "Newer plans" note below).

## Global Constraints

- Existing simulator semantics do not change: solver mesh rule and exact-rational ratios (`src/sim/solver.ts:206` `solveTrain`), clock fixed-step/determinism (`src/sim/clock.ts:15-17`, 1/240 s, 0.1 s catch-up cap), `MotionState`/`advanceMotion` (`src/sim/motion.ts:26,226`), escapement constants (`src/sim/escapement.ts`), session edit/undo rules (`src/sim/session.ts:674,805`). Nothing in `src/sim/` changes behaviour in any phase; Phase 1 may touch it only if a test proves a lifecycle seam is required there, and then with the B1–B10 fixture suite green.
- Deep-link contract preserved verbatim (`src/ui/simulator-app.ts:106-123` `parseBootParams`): `?train=example`, `?speed=study|slow|real`, `?part=<PartDef slug>`, `?focus=<slug>` (inert without valid `part`), `?debug=1` dev/preview only. `/simulator?...` URLs must keep working after the rebrand (alias page, Phase 2).
- Accessibility is a hard constraint: WCAG 2.2 AA per the 2026-12-25 spec; captions in `aria-live="polite"` single-slot queue; keyboard paths pinned by `tests/e2e/keyboard.spec.ts` (Tab→Enter place, arrows nudge, Space play, help traps Tab and restores focus) must stay green in every phase; ≥44px targets; 2px brass `:focus-visible`; `prefers-reduced-motion` disables typed reveal/beat flash and (new) prevents embed autoplay.
- Copy-doc-first: every changed UI string (nav label, page title/H1/meta, landing/404/search copy, tutorial additions, TRY_IT labels) is written into `docs/superpowers/specs/2026-12-25-timepiece-copy.md` and committed before the code string changes (repo rule, restated in the 2026-12-27 visual-overhaul spec line 53-54 and the guided-redesign plan line 16). Sentence case, British English, no new horology facts/dates/numbers beyond numbers already in the copy doc or derived from `PartDef` data.
- Design tokens only (`var(--bg/--panel/--panel-deep/--border/--brass/--text/--muted/--faint)` in page/chrome styles; canvas material colours stay in the renderer); one brass accent; no shadows; widths respected (80rem sandbox working width, 44rem read measure — embeds sit inside the read measure, Phase 4 task states their height rule).
- Lazy loading preserved and extended: landing/Learn pages ship no Three.js until an embed is about to be seen (visual-overhaul spec line 72). The simulator chunk stays a single dynamic-import chunk; embeds share it (browser-cached once per page).
- No persistence beyond the tab (no `localStorage`), no accounts/backend, no new dependencies (2026-12-25 spec session rule; guided-redesign plan line 19). Embed state is in-memory per mount, exactly like the sandbox session today.
- CSP: no inline scripts/styles in built output beyond what Astro already bundles externally; no iframes (`frame-ancestors 'none'` in `vercel.json:10` forbids framing `/simulator` anyway — embeds are same-page mounts, never iframes).

## Newer plans checked (post-2026-12-27) — what supersedes or touches this work

Listed `docs/superpowers/specs/` and `docs/superpowers/plans/` sorted by date. Post-2026-12-27 items and their bearing:

- `docs/superpowers/plans/2026-12-28-learn-guided-course-redesign.md` — restyles `/learn/guided/` (course home, grouped steps, `sessionStorage` progress). **Discrepancy found during audit:** its "current state" table (lines 37-39) describes a `PowerFlowStrip` component used by `guided/index.astro` and `guided/[step].astro`; on this branch's base (`origin/develop` @ `1bd9147`) no such component exists (`grep -rn PowerFlowStrip src/` → no hits; `src/components/` contains only `PartArticle.astro`), and the guided index already carries the progress script. Treat its Task 4 premise as stale against `develop`; this plan does not depend on the strip. Its preserved-route constraint (line 15: try-it deep links `/simulator?part=<slug>`, `?train=example` must survive) is honoured by the alias decision below.
- `docs/superpowers/specs/2026-12-28-timeline-spine-design.md` + `plans/2026-12-28-timeline-spine.md` — timeline presentation only; no simulator surface. No embed on timeline pages (Phase 4 justification).
- `docs/superpowers/plans/2026-12-28-timepieces-visual-overhaul-plan.md` — timepieces page visuals; no simulator surface. No embed on timepieces pages.
- `docs/superpowers/plans/2026-12-28-watch-model-encyclopedia-plan.md` — parallel encyclopedia workstream (other worktrees). Risk: concurrent edits to Learn templates/`PartArticle.astro`. Embed placement in Phase 4 is additive (a slot-free sibling block in the `[slug]`/`[step]` templates) to minimise merge conflict; coordinate before touching `PartArticle.astro` itself.
- `docs/qa/post-merge-audit-2026-12-27.md` — relevant lines: simulator deep-link contract held across lanes (line 15); captions build (`scripts/build-captions.mjs`) had no equality guard against Learn navigation order (lines 51-52). Phase 3's caption-pipeline changes must keep or restore that guard (see Phase 3, Task 3.3).

Nothing post-2026-12-27 supersedes the two simulator specs/plans; the visual-overhaul spec's constraints (deep-link contract, lazy chunk, no solver-semantics change) remain binding and are restated above.

## Approaches considered

**A. Evolve `mountSimulatorApp` into a configured module mount (chosen).** Add an options object to the existing mount (which already constructs session, clock, renderer, drag/camera, and chrome through `mountSimulator`), thread chrome toggles down, and add `isolated` mode = example-train placements + camera framed on a focus part + minimal transport + no tray/layers/inspector. Lowest churn: same 1,736-line app file, same tested helpers (`parseBootParams`, `bootSimulator`, camera/drag helpers are already pure exports), sandbox behaviour is the default path. Risk is concentrated in `simulator-app.ts` size, mitigated by doing extraction as behaviour-preserving moves with the full suite green at each step.

**B. New `src/simulator-module/` package wrapping a headless core.** Cleaner boundary on paper, but the current app interleaves session edits, drag, camera, boot params, and rendering in one closure; extracting a package is a rewrite of the interaction layer with the highest regression risk against the pinned keyboard/e2e contracts, for no user-visible benefit over A. Rejected.

**C. iframe embeds of `/simulator?part=…&embed=1`.** Rejected by platform facts: `vercel.json` sets `frame-ancestors 'none'` (same-origin framing refused), iframes would multiply full-page chromes and live regions, and Astro static hosting gives no query-preserving rewrite guarantee locally (see route decision). Same-page mounts are strictly better here.

## Current architecture (audited, file:line)

### Core (`src/sim/`, `src/data/`, `src/render/`)

- Types: `src/sim/types.ts` — `Rational{num,den}` :1, `Instance{id,slug,x,y,shaftAngle}` :6, `ShaftState{...state:'running'|'locked'|'ungated'|'still'}` :21, `SolveResult` :28. `src/data/types.ts:10` `PartDef{slug,geared,wheel?,pinion?,greatWheel?,clubTeeth?,homeLayer,trayGroup,trayLabel,canonicalPeriodS?}`; `LayerId` :1.
- Solver: `solveTrain(instances, coupledEscapeId?, defsBySlug?)` `src/sim/solver.ts:206`; mesh rule wheel↔pinion same module, ±2% centre distance. Clock: `createClock()` `src/sim/clock.ts:161`, `SimClock` :21 (`advance/pause/resume/setSpeed/setHidden`; hide pauses, never auto-resumes :140-148). Motion: `MotionState` `src/sim/motion.ts:26`, `advanceMotion(state, instances, chain, escapeTotalRad, dtSimS)` :226 (mutates state, prunes dead ids, seeds new from `shaftAngle`). Session: `createSession` `src/sim/session.ts:141`, `applyEdit` :674 (immutable, undo snapshots), `undo` :805, `chainState` :272, `couplingState` :192; caps `MAX_PLACED_PARTS=64`, `UNDO_SNAPSHOT_LIMIT=50` :29-47.
- Parts data: 12 `PartDef`s in `src/data/parts.ts:25` (shared `MODULE_MM=0.25` :16); `EXAMPLE_TRAIN:{slug,x,y}[]` :160-201 (7 placements: barrel→centre→third→fourth→escape chain + coupled fork/balance) — the only named train; `train=` accepts only `example`. `src/data/learn.ts` (548 lines) is Learn-page data, **not** imported by the sim bundle.
- Render: `RendererHandle{render,setCamera,dispose,webglOK}` `src/render/renderer.ts:44`, `createRenderer(canvas)` :207; `RenderSnapshot` :35; pixelation pass; `dispose()` :645 stops loop, disconnects observers, disposes materials and the **module-global** geometry cache (`disposeGeometryCache`, `src/render/geometry.ts:317`) — shared-cache coupling relevant to multi-embed (Phase 1, Task 1.4). Overlay: `OverlaySnapshot{instances,selectedId?,emphasisedIds?,runningIds?,powerFlowing?,activeLayer?,conflicts?,width?,height?}` `src/render/overlay.ts:28`, `drawOverlay` :93 (owns a duplicated mesh-pair rule :78-82 — pre-existing, not this refactor's problem). `src/render/part-assets.ts` (1,082 lines) is **not** in the bundle (test-only) — embeds must not import it.

### UI (the mount stack)

- `mountSimulatorApp(root, opts?:{search?:string})` `src/ui/simulator-app.ts:732` → `SimulatorAppHandle{destroy()}` :728. Owns: boot params (`parseBootParams` :106, `bootSimulator` :148), session/clock, rAF loop :1632-1676 (clock → `computeShaftAngles` :640 layered over `advanceMotion` → `renderer.render` :945 + 2D overlay :958), drag/magnet/flick/picking/camera (pure helpers :202-609), visibility auto-pause :1361, `popstate` re-evaluation :1597-1612, confirm-replace bar :872-927, WebGL-failure fallback :1083. `destroy()` :1725 cancels rAF, disconnects observers, runs all disposers, disposes renderer and chrome handle.
- `mountSimulator(root, opts)` `src/ui/mount-simulator.ts:82`; `MountSimulatorOpts{session,onEdit,onSelect?,onPlayPause?,onPresetChange?,onFit?,onUndo?,onLayerChange?,coldVisit?,initialPreset?}` :49-62; `SimulatorHandle{destroy,update,notifyBeat,notifyFirstBeat,setPlaying,setPreset,setStatusText,captionQueue,stage,tray}` :64-78. Builds layers/tray/stage/inspector/transport/help/onboarding/captions unconditionally; global `keydown` (?/F/Ctrl+Z) :259-279 registered in `disposers[]`; `destroy()` :335 runs disposers + 6 sub-handles + caption region + `shell.remove()`.
- `mountTransport(...)` `src/ui/transport.ts:68`; `TransportHandle{destroy,setState,state}` :62; `SPEED_PRESETS` (study 0.1 / slow ⅓ / real 1) :19; owns the Space keydown :206-220 (document-level — Phase 4 scopes this for embeds).
- Audio: lazy singleton `AudioContext` (`src/ui/audio.ts:38-61`), in-memory mute only, **no dispose/close export** (Phase 1, Task 1.5).

### Lifecycle gaps found (Phase 1 fixes these; all behaviour-preserving)

1. Dead handle: `src/pages/simulator.astro:55` discards `mountSimulatorApp(root)`'s return; `destroy()` is unreachable in production; no `pagehide`/`astro:before-swap` teardown anywhere.
2. Leaked listener: anonymous `pointercancel` on stage (`src/ui/simulator-app.ts:1580`) absent from the disposer list (:1583-1589).
3. Renderer double loop: app rAF plus `gl.setAnimationLoop` (`src/render/renderer.ts:629`) — offscreen-pause for embeds must gate both (Phase 4).
4. Global geometry cache disposed by any renderer's `dispose()` (`renderer.ts:668`) — two coexisting mounts would thrash; also stage listeners bind only `if (webglOK)` (:1546) while rAF/observer still start on WebGL failure.

### Bootstrapping, lazy loading, bundle evidence

- `src/pages/simulator.astro:46-62`: the only dynamic import in `src/` — `await import('../ui/simulator-app')` :54 in try/catch; failure reveals `#sim-chunk-failure` + reload; loading text removed on first frame. No other code splitting.
- Measured on base `1bd9147` (existing `dist/`): simulator chunk **647 KB raw / ~171 KB gzip**; stub page script 2.2 KB. Bundle = `simulator-app` → `src/sim/*` + `data/parts` + `render/{renderer,geometry,overlay}` (Three.js) + all `ui/*` chrome + generated `captions.json` (3,651 B). Not dragged in: `render/part-assets.ts`, `data/learn.ts`, Learn content.
- Budgets (`src/render/__tests__/budgets.test.ts`) are **geometry/draw-call only — no byte budget exists** (:2-8): 8 distinct cached gear geometries (:67-69), `MAX_DRAW_CALLS_PER_PART=5` (`renderer.ts:136`), `STATIC_DRAW_CALLS_PER_FRAME=3` (:138), worst case 64×5+3=323 (:137), example train 18 (:148), exactly one `data-sim-overlay` + one `data-sim-canvas` (:183-188), no shadow maps (:152-176). Frame-time p95 <16.7 ms is manual-only (:5-7). Phase 1 adds the missing byte budget.

### Captions pipeline

`scripts/build-captions.mjs` (first step of `npm run build`) extracts `{tier1,tier2,tier3}` per slug from `src/content/parts/*.md` frontmatter into `src/generated/captions.json` (13 slugs; `going-train` has no `PartDef` but does have captions/Learn content). `src/ui/captions.ts:10` statically imports it; `CAPTIONS_BY_SLUG` :211; `TierLines{tier1,tier2,tier3}` :205 — but **`tier2` is never consumed and `tier3Caption()` (:220) has zero callers in the shipped app** (dormant; Phase 3). `CaptionQueue` :54: single slot, priority lock5>brokenChain4>milestone3>mesh2>tier1-1 (:23-29), tier-1 suppressed after 3 showings/slug (:52,93-95), tier-3 gated until first beat (:90 — never fires today). `captionForEvent` :236 maps `SimEvent`→push; `mountCaptionRegion` :327 renders the `aria-live="polite"` region (typed reveal on first encounter, off under reduced-motion).

## Tips inventory (complete; every teaching string in the sandbox today)

One mechanism (`CaptionQueue` → `.sim-captions`, `aria-live="polite"`) carries almost everything; **no localStorage persistence** for tips (in-memory sets only, `mount-simulator.ts:91`, `captions.ts:57-58`). `simulator-app.ts` and `simulator.astro` contain no tip system (page has only loading/failure/noscript lines :10-21). Counts: **53 shipped-reachable unique teaching strings + 27 dormant**, plus always-visible chrome (A7).

| Group | Count | Source | Trigger | Teaches |
|---|---|---|---|---|
| Onboarding beats O1–O3 (+dormant cold-visit O4) | 3 live (+1 dormant) | `src/ui/onboarding.ts:10-16` | On mount / barrel placed / first mesh; O4 only if `coldVisit:true` (never passed — `simulator-app.ts:1506` hardcodes `false`) | Place barrel → mesh centre pinion → first mesh |
| Tier-1 per-part captions | 13 | `src/generated/captions.json` ← `tier1:` in each `src/content/parts/<slug>.md:4` | Part placed (tray path `mount-simulator.ts:177-179` + `placed` event `captions.ts:243-247`), max 3/slug | Each part's one-line role |
| Tier-2 / Tier-3 captions | 13 + 13 **dormant** | `captions.json` ← part frontmatter | Never pushed (no `tier2Caption`; `tier3Caption` callerless) | Multiplication numbers; loop-locking; healthy amplitude |
| Milestone captions | 8 | `src/ui/captions.ts:149-159` | `milestone` SimEvent (:299-303) | Build sequence barrel→mesh→power→fork/balance→ticking→rated→dressed; loop agreement |
| State/event captions S1–S12 | 16 strings/templates | `captions.ts:165-183,249-314`; `simulator-app.ts:71,75`; `mount-simulator.ts:172,220-225` | exampleLoaded, plateFull, coincidenceRefused, locked, brokenChain, meshed, couplingBroken, balanceSettledToLock, home-layer switch, bad `?part=`, tab-hidden pause, Play-on-empty | Runtime diagnosis and remedy at the moment of action |
| Help overlay | 13 lines + 2 buttons | `src/ui/help.ts:54-60,92-129`; rendered :78-87 | "Open help" button (`transport.ts:198`), `?` key, Esc closes; auto-pause on open | 7 shortcuts; flick gesture; layers view-only; colour legend; in-tab ephemerality |
| Always-visible chrome | 12 tray sub-labels; ~9 inspector lines; 3 speed badges | `tray.ts:72-75` ← `parts.ts:32-123`; `inspector.ts:41-78,140`; `transport.ts:20-47` | Always rendered | Teeth/pinions per part; shaft state/period/amplitude teaching; STUDY/SLOW/REAL meanings |

Non-caption instructional blocks: confirm-replace alertdialog (`simulator-app.ts:872-909`, "Replace current build with example train?") and WebGL-failure fallback (:1083-1098) — runtime safeguards, retained in all modes.

### Coverage map: where each tip is instead taught (audit verdicts)

**Covered by tutorial/part pages today** (safe to remove from sandbox once Phase 3 lands):

- All 13 tier-1 lines: the identical string is the part-page lead (`PartArticle.astro:42`) and renders in the guided step for that part (`guided/[step].astro:89-91`); step intros reinforce the numbers (`learn.ts:124,138,145,152,159-161,166-168`).
- Tier-2/tier-3 *concepts* (dormant as tips): restated in part `role`/`inSimulator`/key-numbers (`learn.ts:225-332`) and the gear-ratios guide (`src/content/guides/gear-ratios.md:49-53,75-81,92-130,142-154,195-212`). Removing the dormant strings loses nothing rendered.
- Meshing/multiplication (O3, S7, milestone firstMesh/firstPoweredPair/chainReachesEscape/firstBeat/sustainedRun/fullDress): guided steps 1-13 (`learn.ts:106-205`, order = READING_ORDER) + gear-ratios guide worked ratios.
- Coupling distances concept (S8): `pallet-fork.md:15-24`, guided pallet/balance steps.
- Flick gesture (help): `balance-wheel.md:18-20` + inspector Flick button (keyboard path exists).
- Layers view-only (S10, help): `help.ts:116-118` (retained), part pages carry "Home layer:" (`PartArticle.astro:93`); dial `inSimulator` covers solo-under-dial.
- Inspector period-checking / amplitude-decay (A7 chrome): gear-ratios guide :201-212; `balance-wheel.md:18-22`. (Chrome itself stays; only proactive narration is removed.)

**GAPS — must be taught by new tutorial content before removal (Phase 3, Task 3.1):**

1. **How to build in the simulator at all** — place from tray (drag, click, Tab→Enter, arrows nudge), mesh by pitch circles/magnet snap, couple the escapement (two distances), then Play/`?speed=` presets. No guided step is procedural today (steps are conceptual + Try-it links; the gear-ratios guide's :201-212 exercise is the lone exception). Covers O1–O2, S4, milestone firstPlacement.
2. **Runtime diagnostics**: missing-link naming (`{part} is missing, so the train cannot run`, S6 — taught nowhere), lock remedy "remove one link in the red loop" (S5; loop-locking *concept* is in `going-train.md:7-9,20-24` + guide :142-154, but neither guided step nor remedy is taught), balance-removal lock ("Locked at the pallets", S9 — partial only), plate-full/coincident refusals (S2/S3 — runtime rules).
3. **Keyboard shortcuts & transport chrome**: all 7 help shortcuts, speed-preset meanings beyond the badge, fit/undo — help-only today. (Help overlay is retained in the sandbox, so this gap is covered by retention + the new "building" tutorial panel pointing at `?`.)
4. **Colour legend beyond coupling rings**: lit path = power flowing (`help.ts:121-124`) is taught nowhere in Learn; green-tolerance is covered only for pallet distances (`pallet-fork.md:21-23`).
5. **Session ephemerality**: build lives in-tab, Learn links open new tab, tab-hide auto-pause, confirm-replace on `?train=example`, unknown-`?part=` recovery (S11/S12) — none in Learn.
6. **Deep-link landing expectation**: `?part=` on an empty plate only highlights the tray item (`simulator-app.ts:1702-1704`), never places the part, while `TRY_IT_TEXT` (`learn.ts:72-87`) says "Open the {part} in the simulator". Phase 4 embeds close this directly (the part is shown placed/runnning on the page); Phase 3 copy changes the sandbox link label to "Open in the sandbox" so the expectation is honest.

**Removal rule (Phase 3):** delete proactive narration — onboarding module wiring (O1–O4 + Dismiss button), tier-1 placement pushes, milestone caption strings, dormant tier2/tier3 pipeline fields. **Retain** state/diagnostic captions S1–S12 as *feedback signals* (they are the 2026-12-25 spec's Audit-2 feedback requirements, lines 329-340, not tutorial tips), retain the help overlay verbatim in sandbox mode, and retain all A7 chrome. Nothing may vanish without a coverage row above or a retention justification.

## Integration points for embedded isolated sims (audited inventory)

Pages (17 `.astro` templates + 2 endpoints). Simulator-relevant templates and their deep-link emissions today — 11 emission lines in `src/`: `index.astro:43,44,48` (landing CTAs), `learn/parts/[slug].astro:54,55,78`, `learn/guided/[step].astro:53,54,140`, `learn/guides/[slug].astro:52` (unconditional `?train=example`), `learn/types/[slug].astro:141` (balance-wheel only), `404.astro:18`. No `src/` link uses `?speed=`/`?focus=` (parser + tests + one visual-spec URL only: `tests/visual/simulator.spec.ts:74`).

| Template | Pages | Embed? (config in Phase 4) |
|---|---|---|
| `src/pages/learn/parts/[slug].astro` | 13 (12 PartDefs + `going-train`) | **Yes — primary rollout.** Isolated mount, focus = page's part |
| `src/pages/learn/guided/[step].astro` | 14 steps (overview + 13) | **Yes.** Part steps as above; overview = whole example train, no focus |
| `src/pages/learn/guides/[slug].astro` | 1 (`gear-ratios`) | **Yes.** Example train, study speed, no focus (ratios made visible) |
| `src/pages/learn/types/[slug].astro` | 7, embed only `balance-wheel` | **Yes, conditional.** Escape→fork→balance coupled trio (subset of example train) framed on balance |
| `src/pages/learn/timeline.astro`, `timepieces.astro`, `standards.astro`, `brands/*`, `learn/index.astro`, `guides/index`, `types/index`, `parts/index`, landing, 404 | — | **No.** Historical/factual/index pages; reference imagery and prose carry them; an embed budget spent there teaches nothing the page is about. Revisit only via a future per-page proposal. |

**Total integration points: 4 templates, 29 page instances** (13 part + 14 guided + 1 guide + 1 type). Precedents reused: `EXAMPLE_TRAIN` placements (`parts.ts:160-201`, also the legibility fixture), the `?part=&focus=` camera/select behaviour (`simulator-app.ts:1702-1719`) as the isolated framing mechanism, `PartArticle.astro` reference-image block (`public/assets/learn/<slug>.png`, 13 PNGs) as the pre-mount placeholder/fallback, and the non-routed isolated-part gallery (`scripts/audit-parts/gallery.ts`) as proof a single-part framing works. There is **no** iframe/canvas embed precedent in routed pages and **no `PowerFlowStrip` component on this base** (see discrepancy note above); the only shared component is `PartArticle.astro` (props `entry, def?, keyNumbers, heading?` :7-15, no simulator slot — Phase 4 adds embed markup in the templates, not inside `PartArticle`, to limit conflict surface with the encyclopedia workstream).

Hard-coded `/simulator` route references to update in Phase 2 (exactly one each): nav `BaseLayout.astro:761` (+ `currentPage` derivation :27-36, `.nav-cta` CSS comments :272,328,623), sitemap `src/pages/sitemap.xml.ts:34`, search index `src/pages/search-index.json.ts:38`. Test references: 34 route-delimited hits in `tests/` (`site.test.ts` 10, `deep-links.spec.ts` 6, `keyboard.spec.ts` 6, `flows.spec.ts` 5, `axe.spec.ts` 4, `visual/simulator.spec.ts` 2, `vercel.test.ts` 1, regex-only in `guides.spec.ts:29`/`learn-paths.spec.ts:129`). Docs: 22 route hits in `docs/` (106 raw incl. filenames) — Phase 2 updates user-facing docs (`README.md:8,27`, `DESIGN.md`, QA checklists); historical specs/plans stay as history.

## Route / rebrand decision

**Decision (owner-approved direction; route mechanics settled here): `/sandbox/` is the canonical route; `/simulator` remains a real alias page serving the identical sandbox component with `<link rel="canonical" href="/sandbox/">`. No redirect.**

- Why not a 301 `/simulator → /sandbox`: the two mechanisms available both risk the query string. Astro config `redirects` in a static build emit meta-refresh pages — the incoming `?part=…&train=example&speed=…&focus=…` is not carried to the destination. A `vercel.json` server redirect *should* append unmatched query params, but that behaviour cannot be verified from `astro preview` (vercel.json is not applied locally), and an unverifiable redirect on the deep-link contract is exactly the failure this refactor must not ship. The alias page needs no such faith: `parseBootParams` reads `location.search` wherever the page is served, every existing link (including the internal-linking branch's `/simulator` emissions) works bit-for-bit, and e2e can pin both routes locally. Moving to a true 301 later, once verifiable against a Vercel preview deployment, is a one-line `vercel.json` addition that does not invalidate this alias.
- Page work: `src/pages/simulator.astro` becomes a thin alias importing the shared sandbox page component from `sandbox.astro` (or a `src/components/SandboxPage.astro` both routes render); canonical link + `robots` follow default. Duplicate HTML cost is one small static page; JS chunk is shared/cached.
- Labels: nav "Simulation" → "Sandbox" (`BaseLayout.astro:761`, `.nav-cta` class retained to avoid CSS churn — DESIGN.md updated to match); `<title>Simulator | Clockwork</title>` → "Sandbox | Clockwork", H1 "Simulator" → "Sandbox", meta description and landing/404/search copy per amended copy doc (Phase 2, Task 2.1 copy first). `currentPage` derivation accepts both `/sandbox` and `/simulator` prefixes so the alias still shows current state.
- Sitemap: emit `/sandbox` (canonical) — keep or drop `/simulator` from sitemap? Emit only `/sandbox` (canonical); the alias stays crawlable via inbound links but is not advertised. Search index entry becomes `{title:'Sandbox', href:'/sandbox', snippet:'Build a watch, piece by piece, in the interactive movement sandbox.'}` (copy-doc amended). Test `site.test.ts:290,555` updated accordingly.
- `DESIGN.md`: renames in the nav prescription (:225-232), simulator-width rule (:184-185,336 — "80rem simulator" becomes the sandbox working width), and landing CTA description (:312-313). DESIGN.md's "Don't change simulator layout/markup/ARIA for a colour pass" (:345) is a styling-pass rule and does not block this behaviour-preserving rebrand.

## Proposed module boundary (the public API)

The module is `src/ui/simulator-app.ts` evolved in place (Approach A). New/extended surface — sandbox callers keep today's behaviour by passing nothing:

```ts
// src/ui/simulator-app.ts
export interface MountSimulatorAppOpts {
  search?: string;                       // existing: sandbox deep links (default location.search, sandbox mode only)
  mode?: 'sandbox' | 'isolated';         // default 'sandbox'
  part?: string;                         // isolated: focus PartDef slug (camera + selection framing)
  train?: 'example';                     // isolated: placements source (only 'example' exists today)
  speed?: SpeedPresetId;                 // initial preset (sandbox: from ?speed= when search given)
  autoplay?: boolean;                    // isolated only: start playing on mount (default false; ignored under reduced-motion)
  sound?: boolean;                       // default: sandbox true (after first gesture, as today), isolated false
  chrome?: Partial<Record<'tray'|'layers'|'inspector'|'help'|'onboarding'|'captions', boolean>>;
  transport?: 'full' | 'minimal' | 'none';  // default 'full'; isolated rollout uses 'minimal'
  onEvent?: (e: SimulatorHostEvent) => void;
}
export type SimulatorHostEvent =
  | { type: 'part-selected'; slug: string }
  | { type: 'first-beat' }
  | { type: 'webgl-failed' };

export interface SimulatorAppHandle {
  destroy(): void;                       // existing; now actually retained by hosts (Phase 1)
  setPlaying(playing: boolean): void;    // new: host-driven play/pause (embed visibility placeholder, tests)
  setSuspended(suspended: boolean): void;// new: gates rAF + renderer loop + clock advance (offscreen pause, Phase 4)
  focusPart(slug: string): void;         // new: reuse ?part=&focus= framing for isolated embeds
}
export function mountSimulatorApp(root: HTMLElement, opts?: MountSimulatorAppOpts): SimulatorAppHandle
```

Semantics:

- **State ownership:** module owns session/clock/motion/camera/selection entirely (as today). Host owns page state only. The sole outbound signal is `onEvent` (part-selected, first-beat, webgl-failed); hosts never read session internals. `search` boot params apply in sandbox mode only; isolated mode ignores `location.search` (a Learn page URL must never reconfigure its embed).
- **Isolated configuration (rollout default):** `{mode:'isolated', part:<slug>, train:'example', speed:'study', autoplay:<per-template>, sound:false, transport:'minimal', chrome:{tray:false,layers:false,inspector:false,help:false,onboarding:false,captions:false}}`. Placements = `EXAMPLE_TRAIN` plus, for dress parts (`bridges-and-cocks`/`mainplate-and-jewels`/`dial`/`hands`), that part placed at its canonical arbor/plate position derived from `EXAMPLE_TRAIN` coordinates (Phase 4, Task 4.2 derives and pins the coordinates in code with a test). Camera frames the focus part (existing `cameraForBounds`/`focus` path). The train genuinely runs: escape/fork/balance are coupled in `EXAMPLE_TRAIN`, so geared parts show derived shaft speeds via `advanceMotion` — no fake animation path.
- **Editing in isolated mode:** placement/drag editing is disabled (fixed layout); pan/zoom/fit, play/pause, speed presets remain. The balance rim-flick is disabled in isolated mode (nothing to couple/uncouple — flick would only decay; transport-minimal has no flick button and pointer drag on parts is inert). This is a presentation restriction only; session/`applyEdit` semantics are untouched.
- **Chrome toggles** thread through `MountSimulatorOpts` (`mount-simulator.ts:49`) as the same `chrome`/`transport` fields; defaults reproduce today's full sandbox shell exactly (DOM order playback→layers→tray→stage→inspector→transport per the 2026-12-27 overhaul, accessible names unchanged). `captions:false` in isolated mode means no live region is created (host page text teaches; a second polite live region per embed would noise screen readers — but the stage `aria-label` summary (`simulator-app.ts:994-998`) is retained and updated on selection/beat-state changes).
- **Keyboard scoping:** sandbox keeps today's global `?`/`F`/Ctrl+Z/Space handling (single mount per page). In isolated/minimal mode, transport Space and mount `keydown` handlers respond only when the event target is inside the mount root (embed must not hijack host-page Space/`?`); `F` fit likewise scoped. Global-handler scoping is event-target gating, not markup change — sandbox e2e keyboard specs pin the unchanged path.
- **Lifecycle:** `destroy()` is retained by every host; sandbox pages register `pagehide` → `destroy()` (idempotent) and `astro:before-swap` when Astro view transitions ever land. Embed loader destroys its mount on disconnect. `setSuspended(true)` stops rAF callbacks and renderer drawing and pauses clock advance (tab-hidden rule: never auto-resume *playing* state — suspension preserves the playing flag; resuming visibility resumes the loop but the clock's catch-up cap (0.1 s) prevents time jumps, matching today's hidden-tab behaviour). Multiple mounts per page are supported by the API (each owns session/clock/canvas); rollout mounts at most one embed per page, and the geometry-cache refcount (Phase 1, Task 1.4) makes coexisting renderers safe. WebGL context budget: lazy mount on approach + destroy-on-unmount keeps live contexts ≤1 per page in rollout; the API documents the browser ~8-16 context ceiling as a host responsibility.
- **Standalone sandbox = same module, `mode:'sandbox'`** with all chrome on, `search` from `location.search`, sound on (post-gesture, as today), help on, onboarding/captions per Phase 3 outcome. No code path is sandbox-only except boot-param parsing and the confirm-replace bar (which needs a pre-existing non-empty plate — always false in a fresh isolated mount).

### Data/API contract changes (consolidated)

| Change | Where | Migration |
|---|---|---|
| `MountSimulatorAppOpts` replaces `{search?}`-only opts (superset; existing caller `simulator.astro:55` unchanged signature-compatible) | `simulator-app.ts:732` | None for sandbox; embeds pass new fields |
| `SimulatorAppHandle` gains `setPlaying/setSuspended/focusPart` | `simulator-app.ts:728` | Additive |
| `MountSimulatorOpts` gains `chrome?`/`transport?`/`sound?` | `mount-simulator.ts:49` | Defaults = today's shell; `simulator-app` is the only caller |
| `SimulatorHostEvent` union (new export) | `simulator-app.ts` | New |
| Caption pipeline: `tier2`/`tier3` fields removed from generated JSON + `TierLines` + build script (Phase 3, gated on grep proof of no Learn consumer) | `scripts/build-captions.mjs:243`, `captions.ts:205`, `src/content.config.ts`, 13× part frontmatter | `content.test.ts:42-49` expectations updated in same commit |
| Deep-link params: **none added/removed/renamed** | `simulator-app.ts:106-123` | `/simulator` alias serves both routes; `?debug=1` unchanged |
| `ISOLATED_DEMO` placement derivation (new export, from `EXAMPLE_TRAIN`) | `src/data/parts.ts` | New data; example-train consumers untouched |
| Byte budget assertion (new test) | `src/render/__tests__/budgets.test.ts` | Reads built `dist/_astro/*simulator*` chunk; `npm test` already builds first |

`MotionState`/`advanceMotion`, `OverlaySnapshot`, `RenderSnapshot`, session/`PartDef` shapes: **unchanged**.

## Review Focus

- An embed on a Learn page steals keyboard/screen-reader behaviour: Space/`?`/`F` handlers from a minimal embed fire while the user reads the page, or a second `aria-live` region announces over the article — expected: embed keys scoped to the embed, no live region in isolated mode, stage label is the only AT summary.
- An embed autoplays sound or motion under `prefers-reduced-motion`, on a hidden tab, or offscreen (battery/data): expected paused still at study framing, sound never on in embeds, loop fully gated offscreen.
- `?part=`/`?focus=`/`?train=example`/`?speed=` deep links break at the alias route or change meaning (e.g. focus without part starts working): expected identical `parseBootParams` outcomes at `/sandbox` and `/simulator`; pinned by updated deep-links e2e running the param matrix against both paths.
- The refactor colours outside the sandbox: token-only chrome changes assumed fine, but a `simulator.css` consolidation could break the landing/Learn projects that share `:root` tokens — expected: visual baselines for landing/Learn unchanged; only traced simulator baselines regenerate.
- Two mounts share the geometry cache or audio context and one `destroy()` breaks the other (or `destroy()` runs twice): expected idempotent destroy, refcounted cache, per-mount audio gate; pinned by a two-mount unit/integration test in Phase 1.
- Removing tips strands a first-run user in an empty sandbox with no build guidance: expected guided overview "building in the sandbox" panel + retained help overlay + retained at-action diagnostics; e2e keeps a cold-visit flow test rewritten to the new guidance surface (not deleted).

## Phased implementation sequence

Each phase is independently shippable and gated: `npm run check && npm test` always; e2e/a11y/visual per phase as listed. Baseline to compare against (this branch, base `1bd9147`, recorded before any change): `npm test` → **23 files / 266 tests passed**; `npm run test:e2e` → **37 passed (1.3m)** on a temporary Playwright config at port 4471 (4321 was occupied by another worktree's preview — checked via `ss -ltnp`; temp config deleted after, preset stopped). Phase gates must report exact counts and explain any delta.

---

### Phase 1 — Module-boundary extraction, zero behaviour change (+ lifecycle fixes, byte budget)

**Files:** Modify `src/ui/simulator-app.ts`, `src/ui/mount-simulator.ts`, `src/ui/transport.ts`, `src/render/renderer.ts`, `src/render/geometry.ts`, `src/pages/simulator.astro`; Test `src/render/__tests__/budgets.test.ts`, `src/ui/__tests__/*` (new mount-options test), e2e untouched.

**Interfaces:** Produces `MountSimulatorAppOpts/SimulatorHostEvent/SimulatorAppHandle` as specified above, sandbox defaults identical to today. Consumes existing `mountSimulator`, `parseBootParams`, `bootSimulator`.

- [ ] **Step 1: Failing tests first.** Add unit tests: (a) `mountSimulatorApp` with `{mode:'sandbox'}` mounts full chrome (all `.sim-*` mount regions present, e.g. tray/layers/inspector/transport mounts); with chrome flags off, regions absent; `destroy()` twice is safe; `setPlaying/setSuspended/focusPart` exist and toggle transport state. (b) Byte budget in `budgets.test.ts`: built simulator chunk raw ≤ 720 KB and gzip ≤ 200 KB (baseline measured 647 KB / ~171 KB on base — headroom only for the options plumbing, not new features), chunk found under `dist/_astro/` matching simulator-app entry naming.
- [ ] **Step 2: Run, confirm fail.** `npm test` — new tests fail (options API absent), existing 266 pass.
- [ ] **Step 3: Options plumbing.** Thread `mode/chrome/transport/sound/onEvent` from `mountSimulatorApp` into `MountSimulatorOpts` and conditional chrome construction in `mount-simulator.ts` (layers/tray/inspector/help/onboarding/captions mounts gated; transport `minimal` = Play/Pause + presets + fit, no help button). Sandbox defaults reproduce current DOM exactly. `bootSimulator` gains an explicit config parameter so isolated mode never reads `location.search`; sandbox path passes `parseBootParams(search)` results unchanged.
- [ ] **Step 4: Lifecycle fixes.** (a) Retain handle in `simulator.astro` and register idempotent `pagehide` destroy. (b) Register the anonymous stage `pointercancel` listener (`simulator-app.ts:1580`) in `disposers`. (c) Geometry cache refcount: `createRenderer` acquires, `dispose()` releases; `disposeGeometryCache` runs only at refcount 0 (two-mount test: destroying mount A leaves mount B rendering). (d) Audio: add `disposeAudio()` (close context, clear singleton) called when the last sound-enabled mount destroys; sandbox single-mount behaviour unchanged. (e) WebGL-failure path: skip rAF/observer start when `!webglOK` (fallback message still renders).
- [ ] **Step 5: Verify.** `npm run check && npm test` (expect 266 + new tests, zero failures); `npm run test:e2e` simulator specs (`flows`, `keyboard`, `deep-links`) + a11y simulator specs green; visual simulator baselines **unchanged** (any diff = stop, behaviour changed).
- [ ] **Step 6: Commit + push.** `feat(simulator): module-boundary mount options and lifecycle fixes` with test counts in the body.

### Phase 2 — Sandbox rebrand (`/sandbox/` canonical, `/simulator` alias)

**Files:** Create `src/pages/sandbox.astro` (page component) — or `src/components/SandboxPage.astro` + two thin routes; Modify `src/pages/simulator.astro` (alias), `src/layouts/BaseLayout.astro` (nav label/href/currentPage), `src/pages/sitemap.xml.ts`, `src/pages/search-index.json.ts`, `src/pages/index.astro` + `404.astro` (link/labels), `DESIGN.md`, `README.md`; Modify tests `tests/site.test.ts`, `tests/e2e/{deep-links,flows,keyboard,guides,learn-paths}.spec.ts`, `tests/a11y/axe.spec.ts`, `tests/visual/simulator.spec.ts`, `tests/vercel.test.ts`; copy doc `docs/superpowers/specs/2026-12-25-timepiece-copy.md` first.

**Interfaces:** Consumes Phase 1 mount API. Produces routes `/sandbox/` + `/simulator/` (identical boot), canonical `/sandbox/`.

- [ ] **Step 1: Copy doc first.** Amend copy doc: nav label "Sandbox", title/H1 "Sandbox", meta description, landing CTAs ("Enter the sandbox" / example-train secondary unchanged in substance), 404 link label "Sandbox", search-index title/snippet. Commit copy-only change separately.
- [ ] **Step 2: Failing tests.** Update `site.test.ts` expectations to `/sandbox` (sitemap contains `/sandbox`, not `/simulator`; landing CTAs href `/sandbox`; search entry title/href); deep-links spec param matrix runs against `/sandbox` plus one alias smoke test (`/simulator?train=example&part=escape-wheel` boots identically).
- [ ] **Step 3: Route + alias.** Extract page markup into the shared component; `sandbox.astro` renders it with canonical; `simulator.astro` renders it as alias (canonical → `/sandbox/`). No `vercel.json` redirect (decision above; revisit post-merge against a real Vercel preview).
- [ ] **Step 4: Nav/sitemap/search/labels.** Apply copy-doc strings; `currentPage` derivation matches both prefixes; sitemap emits `/sandbox` only.
- [ ] **Step 5: Docs sweep.** `DESIGN.md` nav/width/CTA lines, `README.md:8,27`, `docs/qa/launch-checklist.md:36` param URL. Historical specs/plans untouched.
- [ ] **Step 6: Verify.** `npm run check && npm test`; full `npm run test:e2e` (expect 37 + alias test, pinned-param behaviour identical at both routes); a11y green; visual: only baselines whose URL/label legitimately changed regenerate, eyeballed.
- [ ] **Step 7: Commit + push** per logical slice (copy, route, docs/tests) or one phase commit with counts; report at phase boundary.

### Phase 3 — Tutorial coverage, then tips removal

**Files:** Modify copy doc (§3.14 guided lessons + part `inSimulator` lines), `src/data/learn.ts` (`GUIDED_STEPS` overview intro/panel data), `src/content/parts/*.md` frontmatter (`inSimulator` remedy lines; tier2/tier3 removal per Step 4), `scripts/build-captions.mjs`, `src/ui/captions.ts`, `src/ui/mount-simulator.ts`, delete `src/ui/onboarding.ts` (+ its CSS in `simulator.css`), `src/content.config.ts`; Test `src/sim/__tests__/content.test.ts`, `tests/e2e/flows.spec.ts` (cold-visit test rewritten), `tests/site.test.ts` (caption-order guard per post-merge audit).

**Interfaces:** Consumes retained diagnostics S1–S12 + help overlay. Produces sandbox with no proactive narration; tutorial gap rows 1–6 closed.

- [ ] **Step 1: Copy doc first.** Amend §3.14 and part `inSimulator` lines for: (a) guided overview "building in the sandbox" panel — place (drag/click/keyboard), mesh by pitch circles, couple escapement, Play + preset meanings, fit/undo, colour legend (green = in tolerance, lit path = power flowing), ephemerality (in-tab build, Learn opens new tab, tab-hide pause, confirm-replace), pointer to `?` help; (b) locked-loop remedy sentence on going-train part page; (c) balance-removal lock note on balance part page; (d) missing-link diagnosis list in overview panel; (e) TRY_IT label "Open in the sandbox" (honest expectation until embeds land). Commit copy-only.
- [ ] **Step 2: Tutorial content lands.** Implement (a)–(e) in `learn.ts`/part frontmatter/templates; overview panel renders without JS (static `<details>` or plain section — no new client script; `guided-progress.js` pattern not needed). Update tests asserting new copy paths.
- [ ] **Step 3: Verify coverage gate.** `npm run validate:content && npm run check && npm test` + e2e `learn-paths`/`guides` green. **No tip is removed before this step passes.**
- [ ] **Step 4: Dormant pipeline removal (grep-gated).** Prove no Learn render consumes `tier2`/`tier3` (`PartArticle.astro` uses tier1/role/connections/inSimulator/keyNumbers only): remove fields from the 13 part frontmatters, `content.config.ts` schema, `build-captions.mjs` extraction, `TierLines`, and the callerless `tier3Caption`. Keep the captions↔Learn reading-order equality guard (post-merge audit lines 51-52): `content.test.ts` updated to assert tier1 set + order against `READING_ORDER`.
- [ ] **Step 5: Remove proactive tips.** Delete onboarding wiring (`mount-simulator.ts` mount + `onboarding.ts` + `.sim-onboarding` CSS + `coldVisit` option), tier-1 placement pushes (both paths), milestone caption strings in `captions.ts` (session milestone *tracking* in `session.ts` stays — B-fixtures/tests may consume it; only rendering goes). Retain: S1–S12 diagnostics, meshed template S7, help overlay, confirm-replace, WebGL fallback, all A7 chrome, `CaptionQueue` priorities minus tier1/milestone tiers.
- [ ] **Step 6: Rewrite cold-visit e2e.** `flows.spec.ts:91` ("working Dismiss tips button") becomes: cold sandbox shows diagnostics-ready caption region, no onboarding banner, help opens via `?`/button and lists shortcuts; Play-on-empty still captions S4. Keyboard/a11y specs unchanged otherwise.
- [ ] **Step 7: Verify + commit.** Full gates (`check`, `test`, `test:e2e`, `test:a11y`); visual simulator baselines eyeballed (caption region rest-state may change legitimately — regenerate only traced shots). Report counts.

### Phase 4 — Embedded isolated-part mounts in learning content

**Files:** Create `src/components/SimEmbed.astro` (+ its client loader script, Astro-bundled); Modify `src/data/parts.ts` (`ISOLATED_DEMO` placements), `src/pages/learn/parts/[slug].astro`, `src/pages/learn/guided/[step].astro`, `src/pages/learn/guides/[slug].astro`, `src/pages/learn/types/[slug].astro`, `src/ui/simulator.css` (`.sim-embed` sizing inside 44rem read measure), `DESIGN.md` (embed width/height note); Test new `tests/e2e/embeds.spec.ts`, `tests/a11y` embed assertions, visual baselines for one part page + gear-ratios guide.

**Interfaces:** Consumes Phase 1 `isolated` config. Produces `<SimEmbed part="…" />` usable in any `.astro` template; host passes slug only.

- [ ] **Step 1: Demo placements data.** In `parts.ts`, derive `ISOLATED_DEMO_SLUGS` placements: default = `EXAMPLE_TRAIN`; dress parts add their instance at derived coordinates (dial/hands coaxial on centre/fourth arbors from `EXAMPLE_TRAIN` coords; bridges/mainplate at plate-covering positions) — pinned by a unit test (all 12 PartDef slugs + `going-train` resolve; couplable trio present; hands on-arbor per solver coupling rules). No solver/session change.
- [ ] **Step 2: Embed component + lazy loader.** `SimEmbed.astro` renders: placeholder `<figure>` with existing `<slug>.png` reference image (no-JS/reduced-motion/failed-chunk fallback is thus already correct), mount `<div data-sim-embed data-part>`, and when JS runs, a "Load the working model" affordance only if reduced-motion (else auto-load on approach). Client script (external, Astro-bundled; **must not statically import `simulator-app`** — source-grep test): `IntersectionObserver` rootMargin 600px → dynamic `import('../ui/simulator-app')` → `mountSimulatorApp(root,{mode:'isolated',...})`; second observer calls `setSuspended` on visibility exit/enter (hysteresis, and always suspend when `document.hidden`); `pagehide` destroys. Autoplay: `prefers-reduced-motion: reduce` → paused frame + Play in minimal transport; otherwise playing at study. Sound always off in embeds.
- [ ] **Step 3: Part pages first (13).** Insert `<SimEmbed>` in `parts/[slug].astro` after the article's "In the simulator" panel position (template-level, `PartArticle` untouched), TRY_IT panel relabelled per Phase 3 copy ("Open in the sandbox"). `going-train` embed = example train unfocused. Verify one page e2e + axe + visual.
- [ ] **Step 4: Guided steps (14).** Same component in `[step].astro` Try-it area; overview = whole train. Guided pages keep prev/next/recall behaviour (embed keys scoped per Phase 1 rule — pinned by an e2e: Space on step page outside embed does not toggle embed play).
- [ ] **Step 5: Gear-ratios guide + balance-wheel type page.** Guide: example train unfocused, study, autoplay per motion rule. Type page: same component only when `slug==='balance-wheel'` (placements = coupled trio subset — reuse `ISOLATED_DEMO` with placements filtered to escape/fork/balance, still solver-true).
- [ ] **Step 6: Gates.** `check`, `test`, full e2e (37 baseline + alias + rewritten cold-visit + new embeds spec: mount-on-approach, suspend-offscreen, reduced-motion paused, keyboard scoping, no-JS placeholder), a11y (embeds axe-clean; exactly one live region in sandbox, none added by embeds), visual (new embed baselines eyeballed at 1440×900 and 390px; sandbox baselines unchanged). Byte budget re-asserted (chunk unchanged — embeds add no static JS beyond the loader; loader ≤3 KB raw asserted by the same budgets test pattern).
- [ ] **Step 7: Commit + push; phase report** with embed page list, gate counts, budgets, eyeballed baselines.

### Phase 5 — Rollout hardening + close-out

**Files:** Modify docs only (`DESIGN.md` embed guidance, `README.md`, launch checklist), budgets test if Phase 4 measurements demand retuning.

- [ ] **Step 1: Full-suite verification.** `validate:content`, `check`, `test`, `test:e2e`, `test:a11y`, `test:visual` on the branch; compare counts to baseline (266 unit / 37 e2e) with every delta explained (alias + embeds + cold-visit rewrite + mount-options tests).
- [ ] **Step 2: Manual perf/legibility pass** per 2026-12-25 spec (frame-time p95 via `?debug=1` on the sandbox; embed page at 390px no horizontal scroll; part-page First Load cost = placeholder image only until approach).
- [ ] **Step 3: Parallel-branch conflict check.** Rebase-simulate against current `origin/develop` + note encyclopedia/internal-linking touchpoints (`PartArticle.astro` untouched by design; guided templates may conflict with the guided-redesign workstream — list exact hunks for the coordinator).
- [ ] **Step 4: Final report + stop.** Branch pushed, unmerged. Report: per-phase SHAs, gate outputs, baseline diffs, deferred items (true-301 redirect revisit; timeline/timepieces embeds not proposed).

## Risks & mitigations

| Risk | Mitigation (phase) |
|---|---|
| `simulator-app.ts` (1,736 lines) extraction churn breaks drag/keyboard/drag-cancel paths | Behaviour-preserving moves only; pure helpers already exported/tested; keyboard+flows e2e gate every phase (1, 3); visual baselines must not move in Phase 1 |
| Global key handlers (`?`/`F`/Ctrl+Z/Space) collide between embed and host page, or two embeds | Event-target scoping in isolated/minimal mode (1); rollout ≤1 embed/page; e2e keyboard-scoping test (4) |
| Multiple WebGL contexts exhaust browser limit (~8–16) as embeds multiply | Lazy mount on approach, suspend offscreen, destroy on unmount; rollout 1/page; API docs state host ceiling (1, 4) |
| Global geometry cache: one mount's dispose breaks a coexisting mount | Refcounted cache (1, Task 1.4) + two-mount test |
| Double rAF loop (app + `setAnimationLoop`) keeps offscreen embeds burning CPU | `setSuspended` gates both loops and clock advance (1, 4); tab-hidden rule preserved (never auto-resume *playing*) |
| Bundle weight lands on Learn pages (647 KB raw chunk) hurting load/Core Web Vitals | Placeholder-first, dynamic import on 600px approach only; byte budget asserted in CI (1); no-JS pages byte-identical to today except loader script |
| `/simulator` alias duplicates a page (SEO/sitemap confusion) | Canonical → `/sandbox/`, sitemap emits canonical only, alias unadvertised (2); true 301 deferred to a verifiable post-merge step |
| Parallel branches (encyclopedia, internal linking, guided redesign, standards) conflict in Learn templates / link emissions | Embed markup template-level, `PartArticle.astro` untouched; `/simulator` links stay valid via alias; Phase 5 conflict inventory for coordinator |
| Tips removal strands first-run sandbox users | Phase 3 ordering is copy→content→removal with a hard gate; help overlay + diagnostics retained; cold-visit e2e rewritten, not deleted |
| Reduced-motion / no-JS / WebGL-failure regressions in embeds | Paused-frame embed default under reduced motion; reference-image placeholder is the no-JS state; WebGL fallback message + Learn links (existing path, 1) |
| Astro SSR/hydration surprises (client-only mount in static pages) | Embeds mount from an Astro-bundled client script after DOM parse, dynamic import only; no SSR of canvas; CSP-clean external scripts (4) |

## Open questions

None blocking. Decisions taken (owner direction pre-approved; mechanics settled in this plan):

- **Route:** `/sandbox/` canonical + `/simulator` alias page (not a 301) — query-string preservation is locally verifiable only this way; revisit a true redirect after merge when a Vercel preview can verify it.
- **Tips scope:** proactive narration removed (onboarding, tier-1 pushes, milestone narration, dormant tier2/3); at-action diagnostics and help retained as feedback/reference, per the 2026-12-25 spec's feedback-signals requirements.
- **Embed content:** example-train placements framed on the page's part (genuinely running via the real solver/motion), not a lone static part — a lone geared part cannot honestly move without its mates and escapement.
- **Embed defaults:** sound off, captions/live-region off, minimal transport, study speed, autoplay unless reduced-motion; editing disabled, pan/zoom/play enabled.

Assumptions (non-blocking, stated for the record): max one embed per page in this rollout; `PartArticle.astro` stays embed-free (templates own placement); timeline/timepieces/standards/brands pages get no embed; the guided-redesign plan's `PowerFlowStrip` premise is stale on `develop` (component absent) and needs no action here.

## Verification baseline (pre-refactor, this worktree, base `1bd9147fe65d1b43e5379fd4665bb33d0e740a99`)

Run on the untouched base in the `simrefactor` worktree before drafting:

- `npm test` → `Test Files 23 passed (23)`, `Tests 266 passed (266)` (includes `astro build`, 59 pages).
- `npm run test:e2e` equivalent (`npx playwright test --project=e2e`) → **37 passed (1.3m)**. Port 4321 was occupied by another worktree's preview (`ss -ltnp` showed listeners on 4321/4322/4323), so this ran on a temporary Playwright config at port **4471** (free-port rule ≥4400), deleted afterwards and its preview stopped; other worktrees' servers untouched. Unit baseline needs no server beyond the build step inside `npm test`.

Phase gates compare exact counts against 266 / 37 and explain every delta.
