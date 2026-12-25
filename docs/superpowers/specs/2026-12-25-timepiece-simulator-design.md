# Timepiece Simulator — Design (final pass after audits + spec-review overhaul)

Date: 2026-12-25
Status: Awaiting human approval, then implementation plan (writing-plans).
Overhaul: gjalla-spec-review applied via `npx skills use` (not installed);
its 12 blocking items B1–B12 folded in — see
`2026-12-25-timepiece-spec-review-overhaul.md`.
Sources folded in:
- `2026-12-25-timepiece-audit-horology.md` (Audit 1 — online-verified
  horology accuracy; §§1–7, corrections C1–C11)
- `2026-12-25-timepiece-audit-game-design.md` (Audit 2 — fresh-eyes
  game/learning design)
- `2026-12-25-timepiece-audit-simulation-screens.md` (Audit 3 —
  simulation completeness, screens/user flow/Vercel site, horology
  learning pages; drop-ins M-A1…M-A11)

## Intent

A website horology learning game. The user takes the pieces of a watch
movement, places them on a 2D grid over the mainplate, stacks them through
named Y/depth layers, presses Play, and watches the movement they built
actually run — gears meshing, escapement ticking, balance beating.

The visual target is the art style of the two demo videos in `demos/`
(Audemars Piguet Royal Oak rebuild; Omega Speedmaster scatter/rebuild):
dark, chunky-pixel renders of polished metal movements with pixel-font
captions naming each part as it appears.

## Why

Learning horology by assembling and running a movement, not by reading
about one. Correct placement should be discoverable by experimenting:
when gear teeth truly mesh, the train comes alive; elsewhere, nothing
runs. The demos teach the same lesson visually — part names + close-ups
of the escapement cutting time ("TICK! This is where time is cut").

## Goals

1. **Sandbox first (Phase 1).** Parts tray, 2D grid work area, named
   Y-layer selection, drag parts onto the plate, remove/reposition them.
2. **Building physics (Phase 2).** Placed parts interact physically:
   gears mesh only when teeth meet; the train is driven by the mainspring
   barrel and gated by the escapement; Play/Pause + speed presets
   (STUDY slow-motion → REAL) to study the motion.
3. **Highest-quality demo-matching art.** Smooth-shaded metal parts
   rendered in real time and forced through a low-resolution/pixelation
   pass, reproducing the demos' look rather than approximating it with
   flat shapes.
4. **Named watches later (Phase 3, out of scope for the first build).**
   Guided rebuilds of specific watches (the demo AP/Omega pattern:
   explode → rebuild piece by piece) unlocking/using the sandbox built
   in Phases 1–2.
5. **A real website around the simulator (Audit 3).** Vercel-hosted
   static site: landing page, the simulator at `/simulator`, and a
   horology **Learn** section (part pages + timeline) shipped with
   Phases 1–2 as static content, single-sourced with the in-sim
   captions. See "Website, screens & hosting" and "Horology learning
   pages" below.

## Non-goals (first build)

- Branded watches, guided rebuilds, win/lose scoring, accounts, backend,
  persistence beyond the session (Phase 3+). Milestone captions (below)
  are the only progression in Phases 1–2; they gate nothing.
- Winding/power-reserve drain: the mainspring never runs down in the
  sandbox. (Verified consistent — Audit 1 §2.4.)
- Free continuous height slider: layers are the named movement levels
  only.
- Manual part rotation in Phases 1–2 (tooth phase auto-aligns; see
  Physics). Orbit/tumble camera. Mobile-first/touch-perfect assembly
  (breakpoint behaviour below substitutes).

## Anti-goals

- A toy where every placed gear spins regardless of meshing. Explicitly
  rejected: that teaches nothing and contradicts the learning purpose.
- Fixed pre-drawn sprites whose teeth/sizes disagree with the physics.
  Gear geometry must be parametric (generated from the same teeth count
  and size parameters the physics uses).
- Hand-made flat pixel art imitating the demos. The demos are smooth
  renders pixelated after the fact; the app reproduces that production
  effect, not the pixel grid itself.
- Silent failure: every physics state the player can create must have a
  distinct in-world visual signal (Audit 2 §2), without reading text.

## Constraints

- Browser website (no install). Desktop-first, mouse drag-and-drop via
  Pointer Events (so basic touch drag works). **Mobile decision
  (overhaul B6): below ~900px the site is Learn-first** — landing
  CTA copy switches to "Best on desktop — Learn works anywhere",
  Learn is the mobile product, the sim is usable (tray→bottom strip,
  plate pannable, basic drag) but **not acceptance-tested below
  900px**; pinch-zoom exists if the pointer supports it but fine
  meshing on touch is explicitly not an acceptance criterion.
- The existing project folder contains only `demos/` (two 720×1280
  vertical videos). No codebase, no git repo yet, no chosen stack —
  stack choices below are the designer's calls, flagged as such.
- Must stay interactive (perf budget + measurement protocol under
  Verification; internal render ≈0.4× device pixels, nearest-
  neighbour upscale, pixel block ≤4px at 1080p default framing).
- Target movement: 21,600 vph / 3 Hz balance / 6 beats per second,
  matching the demos' "6 beats per second" captions.

## Approaches considered

1. **2D canvas, procedurally drawn parts** (vector gears, gradient
   shading, low-res upscale). Dragging, layers, and meshing are natural
   in 2D and gears stay parametric. Rejected: visibly flatter than the
   demos; the user asked for highest quality, and the demo look is
   shaded 3D forced pixelated.
2. **Real-time 3D (Three.js), procedural parts, pixelated render.**
   Extruded gear geometry generated from teeth count/size, PBR-style
   metal materials, orthographic top-down camera, literal Y layers,
   render at low internal resolution upscaled nearest-neighbour
   (RGB glitch cut from v1 in overhaul — see Art). Closest to how
   the demos were made, makes
   layer depth real, keeps geometry parametric. Cost: most build
   complexity (meshing shapes, bridges, raycast dragging onto layer
   planes). **Chosen** — highest quality per the user's direction.
3. **Blender pre-rendered sprites assembled in 2D.** Best possible look
   per part, rejected because fixed sprites clash with parametric
   meshing (the physics' teeth counts/sizes would diverge from the
   pictures, visible precisely in slow-motion) and every art change
   needs a re-render pipeline.

## The design (Phases 1–2)

### Work area, placement, first run

- A mainplate seen top-down, with a fine placement grid as a visual
  reference. **Grid snap is for free placement only; mesh magnet-snap
  wins within tolerance** (Audit 2 M1.2): while dragging a wheel/pinion
  near a mateable element, both pitch circles are drawn; within ~2×
  tolerance they brighten; within tolerance (±2% of centre distance as
  the builder's starting number, tunable ±1–3%) release magnet-snaps
  to exact centre distance. **Invariant (overhaul B6): grid step ≤
  mesh tolerance**, so keyboard-only placement can always mesh;
  arrows nudge in ¼-grid steps (Shift = 1⁄16), Delete removes to
  tray, Esc deselects.
- Shafts clamp to the plate disc; coincident shafts are rejected with a
  nudge-apart + caption; overlap without meshing is allowed but never
  engages. Tooth phase is **auto-aligned** on engagement; parts carry
  shaft angle in the data model but Phases 1–2 expose no rotate handle.
- Tray items are grouped (Barrel / Going train / Escapement /
  Furniture / Dial) and labelled with teeth/pitch sub-labels
  ("Centre — 80T wheel / 12 leaves pinion"): size is the puzzle input.
- **First run:** app opens on the Gear train layer over an empty plate,
  with a 3-beat dismissible caption onboarding (demo style, never a
  modal): drag barrel → mesh centre pinion → "Meshed — the teeth are
  talking now." There is no
  wrong-layer drop (overhaul B6): tray parts always land on their
  home layer and the tab auto-switches (see Layers). The one-line
  shortened cold-visit onboarding (overhaul R15) is: "Drag parts
  on. Mesh them. Press Play — or load the example train."
  A persistent **"Load example train"** button places the validated
  correct train (below) at true mesh distances, for the player to run,
  then break apart and rebuild.
- **Undo (Ctrl+Z/button), Clear plate (undoable), Duplicate selected**
  are Phase 1 requirements (in-session only). Save/export is deferred.

### Layers (Y levels)

Named movement layers, selected one at a time; editing happens on the
selected level, other levels render ghosted — Gear train 35%, Bridges
25%, Dial & hands 20% opacity when inactive (numbers are the designer's
call), each with a solo/eye toggle (an opaque dial must not be able to
hide a running train). Picking raycasts the **active layer first** so
upper layers never block dragging below. The app opens on Gear train.

1. `Mainplate` — permanent plate plus decorative jewels/screws that live here.
2. `Gear train` — barrel, compound train, escape wheel, pallet fork,
   balance (see escapement call below).
3. `Bridges` — hover above the train, holding pivots (balance cock here).
4. `Dial & hands` — dial disc below hands; hands stack hour under
   minute under seconds (R6 z-order), each on its arbor hole through
   the dial centre stack.

Meshing occurs between elements of the **Gear train layer family at
overlapping sub-planes** (Audit 1 C1: each train part carries a named
`wheel plane` and `pinion plane` inside Gear train, offset in Y; a mesh
needs a wheel-plane element overlapping a pinion-plane element). The
pallet fork and balance live on Gear train so the player can couple
them; escapement heights are separate (stones co-planar with escape
teeth, impulse jewel in fork slot, guard pin facing safety roller).

### Parts (Phase 1 tray = full basic movement)

- Mainspring barrel (power source; external great wheel drives the
  first pinion)
- Centre, third, fourth — **compound wheel & pinion parts** (decided):
  each is a big wheel driven by the previous part's small pinion, both
  on one shaft at different sub-heights. Pinions have fewer, sturdier
  leaves and a different profile — not scaled-down wheels.
- Escape wheel (15 club teeth, steel; distinct pointed profile)
- Pallet fork (entry/exit ruby pallet stones, horns, guard pin,
  banking pins)
- Balance wheel + roller (impulse jewel, safety roller) + flat-spiral
  hairspring (breathing animation; caption states flat vs overcoil
  simplification — overcoil geometry deferred)
- Bridges/cocks and mainplate furniture (Audit 1 C8): bridges are
  structural — jewel bearings aligned over each pivot, balance cock
  carrying top balance jewel, shock spring and hairspring stud.
  Captioned v1 simplification: removing a bridge does not stop the
  train (in a real movement the pivots would have nothing to run in);
  bridges never gear.
- Dial & hands: dial disc; minute/seconds hands. **Hands are driven
  when placed coaxial with their arbor** (minute on centre arbor at
  1 rev/h; seconds on fourth arbor showing that arbor's continuous
  angle (it sweeps — a rigid coaxial hand cannot step) —
  Audit 1 C6/M7; the cheapest honest verification a builder has).
  Off-arbor hands are inert and the caption says which case applies.
  Hour hand/motion work is Phase 3.
- Duplicates/spares of various sizes for free experimentation.
  **Barrels are unconstrained nodes (overhaul B2, correcting Audit 1
  C10):** a barrel imposes no speed, so any number of barrels in a
  tree component run happily — there is no barrel-count rule and no
  special case. Conflict arises only from an inconsistent cycle
  (below); caption for a locked cycle names the cycle, never "two
  barrels fight" unless the cycle actually includes both.
- **Illustrative correct train** (Audit 1 §2.1, derived from ETA 6497
  counts + documented barrel pair; labelled "illustrative", not a
  calibre): barrel 84T → centre pinion 12 → centre wheel 80T → third
  pinion 10 → third wheel 60T → fourth pinion 8 → fourth wheel 120T →
  escape pinion 10 → escape wheel 15T. Periods: barrel 7 h, centre
  1 rev/h, third 7.5 min, fourth 1 rev/min, escape 1 rev/5 s; overall
  barrel→escape 5,040:1, centre→escape 720:1.
- Every part is parametric: teeth count, pitch size/module, sub-height;
  the same parameters drive mesh geometry, rendering, and physics.
- **Mating matrix (Audit 2 M2.3 + Audit 1 C5):** any big wheel may mesh
  with any pinion **of matching module** (barrel great wheel included;
  barrel/escape arbors never act as driven pinions). Wheel–wheel and
  pinion–pinion pairs never engage. The escape wheel engages only the
  pallet fork. Module mismatch never meshes at any distance.

### Physics (Phase 2 core)

- **Causality runs backwards from the escapement (Audit 1 C4).** The
  balance/hairspring fixes the beat rate; the escape wheel advances
  exactly half a tooth (12° for 15T) per beat, dwell–unlock–impulse–
  drop–lock; every upstream shaft speed is *derived* by propagating
  that stepping constraint back through the mesh ratios. The UI shows
  implied shaft periods (e.g. "centre wheel: 48 min per turn" after
  swapping in a 96T spare — a designed aha-moment, Tier 3; the part
  inspector shows teeth/leaves, module, mesh partners, and implied
  vs canonical period). The barrel is the torque source standing
  behind the train, never a fixed-speed driver.
- **Meshing:** wheel↔pinion engage only at centre distance = sum of
  pitch radii within tolerance, same module, overlapping sub-planes.
  Ratio = wheel teeth ÷ pinion leaves; direction alternates per mesh;
  tooth phase auto-aligns (gap straddling the line of centres, profile
  clearance) so teeth visibly interleave in slow-motion. A mismatched-
  module pair at correct distance shows a distinct "close but wrong
  pitch" drag hint and never meshes.
- **Topology / solver semantics (overhaul B2 — formal rule):** nodes =
  shafts; edges = meshes with **signed exact-rational ratio** (integer
  teeth; direction alternates per mesh). The engaged escapement seeds
  the escape node's rate; rates propagate by BFS. A component runs
  iff every cycle is consistent: **signed ratio product around each
  cycle = 1, sign included** (odd cycles are inconsistent by sign at
  any ratio). Inconsistent cycle → that component locks (never
  silently averaged) and the **minimal inconsistent cycle pulses
  red** with caption "Locked — this loop asks for two speeds at
  once. Remove one link in the red loop."
  Barrels contribute no rate constraint. Two escape wheels / two
  coupled balances in one component: the second escapement coupling
  is refused with caption (one rate-setter per component) — builder
  states the exact refusal text. Edge cases for headless fixtures
  (overhaul R7): self-mesh refused; a wheel meshing two pinions at
  exact distance is legal and decided by cycle consistency;
  coincident-shaft spring-back wins over magnet-snap at drop.
- **Escapement coupling definition (Audit 1 C2 + overhaul B3):** the
  fork is one rigid placed part of fixed built-in geometry. Two
  distance constraints must both hold for coupling: (i) escape centre
  → pallet arbor = R/cos30° ≈ 1.155R (R = escape pitch radius; stones
  span 60°/2½ teeth at ±30°), tolerance ±3% of R (builder may tune
  inside ±1–5%); (ii) pallet arbor → balance staff = fork length +
  roller-jewel radius, fixed at build time for ≈52° lift angle,
  tolerance ±0.15 mm at canonical scale (state tolerance in mm at
  1 unit = 1 mm; builder may tune inside ±0.05–0.3 mm). Orientation:
  the fork auto-orients as a rigid unit on the escape→pallet→balance
  line of centres when both distances are within tolerance (pallet
  arms reach around the wheel; horns/guard pin toward the balance);
  there is no manual fork rotation. **Coupled iff both (i) and (ii)
  hold**; each reach ring is drawn while dragging and turns green+
  brightened **independently**, so a near-miss captions *which*
  distance is wrong. Jewel-in-tolerance = the balance's impulse-jewel
  path crosses the fork slot centreline when (ii) holds. Moving any
  of escape/fork/balance breaks coupling with a caption naming the
  moved part — never silently. Fork travel ≈10° total between
  bankings; banking pins travel with the fork assembly.
- **Amplitude model (overhaul B4 — single definition, replaces all
  ≈ ranges):** amplitude = peak angle from equilibrium, one side.
  Coupled-and-running: held at **290° ±10°** (energy injected at
  impulse). Coupled-but-train-locked (B6) or uncoupled: exponential
  decay, half-life **20 s sim-time ±5 s**. Flick sets amplitude
  clamped to [0°, 315°]. Acceptance (example train, headless):
  amplitude within 290° ±15° measured peak-from-equilibrium at 10 s
  after first beat. Inspector shows the live number.
- **Escapement staging per beat (slow-motion):** dwell locked (draw
  holds fork to banking) → jewel enters horns → brief draw-recoil
  backwards (unlock, ≈1–2° of escape wheel — the only backward motion
  in the machine) → shared impulse (tooth on pallet, then pallet on
  club face) → drop → lock on opposite stone = the tick (sound fires
  here, at landing, not at impulse start). At STUDY speed the current
  phase is captioned (LOCK / UNLOCK·DRAW / IMPULSE / DROP), walked
  through once on first engagement. Contact only within ≈±26° of
  centre; the rest is free arc.
- **Balance when uncoupled (Audit 1 C3/M4):** still swings freely and
  slowly decays (detached escapement) — "locked still" applies to the
  *train only*. A coupled balance with a locked train still swings its
  free arc. The player can flick/re-flick the balance to restart its
  swing; the inspector shows live amplitude per the model above with
  "21,600 vph · 3 Hz · 6 beats/s · lift 52°".
  Fork travel stays ≈10° banking-to-banking — never exaggerated to
  balance scale. This is the single most instructive behaviour in
  the app.
- **Non-running states are distinct and honest (Audit 1 M5 + Audit 2
  M1.5):** (a) fork engaged, balance absent/uncoupled → train locked
  at the pallets ("locked — the balance is missing; nothing is
  counting", with a bounded torque strain/shiver on Play, never
  free-running); (b) fork disengaged from escape wheel → ungated
  train visibly spins down and stalls under friction ("no
  escapement: the train runs down in seconds, not hours"); (c)
  unpowered parts stay still. Pressing Play with an incomplete chain
  captions the **first missing link in power order** (from the mesh
  graph).

### Feedback signals (Audit 2 §2 — adopted as requirements)

Every player-creatable state has a distinct in-world signal: near-mesh
(pitch circles brighten, no caption spam) → meshed (magnet snap +
pulse ring + first-time caption "Meshed — the teeth are talking
now.") → powered-ungated (strain + "Power is waiting…" caption) →
locked/conflict (red cycle pulse + caption)
→ escapement engaged (reach rings green/bright, leader-line labels
"Pallet fork" / "Escape wheel" on first engagement, beat flash at
pallets) → complete chain running (power path softly lit, milestones
then silence). Beat indicator doubles as the non-audio tick equivalent
(disable under reduced-motion).

### Play controls

- Play/Pause (Space), speed **presets only (no slider in v1): STUDY
  0.1× / SLOW ⅓× / REAL 1×**. First Play defaults to **STUDY** with an
  in-world badge in the demos' spirit at calmer volume ("Study speed
  · 10× slower" / "Slow · 3× slower" — badge text must match the
  actual multiplier;
  overhaul R5). At REAL the balance beats
  6×/s — blurriness is the speed, captioned as such.
- Camera: top-down orthographic with **pan (drag empty plate), zoom
  (wheel/pinch: whole plate → escapement fills screen), double-click
  part to centre, F = fit all**. Orbit/tumble out of scope. (Audit 2:
  the demos' hard zooms are a teaching device, retained here.)

### Milestones (quiet progression, gates nothing)

Calm demo-grammar captions (sentence case, no exclamation shouting —
see Theme & tone), no score/timers/grades/persistence: 1 first
placement → 2 **first mesh** "Meshed — the teeth are talking now" →
3 first powered pair "Power is waiting — add the escape wheel, fork
and balance to let it beat" → 4 chain reaches escape "Nearly there —
fork and balance next" → 5 **first beat** "It's ticking — this is
where time is cut" → 6 sustained run 10 s "21,600 beats an hour,
quietly" → 7 full dress (bridges+dial over a running train, which
must not stop it) "Dressed — the bridges hold, the dial watches" → 8
conflict survived (deferred polish). Plus dismissible free-play
prompts ("Try branching the train…") that stop after the first beat.
**Example-train rule (overhaul B1):** loading the example train does
not fire milestones 2–5 and does not unlock Tier 3 — it runs with
caption "Example train — now take it apart and rebuild it, piece by
piece".
Milestones/Tier-3 fire only on user-placed parts, so "user learned"
is never conflated with "user clicked".

### Captions & learning staging

One caption at a time, top-left safe zone, auto-fading (~4 s); typed
reveal only on first encounter of a part/state. **Queue rule
(overhaul R8):** single-slot queue, latest wins; priority lock/
conflict > broken-running-chain > milestone/first-beat > mesh/
placement > Tier-1 encounter; a higher-priority caption pre-empts,
lower-priority queued events are dropped, never stacked. Three tiers per part:
Tier 1 encounter (name + role ≤7 words, suppressed after 3 showings,
e.g. "Pallet fork — cuts the power into beats") → Tier 2 in-context
("Meshed — 60 teeth drive 8 leaves: watch the small one spin
faster") → Tier 3 mastery after first successful run, numbers
included ("Fourth wheel — one turn a minute"). Tier-3 facts never
appear before the first beat. Decorative parts say so ("Bridge —
holds the pivots in jewels; here it doesn't tune the running");
hands say whether driven.

### Audio (generated, no assets)

Mesh-snap click · tick/tock at drop→lock landing (gain speed-scaled,
fading at REAL) · lock thunk · one soft first-beat chime. Sound on after first
Play click (autoplay gesture), prominent mute in transport bar.
Rejected: music, gear loops, voice. Cut order if budget forces:
chime → thunk → tick (mesh click stays last).

### Accessibility (overhaul B7 — contract, not aspiration)

Target **WCAG 2.2 AA**. Captions live in an `aria-live="polite"`
region (one at a time already; state changes announced, beat ticks
not). Every tray item, layer tab, transport control and inspector
action is keyboard-reachable with a visible focus ring; keyboard
placement path: select tray item → Enter places at plate centre →
arrows nudge (magnet rules apply) → Space plays. Canvas parts carry
text/instance names in the DOM order for assistive tech (inspector
list mirrors placed instances). Colour is never the sole carrier
(in-tolerance = green **and** brightened; locked cycle = red pulse
**and** caption **and** selectable loop). Tick equivalent that
survives `prefers-reduced-motion` and mute: a text/state readout
("Beat 142 · impulse" phase label) — flash is an enhancement, never
the only equivalent. **Flash-rate cap:** no luminance-flashing
element exceeds 3 flashes/s by default; at REAL speed the beat
indicator is a steady-state counter/progress, not a flash.
Minimum caption size 16 CSS px; contrast ≥4.5:1 for all caption
text. `prefers-reduced-motion` disables typed reveal + beat flash.

### Art direction (from the demo audit, as amended by Audit 2)

- **Production effect:** smooth metal shading (gradients, soft shadows,
  specular highlights) rendered at low resolution then upscaled with
  chunky nearest-neighbour pixels — reproduce the effect in the render
  pipeline, don't hand-pixelate.
- **Palette:** near-black indigo/purple background (the demos'
  starfield; the wood workbench is bookend-only and not needed),
  brushed steel greys, gold/brass wheels, ruby-red jewel accents, blue
  hairspring, navy dial.
- **Theme & tone — calm (human change request, 2026-12-25):** the
  graphics/rendering stay as audited; the *voice* changes from the
  demos' shouting arcade energy to a calm, relaxing register.
  Rules for all app copy (landing, captions, badges, milestones,
  loading/error text, Learn headings): **sentence case** — no
  ALL-CAPS headings, no exclamation-led copy ("Meshed — the teeth
  are talking now." not "MESHED!"); at most the rare exclamation,
  never in state/error text; plain, warm verbs (ticking, resting,
  waiting, breathing) over hype verbs; short quiet sentences.
  Landing hero becomes e.g. "Build a watch, piece by piece." with
  sub-copy "Place the parts, listen for the mesh, and watch the
  escapement cut time — at your own pace." Demo caption text
  quoted/described in docs stays as-is (historical reference);
  only the app's own copy follows this rule. Content validation
  gates add: Tier-1/2/3 lines and Learn headings must not match
  ALL-CAPS (>80% uppercase letters) — build fails (Task 3/plan).
- **Type:** pixel-flavoured display font **with true lowercase**
  (OFL licence per B11; uppercase-only pixel fonts like Press
  Start 2P are disqualified by the tone rule) for headings in soft
  warm gold (not hot yellow), with off-white sub-captions in a
  calm readable sans; typed-on reveal per caption rules above but
  slower/gentler (fade-in preferred; typed reveal only first
  encounter). Minimum caption size in CSS px regardless of canvas
  scale; contrast ≥4.5:1 for sub-captions (minimum 16 CSS px);
  `prefers-reduced-motion` disables typed reveal and beat flash
  (tick equivalent then survives as text readout — see
  Accessibility below). RGB-split glitch is **cut from v1**
  (overhaul R3: fights legibility, adds reduced-motion surface;
  revisit post-v1 for caption transitions only).
- **Legibility wins over chunk at default framing:** pixel block must
  not erase pinion/pallet teeth. Acceptance includes a **screenshot
  check**: at default framing in STUDY speed, a meshed pair's
  interleaving teeth are distinguishable; default framing starts
  closer if needed, block size scales on zoom-in.
- **Motion dressing:** speed badges in-world; camera stays top-down
  (pan/zoom allowed, tumbles not). (Glitch cut from v1 — see Type.)
- **Finishing nods (Audit 1 §5.1, ranked; overhaul R1):** in v1 —
  jewel bearings with polished sinks over pivots and heat-blued
  screws (geometry/material in palette). **Deferred to post-launch
  polish:** Côtes de Genève striping, perlage, bevels/black polish,
  Incabloc-style shock spring visual, engraving/snailing — they
  compete with the legibility acceptance that actually teaches;
  add only after the screenshot check passes without them. Barrel
  caption guard: "one turn ≈7 hours · torque steady in the sandbox"
  — never a reserve countdown.
- Hairspring anchor rule (overhaul R14): outer coil anchored at the
  stud point on the (placed) balance cock; if no balance cock is
  placed, anchor at a fixed offset from the balance arbor (builder
  states the offset constant). Inner coil rotates with balance.
- No external agent skills are required by this design and none is
  installed for it (overhaul R4/B11: install counts are not vetting).

### Editing a running watch (Audit 3 §2 — exact behaviours)

Core principle: **phase-driven, not contact-integrated** — balance
angle is a function of a simulation clock, escape-wheel angle a
function of beat phase, and edits are transactional graph edits taking
effect at a step boundary, never mid-step.

- **Grab = lift out now:** pointer-down to move a meshed/running part
  removes it from the mesh graph immediately (shaft angle freezes);
  remaining graph re-solves next step; transport keeps running (no
  auto-pause). Caption only if state changes ("Escape wheel moved —
  the fork lost the beat"). Esc during drag reverts exactly. Keyboard
  nudge = grab-then-nudge; rejoins only via magnet tolerance.
- **Drop:** re-solve on release; phase auto-aligns modulo one pitch
  (never a visible jump >½ pitch); conflict created at drop locks at
  release with red loop + caption.
- **Remove while running:** immediate + undoable; consequences
  recomputed (balance removed mid-impulse → escape settles ≤12°
  forward to nearest lock, no tick; fork removed → spin-down per
  matrix; mid-train removed → downstream still). Caption names first
  broken link in power order.
- **Duplicate:** new instance offset one diagonal grid step, selected,
  original untouched. **Clear:** undo snapshot, no dialog. **Load
  example train:** one undoable transaction, clock reset to clean
  beat boundary, paused at STUDY.
- **Instance naming:** stable per-type monotonic counter, never reused
  in session (`Centre wheel 3`, internal id `centre-wheel-3`; deep
  links address the **type slug** `centre-wheel`, never instance ids).
  Conflict captions name instance + teeth ("Locked — Centre wheel 2
  (80T) is being asked for two speeds at once…").
- **Layer switching is view-only** while running (never pauses/
  re-solves). Parts drop onto their **home layer** (trains/escapement
  → Gear train; bridges → Bridges; dial/hands → Dial & hands;
  furniture → Mainplate) and the tab auto-switches with a first-time
  caption. Moving a placed part between layers is unsupported in
  Phases 1–2. A "train running underneath" dot shows when the dial
  covers a running train.
- **Balance flick:** grabbing the balance **rim** and dragging
  tangentially ≥20° flicks (amplitude ∝ flick speed, clamped [0°,
  315°] per the amplitude model); grabbing the centre/collet moves
  it. Inspector "Flick balance" button is the keyboard path.
  Uncoupled/undriven balance decays per the model (20 s half-life);
  flick is not an edit, not undoable, doesn't affect coupling.

### Pause / speed inside a beat; determinism (Audit 3 §§2.2, 2.7)

- Pause freezes the clock **at the current phase fraction** (mid-
  recoil, mid-drop included); resume continues the same segment;
  tick fires only when DROP completes — never skipped/doubled.
  Paused-at-STUDY label shows frozen phase ("Paused — impulse").
- Speed change preserves phase fraction/balance angle/amplitude,
  rescales rate only; while paused it applies on resume (badge
  updates immediately). Speed is a multiplier on sim-time flow.
- Fixed-step accumulator (builder default 1/240 s sim step), max
  catch-up 100 ms/frame, excess wall time discarded. Tab hidden →
  auto-pause ("Paused — tab hidden"), never auto-resume.
- **Session state (in-memory only, no localStorage v1):** instances,
  active layer, selection, camera, transport, sim clock, milestones,
  caption counts, mute. Refresh = empty plate (stated on landing:
  "your build lives in this tab"; **no beforeunload prompt in v1**
  (overhaul B6: landing copy already warns, and a prompt cannot
  recover state anyway). Undo snapshots (place/move/remove/
  duplicate/clear/load-example; cap 50; layer-change not undoable;
  sim phase not rewound by undo). **Redo is cut from v1** (overhaul
  R2; revisit when persistence exists).
- **Determinism:** same build + preset + sim-time ⇒ same angles/
  beat count everywhere (analytic balance sinusoid, on-edit solves
  only). Probe: headless fast-forward 60 sim-seconds ×2 runs ⇒ exact
  beat-count/phase equality (protocol under Verification; the
  readout is dev/preview only). Example train is a data constant,
  also the legibility screenshot fixture.

### Partial-chain decision matrix (Audit 3 §2.5 — acceptance cases)

Vocabulary: powered = barrel→escape-pinion mesh path; gated = fork
engaged; coupled = jewel in tolerance. Balance always free-decays
when undriven.

| # | State | Behaviour |
|---|---|---|
| B1 | No barrel, gated+coupled, balance flicked | Train locked at pallets (unlock recoil ≤2° may occur, returns); balance decays; never runs backwards |
| B2 | No barrel, fork disengaged | Still; balance free/decays if flicked |
| B3 | Barrel, no escape wheel | Powered-ungated strain/creep shiver only; balance beats free/decays |
| B4 | Barrel+escape meshed, no fork | Spins down and stalls in ~2–3 s sim-time at REAL (slow-motion at STUDY) |
| B5 | Escape+fork engaged, balance absent/uncoupled | Locked at pallets + bounded strain; caption "nothing is counting" |
| B6 | Fork+balance coupled, train locked upstream | Balance swings free arc and decays; fork stays banked; no tick credited |
| B7 | Complete chain, wrong-ratio spare | **Runs** with wrong implied periods/hands — pass, not failure |
| B8 | Escape island (pinion unmeshed), fork+balance coupled | No advance past recoil; balance decays |
| B9 | Barrel island alone | Still, no creep (strain needs a meshed partner) |
| B10 | Multiple islands | Each evaluated independently. If two forks are within coupling tolerance of one balance, the balance couples to **neither** until one is removed (caption names both) — "nearest" is not a rule. Missing-link caption refers to gated-escape island else Barrel 1 island |

### Edge/perf caps (Audit 3 §2.8)

64 placed parts soft cap (refusal caption, no silent drop);
geometry instanced/shared per type+teeth-count variant; graph
re-solves on edit only; overlay pitch rings exempt from pixelation
(rendered in UI layer, visible at every zoom ≥ fit-all); pixel block
scales down on zoom-in; zoom clamps whole-plate→escapement-fills-
screen, no rubber-banding; coincident shafts spring back at drop
("Two shafts, one hole — move one"); wheels may overhang plate edge visually,
shafts clamp to plate.

## Website, screens & hosting (Audit 3 §§3–5)

One **Vercel project, fully static** (no functions/DB/auth/analytics
in v1). Prerendered static landing + Learn pages; `/simulator` is a
single lazily-loaded shell route (Three.js chunk never downloads on
landing/Learn). **Whole-app SPA + catch-all rewrite explicitly
rejected** (kills SEO/per-part links, swallows 404s). Unknown paths
serve a static branded 404. Framework is builder's choice (SSG
meta-framework or Vite prerender) subject to these contracts, which
were verified against current Vercel docs (checked 2026-12-25;
re-verify at plan time — overhaul R11):

- **Sitemap:** `/` landing · `/learn` index · `/learn/parts/<slug>`
  (13 part pages, slugs below) · `/learn/timeline` (+ `#anchor` per
  entry) · `/simulator` · static 404.
- **Screens:** S1 landing (hero demo-grammar visual — poster/CSS
  animation, no Three.js; CTAs "Enter the simulator" +
  "Load a running train"; how-it-works steps; Learn cards; footer
  fine print "your build lives in this tab") · S2 Learn index
  (grouped by power flow = reading order) · S3 part page (template
  below) · S4 timeline (cited, anchored) · S5 simulator shell
  (canvas, transport, layer tabs+solo, tray, caption zone,
  milestone counter, Help, Load example, Home) · S6 part inspector
  (name, teeth/module, partners, implied-vs-canonical period,
  balance amplitude, state, Flick/Duplicate/Remove, Learn-more) ·
  S7 Help overlay (shortcuts, rim-flick, layer rules, signal legend;
  opening auto-pauses, close restores the play state from before
  opening **unless the user pressed Pause inside Help**, which wins)
  · S8
  first-run onboarding state · S9 example-train state · S10
  running/paused/locked/ungated/spinning-down states · S11 loading
  ("Loading the movement…", shell <~3 s target) · S12 errors
  (WebGL-unavailable static fallback + Learn link; chunk-retry;
  invalid deep-link param degrades to tray caption, never an error
  page; `<noscript>` keeps Learn working; 404) · S13 mobile
  breakpoint <~900 px (tray→bottom strip, inspector→bottom sheet,
  transport compacts, Learn is the mobile product; resize across
  breakpoint preserves build+phase).
- **User flows:** A first visit (landing → empty sim onboarding →
  first mesh → first beat, with Load-example escape hatch); B
  learning-led (search/landing → part page → deep link → sim);
  C returning (same-tab Back works only if shell never unloaded —
  **inspector "Learn more" opens a new tab in v1 so the build
  survives**; cold visit = empty plate, shortened one-line
  onboarding). Deep links never clear a non-empty build silently:
  `?part=` on a non-empty plate just selects/highlights the tray
  item. `?train=example` on a **non-empty** plate does not replace
  immediately (overhaul B9 — a shared link must not destroy a build):
  it shows a keyboard-reachable confirm caption-bar "Replace current
  build with example train? [Replace] [Keep mine]"; Replace = one
  undoable transaction. On an empty plate it loads directly.
- **Deep-link contract on `/simulator`** (validated at boot against
  allowlists — `train ∈ {example}`, `speed ∈ {study,slow,real}`,
  `part/focus ∈` registry slugs; unknown/oversize values ignored
  with tray caption, never an error page; params and instance names
  rendered as text only, never via innerHTML): `?train=example` ·
  `?part=<slug>` (highlight tray item, pre-open info card; if
  placed, select the **first** placed instance of that type in plate
  order — instance ids are not URL-addressable in v1) ·
  `?focus=<slug>` (camera centre; inert without a valid `?part=`) ·
  `?speed=study|slow|real` (wins over the STUDY first-Play default
  for the next Play only; never autoplays). Slugs are a public
  contract (308 redirect if ever renamed); they are **type** ids,
  distinct from instance ids (`centre-wheel-3`).
- **Caching (vercel.json headers):** hashed assets (incl. Three.js
  chunk, self-hosted pixel font w/ `font-display: swap`) `public,
  max-age=31536000, immutable`; HTML `max-age=0, must-revalidate`;
  unversioned images short-cache. `cleanUrls`, one trailing-slash
  policy. Redirects only host canonical + renamed slugs.
- **Preview/production:** production branch `main`; per-PR Preview
  deployments are the acceptance environment (screenshot/
  legibility checks run there); preview URLs are noindex by
  default — never assign a public custom domain to a preview
  branch (not noindexed); plan states Deployment Protection
  on/off so testers aren't locked out; note Vercel's first
  deployment of a new project is production regardless of branch.
  Custom domain placeholder `<custom-domain-TBD>` (e.g.
  `timepiece-simulator.example`) read from one config constant;
  until chosen, `*.vercel.app` is production and all links relative.
  No env vars needed in v1 (fully static).
- **Explicitly not on Vercel:** backend functions, accounts,
  persistence, build-sharing service, analytics. (Deferred static
  alternative for shareable builds: URL-hash-encoded build —
  post-Phase-2, D-A1.)

## Horology learning pages (Audit 3 §6)

Static, ships **with** Phases 1–2 (costs no physics/runtime).
Single-sourced with the simulator, with an explicit schema split
(overhaul B10): **`PartDef`** = placeable parts only (geared parts
carry teeth/leaves, module, pitch radii, wheel/pinion sub-plane Ys —
overhaul R6 table is generated from this; structural parts
(bridges, mainplate, dial, hands) carry `geared: false` with null
teeth/module explicitly, no dummy numbers; plus canonical period
where applicable, home layer, tray group, example placement) vs
**`LearnPage`** = every Learn slug (title, group, reading order)
mapped 1:1 to a PartDef **or 1:n / standalone** — `going-train` is a
LearnPage with no PartDef. One content file per LearnPage (Markdown
recommended: tier1/2/3 lines, role, connections, in-simulator,
history items `{date, text, sourceUrl}`, see-also). Build generates
full Learn pages **and a captions-only JSON** for the sim chunk
(sim never bundles longform prose). **Caption boundary (stated,
not claimed):** Tier 1/2/3 static lines come from the captions
JSON; computed captions (implied periods, conflict instance+teeth,
state/missing-link lines) are templates in sim code with slots
`{instance} {teeth} {period}` — tests assert the slots exist; that
template code is the one deliberate duplication boundary.
Build fails if: any LearnPage slug lacks a content file; any
placeable PartDef lacks a LearnPage; any history item lacks
date+sourceUrl; Tier-1 >7 words; any part page lacks its `?part=`
deep link; sitemap/anchors incomplete. Numbers live only in
PartDef — one edit updates sim + Learn.

- **IA:** `/learn` grouped by power flow (Power → Going train →
  Escapement → Regulating → Structure → Dial & hands); one page
  per part (SEO + deep-link surface), prev/next in reading order.
- **Per-part template (all fields mandatory, in order):** 1
  name+Tier-1 line · 2 "What it does" · 3 "How it connects" ·
  4 "In the simulator" (incl. honest simplifications) · 5 "Key
  numbers" (from PartDef) · 6 "History" (dated, URL-cited bullets) ·
  7 "Try it" CTA (`/simulator?part=<slug>`, plus
  `?train=example&part=<slug>` where apt) · 8 "See also" (timeline
  anchors + neighbour part).
- **Registry (13 slugs):** `mainspring-barrel`, `centre-wheel`,
  `third-wheel`, `fourth-wheel`, `going-train` (overview),
  `escape-wheel`, `pallet-fork` (guard-pin subsection/anchor),
  `balance-wheel`, `hairspring`, `bridges-and-cocks`,
  `mainplate-and-jewels`, `dial`, `hands`. Tier-1 lines from
  Audit 1 §5.2 (third-wheel/dial/hands/mainplate authored to the
  same template; flagged additions).
- **Timeline** (`/learn/timeline`, master cited list in Audit 3
  §6.5): verge escapement (late 13th c.) · coiled springs/mainspring
  c.1430 · fusee 15th c. · hairspring 1675 Huygens/Hooke priority
  dispute · minute hand late 17th c. · jewel bearings patent 1704 ·
  lever escapement c.1754–56 Mudge · **Breguet overcoil 1795 (not
  1801 — that is the tourbillon patent)** · synthetic ruby 1902 ·
  Incabloc 1934 · silicon hairsprings 2006 (context). No invented
  dates for finishing techniques (stripes/perlage described, not
  dated). V1 Learn wording must never imply brand affiliation
  (demo calibres are Phase 3).
- **Defer:** long-form essays, "how a watch works" narrative page,
  glossary, quizzes, branded-watch histories, shareable builds,
  overcoil interactive demo.

### Render/performance budgets (overhaul B12 — architecture, not intent)

- **No shadow maps in v1:** top-down shading via materials/gradient
  fake-AO only (demos are top-down; shadows buy little and cost the
  budget). Revisit post-v1 if the look demands it.
- Geometry shared/instanced per `(type, teeth, module)` variant;
  graph solves on edit only. Pixelation = one render target at
  ~0.4× device pixels, nearest-upscaled; block size =
  clamp(round(devicePixelRatio),1,4) scaled by zoom factor.
  Pitch rings/overlays live in a **single 2D overlay layer** synced
  by camera transform (not a second WebGL pass), exempt from
  pixelation. Legibility screenshot at default framing is the
  arbiter when block-size rules conflict.
- Perf acceptance is measured per Verification below (64-part cap
  is a UX refusal, not a perf proof). **Render cut order if budget
  is missed:** (already-cut glitch) → finishing textures → any
  shadow/AO → pixel-block increase. Never cut legibility features
  (pitch rings, phase labels) to buy pixels.

### Verification (overhaul B8 — testable core mandated)

- **Pure sim core:** graph solver + escapement phase kinematics +
  amplitude model in TypeScript with **no Three.js/DOM imports**,
  exercised headlessly. Renderer/UI consume it; nothing physics-
  shaped lives only in the render loop.
- **Determinism:** headless fast-forward of exactly 60 sim-seconds
  ×2 runs (identical fixed-step seeding) must agree **exactly** on
  beat count + final phase (not 600 wall-seconds at STUDY). The
  `?debug=1` beat/FPS readout exists in dev/preview builds only,
  never production (overhaul R12).
- **B1–B10 as fixtures:** each matrix row is a named headless
  fixture (build JSON → solve → assert state/angles within the
  stated tolerances: amplitude 290°±15°, coupling tolerances above,
  cycle consistency exact-rational). Plus: pause-mid-drop ⇒ exactly
  one tick on resume; self-mesh refused; mismatched-module no-mesh.
- **User test protocol (replaces the bare "3 minutes" claim):**
  3 of 4 first-time testers, unmoderated remote, mesh barrel→centre
  within 3 minutes using only in-app captions; failure = spec
  iteration, not tester blame. (If the human prefers, downgrade to
  a manual exploratory check — plan must state which.)
- **Perf:** frame-time p95 <16.7 ms at REAL speed on a named
  reference class (integrated-GPU/M-series-class laptop), measured
  via the dev-build `?debug=1` readout. **Screenshot legibility:**
  named viewport (1440×900), example-train fixture, human checklist
  at PR-preview (no automated pixel-diff in v1).

### Project setup & governance (overhaul B11 — decided, not assumed)

The builder creates, as part of implementation (spec requires):
git repo with `main` as production branch; Vercel Git integration
(per-PR Preview deployments = acceptance environment; Deployment
Protection **on** for previews is acceptable only if tester access
does not require a Vercel seat — plan states the setting);
CI running build gates + headless B-fixtures on every PR;
dependency lockfile committed; static hardening (CSP
`default-src 'self'` via header/meta, `rel="noopener"` on source
links, no SRI needed for self-hosted assets — stated, not implicit).
**IP rules:** no demo footage/frames anywhere on the site — the
landing visual is CSS/SVG-original or a poster render of *our own*
procedural parts; Learn copy never implies brand affiliation.
**Licences:** pixel font must be OFL/verified-licence with the
licence file committed before use; timeline `sourceUrl`s live in
the content files themselves (canonical there — Audit 3 §6.5 is
input, not an ongoing dependency) and each date must be supported
by its linked source at authoring time. Vercel platform facts in
this doc were checked 2026-12-25 and must be re-verified at plan
time (overhaul R11). **ADR topics for the plan:** render stack +
cut order; backward-causality constraint solver; no-persistence
session state; static hosting/routing; PartDef/Learn boundary.

## What's left to the builder

- Concrete stack (e.g. Vite + TypeScript + Three.js expected, but the
  plan may justify alternatives), project layout, state model.
- Static framework choice subject to the Website contracts above
  (prerendered landing/Learn, single `/simulator` shell, no wildcard
  rewrite), `vercel.json` (cleanUrls, headers, redirects), content
  authoring format (Markdown recommended), and the
  captions-only-JSON build split + validation gates.
- Exact grid snap step, mesh tolerance number, magnet radius.
- Escapement phase curves (lock/draw/impulse/drop timing) implementing
  the staging above kinematically (not contact physics).
- Raycast dragging onto the selected-layer plane, ghosting numbers
  application, drag ghost chip text, part tray organisation details.
- Exact per-part caption texts (Tier 1/2/3 inventory) and audio synth
  parameters.
- Instancing/low-shadow-res choices to hit the perf target; save/
  export (deferred).

## Acceptance shape (mostly Audit 2 §8 rewrites, adopted)

- **Phase 1:** per the Verification user-test protocol (3 of 4
  first-time testers mesh barrel→centre within 3 minutes using only
  in-app captions); undo restores a removed part; a home-layer drop
  auto-switches tab with caption; "Load example train" places the
  canonical train static in Phase 1 (Play disabled with caption
  "physics arrives in Phase 2" — chosen over a fake-running Phase 1;
  example load fires no milestones/unlocks).
- **Phase 2:** a user-built barrel→compound train→escape→fork→balance
  chain at true wheel-to-pinion distances runs on Play — teeth
  interleaving in slow-motion (screenshot-verified at default framing),
  train advancing beat-by-beat (12°/beat at the escape wheel), fork
  snapping ≈10°, balance amplitude 290°±15° peak-from-equilibrium;
  a misplaced wheel stays
  still **and the caption names the first missing link**; a
  inconsistent cycle locks and the player can
  identify which link to remove from the red loop; an uncoupled
  balance swings free and decays, a fork-disengaged train spins down
  and stalls; a mismatched-module pair never meshes ("wrong pitch");
  hands placed coaxially are driven (minute = 1 rev/h, seconds =
  1 rev/min, continuous sweep on the illustrative train); and a wrong-count
  spare still runs with visibly wrong hand speeds — a pass, not a
  failure.
- **Phase 1–2 (Audit 3 §7 M-A11):** every B1–B10 matrix row behaves as
  tabled; pause-mid-drop then resume fires exactly one tick;
  flick→decay and re-flick behave per spec; determinism probe passes
  (same build ⇒ same beat count); deep links behave per contract on
  empty and non-empty plates (`?train=example` undoable, `?part=`
  never clears); resizing across the mobile breakpoint preserves
  build and phase; WebGL-unavailable shows the static fallback.
- **Website (Audit 3):** landing/Learn are prerendered static HTML
  usable with JS disabled for text; sim chunk loads only on
  `/simulator`; unknown path serves branded 404; preview deployment
  per PR is the acceptance environment; all 13 part pages render
  the full template with working Try-it deep links and cited
  history; captions in-sim are generated from the same content
  records (no duplicated text anywhere).
- **Phase 3 (later, separate design):** guided branded rebuilds.

## Out of scope (confirmed by both audits)

Chronograph/co-axial/tourbillon and other complications; winding and
power-reserve drain; overcoil geometry (needs a third sub-height —
grow the layer system later); accounts/backend; save/export/share;
scoring/timers/grades; manual rotation; orbit camera; hand-made pixel
sprites; free-height slider; branded watches/guided rebuilds (Phase 3).

## Appendix — audit trail

- Audit 1 (horology): `2026-12-25-timepiece-audit-horology.md` —
  66 cited sources; validated tooth set §2.1; escapement geometry
  §2.2; detached-balance behaviour §§2.2–2.3; corrections C1–C11 §3;
  must/should/defer M1–M7/S1–S6/D1–D7 §4; finishing nods + captions
  §5; wrong-ratio aha §6; out-of-scope §7. (Final pass applied
  C1–C11, M1–M7, S1–S6 where they refine Audit 2, and §5.1 nods 1–4.)
- Audit 2 (game): `2026-12-25-timepiece-audit-game-design.md` —
  signal table §2, milestones §3, controls §4, audio §5, caption
  tiers §6, acceptance rewrites §8.
- Audit 3 (simulation/screens/Learn): `2026-12-25-timepiece-audit-simulation-screens.md`
  — running-edit behaviours G1–G37 §2, partial-chain matrix B1–B10,
  screen inventory S1–S13 §3, flows/friction F1–F11 §4, Vercel
  routing/caching/preview §5, Learn spec + cited timeline §6,
  drop-ins M-A1…M-A11 §7 (all folded in above).
- Conflict resolved by designer: Audit 1 wants hands driven; Audit 2
  assumed decorative-with-honest-caption. Adopted: driven when coaxial
  with centre/fourth arbor, decorative otherwise, caption states case.
- Spec-review overhaul (gjalla-spec-review via `npx skills use`, not
  installed; weak-repo caution noted in find-skills results):
  `2026-12-25-timepiece-spec-review-overhaul.md` — B1 phase boundary/
  example milestones, B2 formal signed-rational cycle solver (no
  barrel-count rule), B3 coupling tolerances + auto-orientation,
  B4 single amplitude model (290°±10°, ±15° acceptance), B5 seconds
  hand = continuous arbor angle, B6 all coin-flips decided, B7
  accessibility contract, B8 headless pure core + verification
  protocol, B9 destructive-deep-link confirm + allowlists, B10
  PartDef/LearnPage schema split + static-vs-computed captions,
  B11 repo/CI/IP/licence governance, B12 render budgets (no shadows,
  one pixelation target, cut order); R1–R15 applied where cheap
  (redo + glitch + finishing textures cut/deferred from v1, badge
  multiplier fixed, caption queue priority, static hardening).
