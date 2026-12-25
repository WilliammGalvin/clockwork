# Timepiece Simulator — Spec Review Overhaul (gjalla-spec-review)

Date: 2026-12-25
Target: `2026-12-25-timepiece-simulator-design.md` (675 lines, "final pass after audits")
Prior audits skimmed for consistency only (horology / game-design / simulation-screens).
Lens bar: elegant, well-designed, minimal, maintainable, not overengineered.

## Verdict

**NOT ready for `writing-plans`.**

The spec is unusually thorough as a *vision + audit fold-in* and its anti-goals,
honest-simplification captions, and backward-causality escapement idea are strong.
But it is not yet an implementable contract: the core solver semantics contain
false/over-broad claims, the escapement coupling geometry is under-determined,
several decisions are explicitly left as "builder picks", acceptance numbers use
`≈` where tests need equality, and there is no mandated headless/testable core,
accessibility contract, or repo/CI governance that the Vercel preview plan assumes.
A plan written now would inherit these as builder improvisation, not design.

Fix the 12 BLOCKING items below (all are spec-text fixes, none requires new
research except B3/B8 definitions), then it is ready. Estimated effort: one
editing pass over the design doc, not a redesign.

---

## Per-lens review

### 1. Efficacy — does the mechanism close the same gap as the goal?

**Passes**

- Goal ("learning horology by assembling and running a movement", L28) and
  anti-goal ("A toy where every placed gear spins regardless of meshing…
  teaches nothing", L72-73) are the same gap, and the mechanism (mesh only at
  true centre distance / module / sub-plane, L231-237) genuinely serves it.
- Backward causality (escapement fixes rate, upstream periods derived,
  L221-230) is the right teaching mechanism: swapping a spare visibly changes
  implied periods and hand speeds (B7, L460; acceptance L630-632).
- Honest simplifications are captioned in-world (bridges don't stop the train,
  L190-192; decorative vs driven hands, L327-328) — failures teach instead of
  silently lying.

**At risk**

- The cheapest path to the "win" bypasses the learning entirely: one click on
  the persistent **"Load example train"** (L144-146) + Play produces a running
  movement, first beat, and milestone 5 "IT LIVES!" (L312-313) for a user who
  built nothing. Milestones gate nothing by design (L61), but then they also
  cannot be used as evidence of learning, and acceptance conflates "example
  runs" with "user-built train runs" (see B1).
- Magnet-snap + auto tooth-phase alignment (L125-135, L390-392) remove the two
  hard parts of the puzzle (exact distance, tooth phase). Convenience is fine,
  but unspecified tolerance means the *difficulty of the core lesson* is a
  builder parameter (B6). An indifferent user can drop parts near-ish and be
  rewarded; an unlucky one may find grid steps can never land in tolerance
  except via magnet — the spec never says which outcome is intended.
- Enforcement layer is the physics graph, good — but captions are the only
  enforcement for several claims ("caption states flat vs overcoil
  simplification", L185-186; bridge simplification). If caption copy is wrong,
  nothing catches it. Learning-page build gates check word counts, not truth (B10).

**Changes required:** B1, B6.

### 2. Architect — fit, boundaries, overengineering

**Passes**

- Parametric parts (one parameter set drives geometry + physics + rendering,
  L211-212, L74-76) is correct and avoids sprite/physics divergence.
- Rejection trilogy (2D canvas / 3D / pre-rendered sprites, L101-118) is
  reasoned, and the rejection of whole-app SPA + catch-all (L481-482) protects
  SEO/deep links. Static/no-backend (L478-479, L543-546) fits the settled
  no-persistence decision.
- Phase-driven kinematics instead of contact integration (L379-382) is the
  minimal honest model for this scope.

**At risk**

- Three.js + PBR-style materials + low-res pixelation pass + RGB glitch +
  overlay-exempt-from-pixelation + raycast-onto-layer-planes is the most
  expensive stack that satisfies "demo look" (L106-113), specified at the level
  of *intent*, not architecture: how many render passes, where the low-res
  target lives, how DOM/SVG overlay rings sync with WebGL zoom, shadow budget —
  none stated (B12). For a top-down orthographic scene, much of 3D buys only
  material shading; the spec never proves procedural PBR can reach the demo
  look without texture assets, and hand-waves "instancing/low-shadow-res
  choices" to the builder (L610-611).
- No mandated module boundary between pure sim core and renderer/UI. The
  determinism probe (L439-444) and B1–B10 matrix effectively require a
  headless, render-free solver, but the spec only *allows* a `?debug=1`
  readout. Entangling physics in the Three.js loop is the likeliest
  implementation failure mode (B8).
- Dead/deferred-until-Phase-3 weight carried into Phases 1–2: redo ("cheap,
  should", L438), hidden debug readout (L442), instance-id-as-deep-link-slug
  (L402-403, see B10), 308-redirect-for-future-renames (L525), finishing-nod
  texture list ranked before core legibility is proven (L361-369), RGB glitch
  (L358-360), unverified pixel-art skill consultation (L370-375). Each is
  small; together they are scope creep against the spec's own bar.
- "Builder's choice" framework (L483-485) + simultaneously hard contracts
  (prerendered pages, lazy sim chunk, `cleanUrls`, exact cache headers,
  sitemap, 404) leaves the builder choosing between a meta-framework and a
  hand-rolled Vite prerender — the contract list *is* most of the decision.
  Say so, or explicitly pick the SSG route.

**Changes required:** B6, B8, B10, B12; cut list in Recommendations.

### 3. Security & Threat Model

**Passes**

- Attack surface is genuinely small: fully static, no functions/DB/auth/
  analytics (L478-479, L543-545), no `localStorage` v1 (L432), no user content,
  no accounts. Worst realistic adversary is a hostile *link*, a compromised
  dependency, or the user's own accidental build loss — and one of those is
  specified well (`?part=` never clears a build, L517-519).

**At risk**

- **Destructive deep link:** `?train=example` replaces a non-trivial build
  (L519). "Undoable" is the only mitigation, and only if the user notices and
  undoes before doing other work; in a fresh tab there may be nothing to undo
  *to*. A shared/malicious link is the shortest path to unwanted outcome:
  visit link → build gone. This directly contradicts the adjacent sentence
  "Deep links never clear a non-empty build silently" (L517) — the exception
  swallows the rule (B9).
- Deep-link validation is asserted ("validated at boot; unknown values
  degrade", L520-521) with no allowlist stated per parameter, no length/shape
  limits on slugs, and no rendering-sink rule. Content is build-time trusted,
  but `sourceUrl` links, Markdown rendering, and caption interpolation of
  instance names are the places `innerHTML`-style sinks get introduced.
- Supply chain: Three.js + framework + self-hosted pixel font + "skills"
  consulted from a marketplace (L370-375) with install counts as the only
  vetting. No pinning/locking, license check for the font, or CSP anywhere.
- Self-harm only, but note: the 64-part cap (L467) is a client-side refusal,
  not a security boundary; a tampered tab can exceed it. Fine — but don't let
  the plan treat it as a perf guarantee (B12).

**Changes required:** B9. (Rest: Recommendations R12.)

### 4. Quality — testing & acceptance

**Passes**

- B1–B10 partial-chain matrix (L452-463) is exactly the right acceptance
  artifact: named states, observable behaviour. Pause-mid-drop single-tick,
  flick/decay, breakpoint resize, WebGL fallback are all testable shapes
  (L633-639).
- Build gates for Learn content (L558-560) at least make some failures
  machine-checkable: missing files, missing `sourceUrl`, Tier-1 >7 words.

**At risk**

- Acceptance prose is full of unassertable quantities: balance "≈285–300°"
  (L249), "≈290° amplitude" (L623), amplitude definition (peak vs
  peak-to-peak) never given, flick clamp 270–315° (L415) vs coupled range
  285–300° vs acceptance ≈290° — three ranges, no tolerance, no measurement
  point (B4, B8).
- Determinism probe as written is impractical: "example train at STUDY for
  exactly 60 sim-seconds ⇒ identical beat count across two runs" (L441-442).
  At STUDY ≈0.1× that is 600 wall-seconds per run. It must be a headless
  fast-forward test with exact beat-count equality, which requires the
  pure-core boundary in B8.
- Phase 1 acceptance requires a timed first-time-user task ("within
  3 minutes", L615-617) with no protocol: how many users, moderated or not,
  success definition, what happens on failure. As written it can never be
  signed off — or it will be signed off by assertion.
- Screenshot legibility check (L354-357) has no fixture beyond "example train
  is the screenshot fixture" (L443-444), no threshold, no owner, no browser/
  viewport matrix, no perf measurement method ("mid-range laptop", L93-94,
  unnamed). WebGL context-loss, chunk-retry loops, font-load failure, graph
  solver NaN/conflict-error states: unspecified (S12 gestures, L504-506).
- No positive/negative/edge enumeration for the solver itself: exact-rational
  cycle products, self-meshing part, part meshing two mates at two distances,
  fork/balance coupling boundary sweep. B10 "nearest fork" (L463) is a
  determinism smell, not a testable rule (B2).

**Changes required:** B2, B4, B8.

### 5. UX Advocate

**Passes**

- Anti-goal "Silent failure: every physics state… distinct in-world visual
  signal, without reading text" (L80-81) plus redundant cues (green *and
  brightened*, L251-252) is the right instinct. One-caption-at-a-time with
  tiers and suppression after 3 showings (L320-326) avoids text spam.
  Help overlay auto-pause/restore (L500-501), layer solo/eye so an opaque dial
  can't hide the train (L154-156), active-layer-first picking (L156-157) are
  thoughtful.
- Graceful degradation exists on paper: WebGL-unavailable static fallback,
  `<noscript>` Learn, invalid deep link → caption not error page (L504-507).

**At risk**

- **Sensory-equivalent hole:** the visual beat flash doubles as the non-audio
  tick equivalent (L293-294), but `prefers-reduced-motion` disables the beat
  flash (L351-352). A deaf/hard-of-hearing user with reduced-motion (or
  Sound off, L334) gets *no* tick equivalent. Also at REAL, 6 beats/s flash +
  RGB glitch defaults need a flashing-content safety bound, not just a
  reduced-motion opt-out.
- Keyboard story is fragments: arrows/Delete/Esc/Space/F (L130-131, L300,
  L304) but no keyboard path to *select and place* a tray part (drag is the
  only acquisition), no focus-visible/landmark/aria-live contract for the
  caption zone, tray, layer tabs, inspector, or a canvas whose parts are
  otherwise invisible to assistive tech. "Inspector Flick button is the
  keyboard path" (L415-416) covers one gesture only.
- Contradictory interaction specs a builder must guess between: wrong-layer
  drop "land ghosted… (or auto-switch — builder picks one)" (L141-143) vs the
  later firm "tab auto-switches" (L407-411); pan = drag empty plate (L303)
  vs touch drag/pinch statements (L85-89, L304); beforeunload "plan picks
  yes/no" (L435-436); caption priority when multiple state changes fire at
  once vs "Caption only if state changes" (L387-388) under a one-at-a-time
  queue (L320). Each is a UX-visible coin flip (B6).
- Mobile: "<900px… plate stays pannable. Pinch-zoom/fine meshing… are not
  acceptance criteria" (L87-89) while camera spec promises pinch zoom
  (L303-304) and S13 promises inspector bottom-sheet etc. (L508-510).
  Decide what mobile *is*: Learn-first consumption device (implied L508) or
  degraded sim. Both is a trap.

**Changes required:** B6, B7; mobile decision folded into B6.

### 6. Governance — project rules, exceptions, ADRs

**Passes**

- Audit trail appendix (L657-675) and the one recorded conflict resolution
  (hands, L673-675) show real decision hygiene. Settled decisions (static, no
  persistence, no backend) are stated as constraints, not reopened.

**At risk**

- The spec assumes infrastructure that does not exist: "No codebase, no git
  repo yet" (L90-92) vs production branch `main`, per-PR Preview deployments
  as "the acceptance environment" (L532-534), Vercel project semantics
  (L536-538). Repo creation, branch/preview-protection policy, CI for
  screenshot/build gates, LICENSE, and ownership of the self-hosted font and
  generated audio are nowhere decided (B11).
- IP/trademark: site must "never imply brand affiliation" in Learn wording
  (L588-589), but the landing hero is a "demo-grammar visual" (L490) and the
  visual target is two branded demo videos (L21-24). If anyone screenshots or
  frames the demos for the landing page, that's the exact implication banned
  two sections later. No asset-rights rule for `demos/`.
- Vercel claims are asserted "verified against current Vercel docs" (L484-485)
  with no citation or date; preview-noindex and first-deployment semantics
  are exactly the kind of platform fact that rots. `<custom-domain-TBD>`
  (L539-541) is an open placeholder in a "final pass" doc.
- Marketplace skill paragraph (L370-375) imports unverified third parties by
  install count into a design contract. That is a governance decision
  (allow/deny external skills in implementation) disguised as a tip.

**Changes required:** B11; ADRs listed at end.

---

## BLOCKING concerns (fix in the design doc before `writing-plans`)

### B1. Phase boundary contradicts itself, and "load example" earns the learning milestones

- **Location:** "Load example train" L144-146; Phase 1 acceptance "Load
  example train runs on Play" L617-618; milestones L310-316; caption tier
  rule "Tier-3 facts never appear before the first beat" L326-327.
- **Problem:** Phase 1 (sandbox, no physics per L36-41 phase split) cannot
  satisfy "Load example train **runs on Play**" — running requires Phase 2
  physics. Either Phase 1 secretly includes the solver, or the acceptance is
  unachievable in Phase 1. Separately, a loaded (not built) train triggers
  milestones/first-beat/Tier-3 unlocking, so the design cannot distinguish
  "user learned" from "user clicked". A plan will guess which coupling is
  intended.
- **Fix (drop-in):** Add to Phases: "Phase 1 ships placement + example train
  *placed but static* (Play disabled or captions 'physics arrives in Phase
  2' — pick one); Phase 1 acceptance deletes 'runs on Play'." And: "Loading
  the example train does **not** fire milestones 2–5 or unlock Tier 3; it
  shows the running state with caption 'EXAMPLE TRAIN — now break it apart
  and rebuild it'. Milestones fire only on user-placed parts." (Or explicitly
  accept example-earned milestones and remove them from any learning claim.)

### B2. Mesh-graph semantics are false/over-broad where it matters most

- **Location:** "two barrels in one mesh graph conflict-lock" L200-203;
  "Cycles whose ratio product is exactly 1 run normally" L243-244; B10
  "balance couples to nearest fork in tolerance" L463.
- **Problem:** Under the spec's own backward-causality model (L221-230) the
  barrel imposes **no fixed speed**, so two barrels in one connected,
  escapement-seeded graph do **not** generally conflict — their speeds are
  both derived; conflict arises only from a cycle whose constraints are
  inconsistent (sign/parity + ratio product ≠ required 1). The blanket
  two-barrel rule contradicts B-rules and the solver model, and will be
  implemented as a special case that fights the general solver. Cycle rule
  also omits **direction parity**: an odd cycle reverses direction around the
  loop and cannot run at any ratio product ≠ −1 condition — "product exactly
  1" with sign conventions unstated is unimplementable as written. B10's
  "nearest fork" silently picks a winner, violating L241 "never silently
  averaged" and breaking determinism-by-spec.
- **Fix (drop-in):** Replace L200-203 and L240-244 with formal graph rules:
  "Nodes = shafts; edges = meshes with signed exact rational ratio (teeth
  integers; direction alternates). Escapement fixes one node's rate; rates
  propagate by BFS. A component runs iff every cycle witness is consistent:
  signed ratio product around each cycle = 1 (sign included; odd cycles are
  inconsistent by sign). Barrels contribute no rate constraint, so any number
  of barrels in a tree component run happily; conflict = inconsistent cycle
  (incl. barrel–barrel mesh or two barrels joined by a ratio-mismatched
  cycle) → red-pulse the minimal inconsistent cycle. No barrel-count rule."
  And B10: "If two forks are within coupling tolerance of one balance, the
  balance couples to **neither** until one is removed (caption names both);
  'nearest' is not a rule." Also state behaviour for two escape wheels /
  two coupled balances or forbid by caption.

### B3. Escapement coupling geometry is under-determined

- **Location:** L245-254 (1.155× radius, fork length + jewel radius, ≈52°,
  ±26° contact), L448-450 (coupled = "jewel in tolerance").
- **Problem:** The fork is one rigid placed part with fixed geometry; placing
  it imposes **two** distance constraints at once (escape→fork arbor, fork
  horns→balance jewel circle). The spec gives both numbers but no tolerances,
  no placement-orientation model (parts are placed by XY; fork/balance shaft
  angle is animation state, L388-389 — so what orients the fork's horns toward
  the balance?), and no rule for which constraint wins when one is in
  tolerance and the other isn't. "Jewel in tolerance" (L449) is undefined
  (distance from what, to what, ±how much). Engagement affordance rings
  (L250-252) cannot be drawn from this text.
- **Fix (drop-in):** Add a coupling definition subsection: fork placed at XY
  with **fixed built-in orientation** (horns toward its balance-side local
  +direction; i.e. fork-to-balance direction is determined by fork XY →
  balance XY axis, and balance coupling checks jewel path crossing the fork
  slot centreline within ±X mm); pallet distance tolerance ±Y% of pitch
  radius; balance distance tolerance ±Z mm from
  `forkLength + rollerJewelRadius`; a part is coupled iff both hold; each
  ring turns green independently so near-miss states caption *which* distance
  is wrong. Numbers may be builder-tuned inside stated bands, but the
  *form* of the rule must be in the spec.

### B4. Balance energy/amplitude model has three incompatible ranges and no source

- **Location:** coupled ≈285–300° L249; inspector "≈285–300° coupled-and-
  healthy, decaying uncoupled" L268-269; flick clamp 270–315° L414-415;
  B6 free-arc decay L459; acceptance "≈290° amplitude" L623.
- **Problem:** Nothing states what *maintains* amplitude when coupled (energy
  input per beat in a phase-driven kinematic model, L379-382?), why a coupled
  balance with a locked train decays (B6) but a coupled balance with a running
  train does not, or what amplitude means (peak-from-equilibrium is the
  horological convention; unstated). Testers cannot assert any of the three
  ranges, and implementers will invent three different models.
- **Fix (drop-in):** Define: "Amplitude = peak angle from equilibrium, one
  side. Coupled-and-running: amplitude held at 290°±10° (energy injected at
  impulse). Coupled-but-train-locked or uncoupled: exponential decay,
  half-life 20 s sim-time ±5 s (single number, band for tuning). Flick sets
  amplitude clamped to [0°, 315°]. Acceptance asserts 290°±15° at 10 s after
  first beat on the example train, measured peak-from-equilibrium." Replace
  all other ≈ ranges with this one definition.

### B5. Hands: "driven coaxially" contradicts the stepping seconds hand

- **Location:** "seconds on fourth arbor stepping in ⅙ s jumps at 1×" L195;
  acceptance L629-630; "Hands are driven when placed coaxial" L193-197.
- **Problem:** A hand *rigidly coaxial* with the fourth arbor sweeps
  continuously (the arbor does). A stepping hand is beat-driven/quantised —
  quartz behaviour, not mechanical, and not "coaxial drive". With a
  wrong-ratio spare (B7) the two models diverge visibly, and the spec's
  honesty pitch ("cheapest honest verification", L195-196) inverts: builders
  will "verify" against a hand that lies about smoothness. Which quantity
  does the hand display: fourth-shaft angle, beat count, or quantised
  fourth-shaft angle?
- **Fix (drop-in):** Pick one sentence: either (a) "Seconds hand = fourth
  arbor angle, continuous; delete 'stepping'" — recommended, honest; or
  (b) "Seconds hand angle = fourth-shaft angle quantised to ⅙-turn steps at
  beat boundaries; caption states this is a display quantisation, not
  coaxial drive" and fix L193-197 accordingly. State the wrong-spare
  behaviour under the chosen model in B7's row.

### B6. Unresolved "builder picks" decisions that are UX-visible

- **Location:** wrong-layer drop L141-143 ("builder picks one") vs firm
  auto-switch L407-411; beforeunload "plan picks yes/no" L435-436; redo
  "cheap, should" L438; slider "may interpolate" L299; tolerance/grid/magnet
  left entirely open L603; mobile/pinch contradictions L85-89 vs L303-304.
- **Problem:** `writing-plans` cannot plan around coin flips on visible
  behaviour. The wrong-layer text also describes a scenario the later text
  makes impossible (tray drops auto-switch to home layer, L407-410; moving
  placed parts between layers unsupported, L410-411 — so when does a
  "wrong-layer drop" ever occur?).
- **Fix (drop-in):** Decide each in the doc, one line each: wrong-layer =
  auto-switch only, delete the ghosted alternative and the first-run
  wrong-layer beat (or define the remaining case: dragging a *bridge* while
  on Gear-train layer); beforeunload = yes/no (recommend: no prompt,
  landing copy already warns "lives in this tab", L434-435 — a prompt is
  friction with no recovery value since refresh loses state anyway); redo =
  cut from v1 (Recommendations R2) or require it; speed = presets only, no
  slider, in v1; tolerance/magnet/grid: give bands + the invariant "grid
  step must be ≤ tolerance so keyboard-only placement can always mesh"
  (currently unsatisfiable-by-construction risk); mobile = "Learn-first,
  sim usable but not acceptance-tested below 900px" **or** pinch is
  acceptance — pick one.

### B7. Accessibility contract missing; sensory equivalents cancel each other

- **Location:** beat flash as audio equivalent L293-294; reduced-motion
  disabling flash/glitch/typed reveal L351-352; keyboard fragments
  L130-131, L300, L304, L415-416; contrast L350-351.
- **Problem:** As noted in lens 5: reduced-motion + sound-off users lose the
  tick entirely; flashing at 6 beats/s (REAL) + glitch has no safety bound;
  canvas parts have no AT representation; tray acquisition is pointer-only.
  Contrast ≥4.5:1 is specified for sub-captions only, and pixel-font minimum
  size is "in CSS px regardless of canvas scale" (L349-350) with no number.
- **Fix (drop-in):** Add an Accessibility paragraph: WCAG 2.2 AA target;
  captions in an `aria-live=polite` region (one at a time already); every
  part/tray/layer/transport control keyboard-reachable with visible focus;
  keyboard placement path (select tray item → Enter places at plate centre →
  arrows nudge → magnet rules apply); tick equivalent that survives
  reduced-motion (text/state readout "BEAT 142 · IMPULSE", not flash);
  flash/glitch rate cap (no luminance flash >3×/s by default at REAL —
  beat indicator becomes steady-state motion, not flashing); minimum caption
  size number (e.g. 16 CSS px); colour never sole carrier (already partial,
  L251-252 — extend to red locked-cycle, which does have caption + pulse,
  state it).

### B8. No testable core, unassertable acceptance, impractical determinism probe

- **Location:** determinism L439-444; acceptance L615-646; perf L93-95;
  screenshot check L354-357.
- **Problem:** (i) Probe runs 10 wall-minutes at STUDY — unusable in CI or
  review. (ii) `≈` numbers throughout acceptance (B4) cannot fail a build.
  (iii) 3-minute first-user test (L615-617) has no protocol. (iv) Nothing
  requires the sim core to be importable without Three.js/DOM, so B1–B10
  can only be tested by clicking through a WebGL app. (v) "Mid-range
  laptop" and screenshot checks have no device/viewport/threshold.
- **Fix (drop-in):** Add "Verification" subsection: pure TS sim core (graph
  solver + phase kinem. + amplitude) with **no Three.js/DOM imports**,
  exercised headlessly; determinism = fast-forward 60 sim-seconds headless
  ×2 runs (fixed step accumulator seeded identically), assert exact beat
  count + final phase equality; B1–B10 each become a named headless fixture
  (build JSON → solve → assert state/angles within stated tolerances);
  acceptance numbers rewritten as ranges with measurement points (use B4's);
  user test = "3 of 4 first-time testers mesh barrel→centre within 3 min,
  unmoderated remote, think-aloud not required" (or drop the timed claim to
  a manual exploratory check and say so); perf budget restated as measured
  frame-time p95 <16.7 ms at REAL on a named reference (e.g. M-series/
  integrated-GPU laptop class) via `?debug=1` FPS readout *in dev builds
  only*; screenshot check = named viewport + example fixture + human
  checklist at PR-preview (L532-534), not automated pixel diff in v1.

### B9. `?train=example` deep link silently destroys builds; validation underspecified

- **Location:** L517-526 (deep-link contract), L519 exception.
- **Problem:** Hostile/shared link → non-empty build replaced; undo is
  undiscoverable in the moment and snapshot is in-session only (L432-438).
  Also `?focus` "only with `?part=`" (L523) leaves combined/invalid combos
  to invention, and `?speed=` "next-Play speed" (L524) interacts with
  first-Play-defaults-to-STUDY (L300) unstated.
- **Fix (drop-in):** "?train=example on a non-empty plate does **not**
  replace immediately: shows confirm caption-bar 'Replace current build
  with example train? [Replace] [Keep mine]' (keyboard reachable), Replace
  = one undoable transaction. On empty plate it loads directly." Plus:
  "All params validated against allowlists (train ∈ {example};
  speed ∈ {study,slow,real}; part/focus ∈ registry slugs); unknown/oversize
  values ignored with tray caption; params never rendered via innerHTML;
  instance names are textContent only." State speed-param vs first-Play
  default precedence (param wins for next Play only).

### B10. PartDef schema doesn't fit the registry; single-sourcing claim overreaches

- **Location:** PartDef definition L551-561; 13-slug registry L573-579;
  dynamic captions L225-229, L403-405; instance naming L402-403.
- **Problem:** (i) `PartDef` is defined by geared-part fields (teeth,
  module, pitch radii, sub-planes) but the registry includes non-parts:
  `going-train` (overview), `bridges-and-cocks`, `mainplate-and-jewels`,
  `dial`, `hands` — most have no teeth/module/sub-plane. Build-fail gates
  (L558-560) will either force dummy fields or fail forever. (ii) "Numbers
  live only in PartDef — one edit updates sim + Learn" (L561) is true, but
  captions are largely **computed** (implied periods from graph, conflict
  instance+teeth text L404-405, state captions) — they cannot be
  "generated from the same content records (no duplicated text anywhere)"
  (L644-646) as static JSON. The captions-only JSON split (L556-557) needs
  to say which strings are static (Tier 1/2/3 lines) vs computed templates.
  (iii) Instance id `centre-wheel-3` " = deep-link slug" (L403) conflates
  instance ids with public type slugs (L521-523, L525): `?part=centre-wheel`
  with three placed centres — which is selected? Unstated.
- **Fix (drop-in):** Split schema: `PartDef` (placeable, geared/structural)
  vs `LearnPage` (slug, title, group) with 1:1 or 1:n mapping; overview
  pages are LearnPages without PartDefs; dial/hands/bridges PartDefs carry
  `geared: false` and null teeth/module explicitly (no dummy numbers).
  State caption split: static tier lines via captions JSON; computed
  templates in sim code with slots `{instance} {teeth} {period}` — that is
  the duplication boundary, and tests assert slots exist. Fix deep-link
  rule: "`?part=` selects the type: highlights tray item and selects the
  *first* placed instance (plate order); instance ids are not URL-addressable
  in v1" (delete L403's slug claim).

### B11. Governance assumed but not decided: repo, CI, IP, licences

- **Location:** "No codebase, no git repo yet" L90-92 vs branch/preview
  model L532-538; demo/IP L21-24, L490, L588-589; font L527-528; skill
  paragraph L370-375.
- **Problem:** Per-PR previews, screenshot acceptance, and build gates all
  presuppose git + CI + a Vercel Git integration that the constraints section
  says don't exist, with no decision recorded. Landing visual could be built
  from branded demo frames — the banned implication (L588-589). Self-hosted
  pixel font is an unlicensed asset until proven otherwise. Timeline/history
  dates (L580-589) are asserted as fact with sources living in another doc
  (Audit 3 §6.5) — a single-copy dependency that will rot or drift.
- **Fix (drop-in):** Add "Project setup decisions (builder creates, spec
  requires)": git repo + `main` production branch + PR previews with
  Deployment Protection **on/off stated** (L536-537 currently defers this);
  CI runs build gates + headless B-fixtures (B8); no demo frames/footage on
  the site — landing visual is CSS/SVG-original or a Three.js-free poster
  render of *our* procedural parts; font chosen from OFL/verified licence
  with licence file committed; timeline entries carry `sourceUrl` in the
  content file itself (already gated L559 — extend: dates verified against
  linked source at authoring time, checker initials/date in file frontmatter
  optional). Delete the marketplace-skill paragraph from the design
  contract (move to a one-line implementation note "no external skills
  required", L371 already says this — the candidate list adds only risk).

### B12. Performance/render architecture is intent, not a budget

- **Location:** perf target L93-95; render approach L106-113; overlay
  exemption L469-471; caps L467-474; builder leftovers L610-611.
- **Problem:** "60 fps at Play ≤1× on a mid-range laptop" with PBR-ish
  shading at ⅓–¼ linear res + nearest upscale + pitch-ring overlay + UI
  layer + shadows is a stack of costs with no budget at any layer (draw
  calls per part type, shadow map size/on-off, render-target chain for
  pixelation, instancing key = type+teeth variant L468). 64-part cap is a
  refusal UX, not a perf proof — 64 geared parts * 3D extrusions may already
  blow the budget. "Pixel block ≤4px at 1080p" (L95) vs "block scales down
  on zoom-in" (L351-357) vs screenshot legibility at default framing are
  three rules that interact unstated (at fit-all zoom, is block capped at
  4px even if teeth vanish?).
- **Fix (drop-in):** Add budgets: shadowless v1 (fake AO via gradient —
  demos are top-down; shadows buy little), instancing/shared geometry per
  (type, teeth, module), overlay rings in a single 2D canvas/SVG layer
  synced by camera transform (not second WebGL pass), pixelation =
  one render target at 0.4× device pixels nearest-upscaled, block size =
  clamp(round(devicePixelRatio),1,4) scaled by zoom factor, legibility
  screenshot at default framing is the arbiter when rules conflict. Perf
  acceptance measured per B8. If budget missed, cut order already exists
  for audio (L335-336) — add render cut order (glitch → finishing textures
  → shadow/AO).

---

## Recommendations (non-blocking, in priority order)

- **R1. Cut finishing-nod textures from v1 scope** (Côtes de Genève,
  perlage, bevels, black polish, L361-369) to a "post-launch polish" list.
  They are cheap only until they aren't, and they compete with the
  screenshot-legibility acceptance (L354-357) that actually teaches.
- **R2. Cut redo from v1** (L438); undo with ~50 cap (L437) is enough.
  Re-add when persistence exists to justify snapshot discipline.
- **R3. Cut RGB-split glitch** (L358-360) or lifetime-limit it to caption
  transitions only; it fights the legibility anti-goal and adds a
  reduced-motion exception surface (B7).
- **R4. Delete the pixel-art/video-analysis skill candidates** (L370-375)
  from the spec. Keep "none required, none installed" (L371-372) as the
  whole paragraph. Install counts are not vetting (see B11).
- **R5. Fix the STUDY badge copy bug:** "STUDY ≈0.1×" (L298) captioned
  "3× SLOWER" (L301) — 0.1× is 10× slower. Either STUDY = ⅓× (rename
  SLOW) or badge text = "10× SLOWER". One-line fix, high embarrassment value.
- **R6. Name the sub-planes.** L165-168 introduces wheel/pinion planes
  "inside Gear train" but never lists them per part. One table in PartDef
  spec (part → wheel plane Y, pinion plane Y) removes a class of solver
  bugs. Also state dial/hands z-order within their layer (L163) and where
  hands sit relative to dial disc hole/arbor.
- **R7. Graph-solver edge enumerations for the plan:** self-mesh (part onto
  its own pinion), wheel meshing two pinions at exact distance both sides,
  meshing while running at STUDY (covered L390-392 — add headless fixture,
  B8), coincident-shaft spring-back vs magnet competition (L472-473 vs
  L129-130 — which wins at drop?).
- **R8. Caption queue priority spec:** one line — state-change captions
  preempt tier/encounter captions; lock/conflict > broken-link >
  milestone > tier; queue depth 1 (latest wins). Prevents the "spam"
  failure the one-at-a-time rule (L320) gestures at.
- **R9. Audio–visual tick coherence:** at REAL, tick gain "fading" (L333)
  + beat flash — state the beat indicator's REAL-speed form under B7's
  flash cap (e.g. counter increments, no flash). Also tick/tock
  alternation pitch (L332) is a nice teaching cue; assert it in B-fixtures
  only as "tick fires once per landing, never skipped/doubled" (L424) —
  already good, keep.
- **R10. Timeline sourcing hygiene:** dates in L580-589 are load-bearing
  claims (overcoil 1795 correction is a headline fix). Require the linked
  `sourceUrl` to actually support the date (B11) and pin Audit 3 §6.5 as
  *input*, not ongoing source of truth — content files become canonical.
- **R11. SEO/hosting facts need a date:** "verified against current Vercel
  docs" (L484-485) → add "(checked 2026-12-25)" and re-verify at plan time;
  custom domain TBD (L539-541) should be a launch checklist item, not spec
  text — until chosen, all-relative links (already stated) suffice.
- **R12. Static-site hardening (cheap, do at build):** Content-Security-Policy
  meta/header (`default-src 'self'`), `rel="noopener"` on source links,
  dependency lockfile committed, font licence file (B11). No SRI needed if
  assets self-hosted per L527 — say that instead of leaving it implicit.
  Also: `?debug=1` readout (L442) — dev/preview builds only, never
  production (name it in B8's fix; avoids a permanent hidden surface).
- **R13. "Solo/eye toggle" (L155) and Help auto-pause/restore (L500-501)
  interplay:** opening Help while paused-at-STUDY-mid-beat, then closing —
  "restores prior play state" must not resume a user who pressed Pause
  inside Help. One sentence in Help spec.
- **R14. Hairspring/stud mechanics visual:** balance cock carries the stud
  (fixed to bridge, L188-189) while hairspring inner end rotates with
  balance and outer end is fixed at stud — state the render rule (outer
  coil anchored at stud point on cock; if cock absent/unplaced, anchor at
  balance arbor offset — pick one) or the breathing animation (L184-186)
  will be improvised.
- **R15. Empty-plate cold visit (flow C, L516-517)** "shortened one-line
  onboarding" — write the line in the spec next to the 3-beat version
  (L139-141) so Learn-led arrivals aren't greeted with a caption for a
  context they skipped.

## Suggested ADR topics

1. **ADR-1 Render stack:** Three.js procedural extrusions + low-res
   pixelation pass vs 2D canvas — decision, cost accepted, cut order (B12).
   (This is the spec's biggest irreversible choice; it deserves its own doc.)
2. **ADR-2 Backward-causality constraint solver:** escapement-seeded exact-
   rational graph, cycle-consistency rule (B2), phase-driven kinematics
   (L379-382) — the correctness core of the product.
3. **ADR-3 No persistence / in-memory session state:** refresh = empty
   plate, URL-hash builds deferred (D-A1, L544-546) — revisit trigger
   stated (Phase 3 guided watches will pressure this).
4. **ADR-4 Static hosting & routing:** SSG/prerender + single `/simulator`
   shell on Vercel, cache/redirect contracts (L487-546) — revisit if custom
   domain or shareable builds land.
5. **ADR-5 PartDef/Learn single-sourcing boundary:** schema split and
   static-vs-computed caption boundary (B10).

## What already passes (keep verbatim in spirit)

Anti-goals (L70-81); parametric-parts rule (L74-76); backward causality as
teaching core (L221-230); B1–B10 matrix as acceptance shape (L452-463);
phase-frozen pause / single-tick rule (L422-424); honest-simplification
captioning (L185-192, L327-328); no-backend/no-persistence stance
(L478-479, L543-545); SPA-rejection (L481-482); audit trail (L657-675).
The overhaul above is surgery on ~15% of the text, not a rewrite.

---
*End of review. Verdict: NOT ready for writing-plans until B1–B12 are folded in.*
