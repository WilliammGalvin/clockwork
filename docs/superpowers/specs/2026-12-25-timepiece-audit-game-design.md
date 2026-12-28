# Timepiece Simulator — Audit 2: Game / Learning Design (fresh eyes)

Date: 2026-12-25
Subject: `2026-12-25-timepiece-simulator-design.md` (Draft)
Method: read cold as a first-time player; skimmed both demos
(`demos/ap_demo.mp4` 30s, `demos/demo_omega.mp4` 21s, 720×1280) via
1 fps contact sheets + full-res frames at the escapement close-ups.
Decisions already made by the human are taken as given and audited
around, not relitigated: sandbox → physics → guided branded watches;
full basic movement with duplicates; compound wheel+pinion train;
arbitrary mesh networks (conflicts lock); named Y layers
(Mainplate/Gear train/Bridges/Dial & hands); Play/Pause +
slow-motion→real-time; mainspring never runs down; Three.js procedural
3D + pixelation pass; desktop-mouse website.

---

## Summary verdict

**Not yet approvable as a *game* spec — approvable as a simulator
architecture spec.**

The physics/architecture half is unusually well-thought (parametric
geometry, compound train, graph power flow, conflict = lock). The
player-facing half — the first 60 seconds, every "you did it / you
almost did it / here's why nothing moved" signal, and the moment the
escapement first beats — is systematically deferred to "the builder's
call" (spec §What's left to the builder, L212–224). Those deferred
items *are* the game. As written, the most likely shipped outcome is a
technically correct plate on which a new user drags gold wheels around
until they give up, because:

1. **Nothing moves until the entire chain incl. escapement is
   perfect** (L177–179), so there is no incremental reward for first
   meshing — the single most important discovery moment is silent.
2. **Meshing distance is invisible and un-hinted**: pitch radii exist
   only in the physics (L152–155); the snap grid (L102–105) does not
   share a reference frame with the tolerance, and the "close to
   meshing" ghost hint is deferred (L217).
3. **The demos teach by linear sequencing and close-up** (one part at
   a time, "TICK! — THIS IS WHERE TIME IS CUT" filling the frame,
   leader-line labels); the app is a whole-plate top-down sandbox
   where the escapement will be tens of pixels wide *before* the
   pixelation pass erases its teeth. Legibility is never specified
   or tested.

None of this requires relitigating settled decisions. Every must-fix
below is a player-feedback / first-run / acceptance-test addition,
most of them small. Estimated scope if adopted in full: one extra
design pass now, no architecture change.

### What the demo skim adds (facts the spec should absorb)

- Captions are **sequenced and transient**: one big yellow heading +
  one short white sub-caption, top-left, typed on, then replaced.
  Never a persistent info panel. (Spec L183–187 gets the style right
  but not the transience/budget.)
- The escapement teaching moment uses **leader lines** ("PALLET FORK" /
  "ESCAPE WHEEL" with thin vertical rules to the exact parts) and a
  **"< 3× SLOWER" badge** in orange at top-left — the speed state is
  captioned in-world, not just shown on a slider.
- The demos **zoom hard** for "START / STOP — THE WHEELS MESH" and the
  tick close-up. Spec L202–204 dismisses zooms as "presentation
  dressing… not required behaviours." That is the one demo behaviour
  the app most needs to keep (zoom/pan/follow), because without it
  tooth phase and pallet action are illegible at whole-plate scale.
  Zoom ≠ tumble; recommend keeping camera top-down but adding pan/zoom.
- Screw-counter captions ("SCREW 2/8… 4/8… 6/8") are the demos'
  progress system. The sandbox equivalent is the quiet milestone
  ladder proposed in §3 — the demos already teach us the pattern.

---

## 1. First 60 seconds (the empty-plate problem)

Spec intent: "from an empty plate, a user can add each tray part…"
(L228–230). Nothing specifies the first-run state, the first prompt,
or the first success. Walking it as a player:

| t | What the player does | What the spec gives them | Where they stall |
|---|---|---|---|
| 0–5s | Arrives: empty mainplate, tray, layer tabs, Play. What first? | Layer is preselected to… unspecified. Mainplate is layer 1 (L119) — if the app opens there, the first drag targets the layer where *nothing in the tray belongs*. | Drags barrel onto Mainplate. Is that right? Does it stay? Does it belong on Gear train? Spec never says what "selected layer" opens on, or warns the part is on the wrong level. |
| 5–20s | Drags barrel + centre wheel near each other, presses Play | Nothing moves (correct per L177–179: no escapement chain). No text says why. | Concludes the game is broken or that Play only works for finished builds. This is the #1 churn point. |
| 20–60s | Tries nudging wheels closer until teeth "look meshed"; adds escape/fork/balance somewhere | Snap grid (L103) vs mesh tolerance (L154) are unrelated number systems; they may literally never coincide. Pitch circle invisible; the pinion that must mesh is *under* the centre wheel (compound, L135–137) and occluded from top-down. | Pixel-hunting an invisible distance to an occluded target, with zero feedback until the full 6-part chain is simultaneously correct. |

### Must-fix before approval

**M1.1 Pin the first-run script in the design doc** (not the plan).
Concrete proposal:

- App opens on **Gear train** layer, barrel + centre wheel already
  placed *unmeshed but near* — no: acceptance says "empty plate"
  (L228). Compromise that keeps both: empty plate, but first-run
  onboarding is a 3-beat caption sequence (demo style, dismissible,
  never a modal wall):
  1. "MAINSPRING BARREL — drag it onto the plate" (arrow/highlight on tray item)
  2. On placement: "CENTRE WHEEL — get its pinion meshing with the barrel"
  3. On first mesh: "MESHED! Teeth are talking to each other" (see §2)
- Plus a persistent, non-modal **"Load example train"** button
  (should, §3) so a stuck player can jump to a known-good build and
  then break/rebuild it. This is not Phase-3 guided rebuild; it's a
  sandbox scaffold using the same data model. Cheap, high value.

**M1.2 Make meshing discoverable by construction, not by pixel hunt.**
The tolerance/grid conflict (L103–105 vs L154) must be resolved in
the doc with numbers-in-relative-units, e.g.:

> While dragging a wheel/pinion near a mateable element, show both
> pitch circles. Within 1.5× tolerance: circles brighten. Within
> tolerance: element **magnet-snaps** to exact centre distance on
> release (snap-to-mesh overrides grid snap). Keyboard arrows nudge
> the selected part by ¼ grid step (Shift = 1⁄16 step).

This single addition sells the core loop: "close" is visible,
"meshed" is a snap, and grid arithmetic can never make the puzzle
impossible. It also pins L103–105's hand-wave: rewrite as
"grid snap for free placement; mesh magnet wins within tolerance."

**M1.3 Show the pinion.** Compound parts (L135–137) mesh
wheel→next-pinion, but from top-down the pinion hides under its own
wheel. Require: pitch-circle ring + a small pinion marker at the
compound's edge (or a "show pinions" X-ray toggle on the Gear train
layer) whenever meshing feedback is active. Without this the player
is aiming at a part they cannot see.

**M1.4 Decide tooth phase now.** L108–111 ("rotation… possible in
principle… builder's call") + L157–158 ("tooth phase aligned at the
mesh point") contradict each other unless phase is auto-aligned.
Manual phase alignment by mouse is unplayable. Rewrite:

> Tooth phase is **auto-aligned** on mesh engagement. Parts carry a
> shaft angle in the data model (for animation state), but Phase 1–2
> exposes no manual rotate handle; the pallet fork and balance
> auto-orient per escapement rule. A rotate handle may be added
> later for Phase 3 fidelity.

Data model unchanged; UX risk removed.

**M1.5 Partial-power feedback (see §2, but it is a first-60s must).**
A meshed barrel→centre pair must do *something* visible on Play
before the escapement exists, or first success is unverifiable.
Proposal that respects "gated by escapement, never runs freely"
(L180–179, L173–179): on Play, an engaged-but-ungated train
**strains**: wheels creep a few degrees then settle back, a faint
torque shiver, caption "POWER IS WAITING — the fork must gate it beat
by beat." Movement is bounded, reversible, clearly not "running."
This preserves the anti-goal (L58, no free-spinning toy) while making
meshing legible. If the human prefers zero motion, the fallback must
still be a visual state change (mesh links glow under power) — silence
is the unacceptable option. **The doc must pick one; "does not run"
with no specified presentation is not shippable.**

### Should-fix

- **S1.1 Tray affordance**: tray items show teeth count + pitch size
  ("Centre — 60T wheel / 8T pinion") as a sub-label, grouped by
  family (Barrel / Going train / Escapement / Furniture / Dial).
  Duplicates of "various sizes" (L129–130) are otherwise
  indistinguishable gold discs, and size *is* the puzzle input.
- **S1.2 Off-plate & overlap rules**: can a shaft leave the plate
  disc? Can two shafts coincide? Can wheels overlap without meshing?
  One line each in the doc (recommend: shafts clamp to plate;
  coincident shafts rejected with a nudge-apart + caption; overlap
  without mesh allowed but never engages). Unspecified = builder
  invents physics at Play time.
- **S1.3 First-Play default is slow-motion with a caption badge**
  ("▶ STUDY SPEED" — mirroring the demos' "3× SLOWER"). See §4.

### Defer

- Name-the-part quizzes, naming-your-build, share/export (L222) —
  legitimately Phase 3+. Undo is *not* deferrable (§4).

---

## 2. Feedback loops: close / meshed / locked / conflict / complete

The spec's only feedback sentence is placement captions (L183–187)
plus two deferrals: ghost highlight (L217) and stall presentation
(L164–165). For a game these five states are the entire language.
Required signal table (visual + text; audio in §5):

| State | Visual (in-world, not just UI) | Caption (demo style, one at a time) | Spec today |
|---|---|---|---|
| **Near-mesh** (within ~2× tolerance) | Both pitch circles brighten; mating teeth hint-highlight; faint connecting arc barrel→pair | — (too frequent; icons only) | Deferred (L217) |
| **Meshed** (snap) | Magnet snap animation; brief white/gold pulse ring at mesh point; persistent subtle link line or tooth-highlight while engaged & powered | First time only: "MESHED! — teeth interlock, speeds trade by teeth count" | Not specified |
| **Powered but ungated** (train meshed, escapement incomplete) | Strain/creep per M1.5; train edges glow faintly under power | "POWER WAITING — add escape wheel, fork & balance to let it beat" | "does not run (locked/still)" (L179) — indistinguishable from broken |
| **Locked / conflict** (incompatible cycle, L162–165) | The conflicting loop pulses red *along the actual cycle path* (part→mesh→part), not just the newest part; train shivers once | "LOCKED! — this loop demands two speeds at once. Remove one link." | "builder decides… stall presentation" (L164–165) |
| **Escapement engaged** | Fork reach-arc + balance ring turn green/bright when in tolerance (§4); on first beat, escapement gets a one-time emphasis (slow-mo auto-drop? no — caption + tick flash) | "IT LIVES! — 6 beats per second" (demo-verbatim energy; spec L74 target rate) | Not specified beyond engagement geometry (L166–172) |
| **Complete chain running** | Whole power path (barrel→…→escape) softly lit; beat-synced micro-flash at pallets | Sustained-run milestone only (§3), then silence | Acceptance only (L231–236) |

### Must-fix before approval

**M2.1 Adopt this signal table (or equivalent) into the spec.**
Rationale to state in-doc: *every physics state a player can create
must have an in-world visual distinguishable at a glance, without
reading text.* Currently "meshed but ungated", "wheel misplaced"
(L234) and "conflicting cycle" (L235–236) all present identically:
nothing moves.

**M2.2 Specify the conflict presentation**, since L164–165 defers
the exact thing that makes the (decided) lock rule fair. Players
must be able to answer "which link do I remove?" — loop highlight
answers it. Also specify the compatible-cycle case the spec ignores:
a cycle whose ratio product = 1 (e.g. A→B→A back-mesh) — define
whether it runs or locks, because "conflicting" (L162) implies
non-conflicting cycles exist. One sentence + one acceptance case.

**M2.3 Define the mating matrix.** L152–153 says a wheel meshes with
"the *pinion* of the next part" — but arbitrary networks with
duplicates (L159–160) imply any wheel↔pinion pair may mate. What
about wheel↔wheel, pinion↔pinion, escape↔pinion, barrel↔escape?
Rewrite L152–155 as an explicit rule, e.g.:

> Any big wheel (barrel great wheel, compound wheels, escape wheel
> excluded) may mesh with any pinion (compound pinions, barrel
> excluded) at centre distance = sum of pitch radii. Wheel–wheel
> and pinion–pinion pairs never engage; escape wheel engages only
> the pallet fork. Pitch circles are shown while dragging.

(Exact inclusions are the human's call; the *explicitness* is the
must.) Without it, "arbitrary mesh networks" is untestable.

### Should-fix

- **S2.1 Beat indicator**: a subtle pallet-flash or caption-bar tick
  at each beat (also the accessibility equivalent of tick audio, §5).
  At 1× (6 beats/s) this reads as a pulse, not a strobe — keep
  amplitude low; disable under reduced-motion.
- **S2.2 Ratio readout on selection**: when a meshed pair is selected,
  sub-caption shows "centre pinion — turns 7.5× per barrel turn"
  (second-encounter teaching, §6). Cheap once mesh graph exists.

---

## 3. Light goals / progression inside the sandbox

Spec non-goal: "win/lose scoring" (L45). That rules out points and
fail states — it does not rule out (and the demos themselves use)
quiet milestones. The demo grammar is "SCREW 2/8… 4/8" — progress
the player can *feel* without being graded. Proposal: a dismissible
milestone caption + a subtle parts-counter in the corner, no score,
no persistence beyond session (consistent with L45–46).

| # | Milestone | Trigger | Player-facing text (demo style) | Tier |
|---|---|---|---|---|
| 1 | First placement | Any part placed on Gear train | "ON THE PLATE — now make it talk to the barrel" | must |
| 2 | **First mesh** | First engagement snap | "MESHED! — power can cross here" | **must** |
| 3 | First powered pair | Barrel→X meshed, Play pressed | "POWER IS WAITING — gate it with the escapement" | must |
| 4 | Chain reaches escape | Barrel→…→escape wheel path complete | "THE BEAT IS CLOSE — fork + balance next" | should |
| 5 | **First beat** | Escapement engaged & running | "IT LIVES! — this is where time is cut" | **must** |
| 6 | Sustained run | Runs uninterrupted 10s at any speed | "HEARTBEAT — 21,600 beats an hour" | should |
| 7 | Full dress | Bridges + dial placed over a running train (must not stop it) | "DRESSED — bridges hold, dial watches" | should |
| 8 | Conflict survived | Player creates & resolves a lock | "UNLOCKED — loops must agree on one speed" | defer |

Plus, should-tier: **free-play prompts** (rotating, dismissible,
bottom-corner, never modal): "Try: waste a spare wheel — branch the
train and see both sides run." / "Try: slow to study speed and watch
one tooth enter the pinion." These teach the arbitrary-network rule
(L159) by invitation rather than by manual. Dismiss-all button;
prompts stop after first beat (player has graduated).

**Explicitly not proposed**: timers, star ratings, accuracy grades,
daily challenges, unlock-gating of tray parts. The tray stays fully
open from minute one (spec L129–130); milestones are captions, not
locks. Mark in doc: "Milestone captions are the only progression in
Phases 1–2; they gate nothing."

### First-run scaffold (should)

- **"Load example train"** button: places a known-good
  barrel→centre→third→fourth→escape→fork→balance at true mesh
  distances. Player presses Play, sees it live, then drags parts
  apart to learn. This is the single highest-leverage learning aid
  available and costs one saved layout in the existing data model.
- **Ghost-layout toggle** (defer): faint outline of the example
  positions while building your own. Nice, not required for v1.

---

## 4. Controls / UX risks

Spec defers nearly all of this (L221–222: "Dragging in 3D…, layer
ghosting, part rotation affordance, undo, save/export"). For a
mouse-first build game, these are acceptance-grade decisions:

**Must-fix**

- **M4.1 Layer model clarification.** L115–117: "editing happens on
  the selected level, other levels render in place (dimmed/ghosted
  per builder's call)" + L119 lists Mainplate as a selectable layer,
  but the mainplate is also the permanent background (L102).
  Questions the doc must answer: (a) Can the player drag parts *to*
  the Mainplate layer and what lives there (jewels/screws only?);
  (b) opener layer = Gear train (M1.1); (c) ghost opacities as
  numbers (recommend: active 100%, Gear train 35% when Bridges/Dial
  active, Bridges 25% — and a **solo/eye toggle per layer**, because
  an opaque navy dial (L198, L143–145) over a running train hides
  the entire payoff). Also: picking occlusion — raycast must select
  the *active layer's* part under the cursor, not the topmost mesh,
  or Bridges/Dial parts will block Gear-train dragging. One sentence
  in the doc saves a class of bugs.
- **M4.2 Undo (Ctrl+Z / button), Clear plate, Duplicate selected.**
  Experimentation *is* the pedagogy (L21); an accidental drag or
  tray-remove (L107) must be reversible. Undo stack over
  place/move/remove/layer-change; Clear is itself undoable. This is
  in-session only — consistent with L45–46 "no persistence beyond
  the session." Save/export stays deferred (already listed, L222).
- **M4.3 Escapement engagement affordance.** L170–172 distances are
  invisible constraints: fork reach and balance distance must be
  *drawn* while dragging fork/balance (reach arc around escape
  wheel; ring around fork pivot), turning green in tolerance.
  Also answer: if the player moves the escape wheel after fork/
  balance are placed, does engagement silently break? (Recommend:
  yes, but the caption states it — "ESCAPE WHEEL MOVED — fork lost
  the beat." Silent breakage of a working watch after an unrelated
  drag is the worst possible feedback.) The auto-orientation rule
  (L170–172) should be captioned on first fork placement:
  "PALLET FORK — it turns to face the escape wheel itself."
- **M4.4 Speed control as labelled presets**, not a bare slider:
  STUDY (≈0.1×) / SLOW (≈⅓×, the demos' "3× slower") / REAL (1×),
  slider between them optional. First Play defaults to STUDY or SLOW
  (L181–182 already "recommends" slow-mo — promote to a decision).
  At 1× the balance beats 6×/s (L74–75): tooth phase is a blur, which
  is fine and demo-true, but the *caption badge* of current speed
  (demo: "3× SLOWER") must be visible so players know blurriness is
  the speed, not a bug. Scroll-wheel = camera zoom must not fight
  the speed slider (slider is a DOM control, fine — just state it).
- **M4.5 Camera: pan + zoom, still top-down.** Pinch/ctrl-wheel zoom
  range (whole plate → escapement fills screen), drag empty plate
  to pan, double-click a part to centre it. See demo note above:
  without close-up, §5 legibility fails. Also F = fit-all, Space =
  Play/Pause (note Space conflicts with button focus activation —
  handle in plan).
- **M4.6 Caption budget & placement.** One caption at a time, top-
  left safe zone (demo position), typed reveal only on *first*
  encounter of a part/state (else instant), auto-fade after ~4s or
  on next event, never covering the plate centre. Repeated
  typed-on reveals will drive players clicking mute on the teaching
  system. Also reserve: captions must not duplicate the tray label
  under the cursor simultaneously (two texts compete).

**Should-fix**

- **S4.1 Keyboard nudge** (M1.2) + Delete/Backspace removes selected
  to tray; Esc deselects. Precision meshing by mouse alone at
  tolerance is a known frustration class.
- **S4.2 Drag ghost**: while dragging from tray, show valid-layer
  tint + "releases onto: GEAR TRAIN" chip; releasing over the tray
  cancels. Wrong-layer drops (e.g. bridge part while Gear train
  selected) should either auto-switch layer with a caption or land
  ghosted with "BRIDGES layer — switch tabs to edit" — pick one, say
  so. Silent wrong-layer placement is the layer-confusion trap (§1).
- **S4.3 Accidental-stall recovery**: if Play is pressed with an
  incomplete train, caption *names the first missing link* in power
  order ("…fourth wheel drives nothing — escape wheel missing") —
  computable from the mesh graph the spec already requires (L160).
  This turns every dead Play press into a lesson.

**Defer**: free-orbit camera, touch gestures beyond basic drag (§7),
rotate handle (M1.4 removes the need in Phases 1–2).

---

## 5. Audio / tactile juice

**Recommend: include, minimal, generated.** All within scope (no
assets; WebAudio oscillators/noise bursts; autoplay only after the
Play gesture, which the user has already clicked):

| Sound | When | Why | Risk control |
|---|---|---|---|
| **Mesh snap click** | On magnet engagement | The only confirmation for the core action; "tactile" reward for pixel-hunting | Short tick, low gain |
| **Tick (alternate tick/tock pitch)** | Each beat, escapement running | At STUDY/SLOW speeds ticks space out into a learnable rhythm — this *is* the horology lesson ("time is cut"). At 1×, 6/s becomes a soft buzz — fade gain with speed | Speed-scaled gain; mute prominent |
| **Lock thunk** | Conflict detected | Distinct from click; pairs with red loop pulse (M2.2) | One-shot, not looping |
| **First-beat chime** (soft, two-note) | Milestone 5 only | The "IT LIVES!" moment deserves one non-repetitive cue | Once per session/build |

Reject: background music, gear-whir loops, voice. Reject tick-by-
default at REAL speed without the speed-scaled gain above. Default:
sound **on after first Play click** (user gesture satisfies autoplay
policy), one-click mute in the transport bar, mute state respected
for the session. Provide the visual beat-flash (S2.1) as the
non-audio equivalent — required for accessibility, better for
everyone in slow-mo study.

If budget forces a cut, drop sounds in this order: chime → lock
thunk → tick → (keep mesh click last; it carries the core loop).

---

## 6. Learning design: captions that teach progressively

Spec L183–187 requires one line per tray part, inventory deferred.
One line per part, shown identically forever, teaches names only.
Horology learning needs **encounter staging** (same part, three
depths). Propose the doc adopt this caption schema per part:

- **Tier 1 — Encounter** (first hover/select): name + role in ≤7
  words. Demo-verbatim register: "PALLET FORK — cuts the power into
  beats." / "MAINSPRING BARREL — stores the power." Suppression
  after 3 showings.
- **Tier 2 — In context** (placement/mesh/power events, §2): the
  *situation*, not the part: "TOO FAR — teeth must touch to mesh."
  / "MESHED — 60 teeth drive 8: watch the small one spin faster."
- **Tier 3 — Mastery** (after first successful run, on re-select):
  one real fact with a number: "FOURTH WHEEL — turns once a minute;
  its pinion was driven by the third." Numbers are what make
  horology stick and what the demos do ("6 BEATS PER SECOND",
  "50 HOURS POWER RESERVE").

Rules to write into the doc: (a) Tier 1 sub-captions ≤7 words,
heading ≤3 words where possible (demo proportion); (b) typed reveal
Tier-1-first-time only (M4.6); (c) ratios/facts (Tier 3) never shown
before first beat — spoilers kill discovery; (d) decorative parts
(Bridges, jewels, screws, Dial & hands — L141–145) captions must say
so honestly: "BRIDGE — holds pivots; in this sandbox it doesn't
change the running." and for hands: "HANDS — in a finished watch
they follow the centre wheel." Decorative-but-silent parts teach
false horology (a bridge that does nothing, hands that never move
when the train runs). Spec L144–145 already flags hands as
decorative Phase 1–2 — the caption line is what makes that honest
to the player.

**Should**: leader-line labels (demo ap12 frame) for the escapement
on first engagement — "PALLET FORK →" / "ESCAPE WHEEL →" pointing at
actual geometry during Milestone 5. This is the demo's best teaching
device and trivial once engagement state exists.

---

## 7. Accessibility / performance / mobile degradation

One line each in the doc (currently only L52–54 + L224 gesture at
these):

- **A11y**: pixel font (L199) at small sizes is low-legibility —
  set a minimum caption size in CSS px regardless of canvas scale;
  ensure yellow-on-indigo and white-on-indigo meet contrast (demos
  pass; verify at 4.5:1 for sub-captions). `prefers-reduced-motion`:
  disable RGB-split glitch (L201) + typed reveal + beat flash.
  Full keyboard path for core loop: Tab tray → Enter place →
  arrows nudge (M1.2) → Space play. Colour-only state signals
  (green=in-tolerance) need a shape/brightness redundant cue.
- **Perf**: budget line needed (L224 has none). Propose doc target:
  "60 fps at Play speeds ≤1× on a mid-range laptop; internal render
  ≈ ⅓–¼ linear resolution with nearest-neighbour upscale; pixel
  block ≤4px at 1080p." Teeth are the expensive geometry — extruded
  parametric teeth × many duplicates (L129–130) + PBR + shadows +
  post pass is the budget risk; instancing/low shadow res are plan
  details, the *target number* belongs in the doc.
- **Legibility/perf interaction (must-test)**: pixel block size
  (L193, "~3–4px at demo scale") — at whole-plate desktop framing
  this can erase pinion teeth and pallet jewels entirely. Acceptance
  must include a screenshot check: *at default framing, in STUDY
  speed, a meshed pair's interleaving teeth are distinguishable.*
  If that fails, default framing must start closer (zoomed on
  Gear train area) or block size scales down. This is the aesthetic
  goal (Goal 3, L34–37) colliding with the learning goal — the doc
  should name the priority: legibility wins at default zoom;
  pixel-chunk can increase on zoom-in (relative block constant).
- **Mobile/small screens**: L52–54 "must not break" is untestable as
  written. Rewrite: "Below ~900px width: tray becomes a bottom
  strip, layer tabs remain reachable, plate stays pannable; pointer
  events (mouse+touch unified) allow basic drag; pinch-zoom and
  fine meshing are not acceptance criteria." Mouse→Pointer Events
  migration is near-free if decided now, expensive later.

---

## 8. Vague / contradictory / untestable lines — with rewrites

| Spec line | Problem | Concrete rewrite (adopt or equivalent) |
|---|---|---|
| L103–105 "snap step; meshing tolerance… governs engagement, not the snap" | Two unreconciled unit systems; may be jointly unsatisfiable | "Free placement snaps to a fine grid. Within mesh tolerance, release magnet-snaps to exact pitch distance (overrides grid). Tolerance = ±2% of centre distance. Arrows nudge selected part in ¼-grid steps." (Numbers = builder ratio; the *relationship* must be pinned here.) |
| L108–111 rotation "builder's call" vs L157 phase alignment | Contradiction unless auto-phase | Per M1.4: auto-align phase on engagement; no manual rotate in Phases 1–2; angle still in data model. |
| L115–117 ghosting "per builder's call" | Core layer UX deferred | "Inactive layers render at: Gear train 35%, Bridges 25%, Dial & hands 20% opacity when not selected; each layer has a solo (eye) toggle. Picking raycasts the active layer first." |
| L152–155 "meshes with the pinion of the next part" | "Next" undefined under arbitrary networks | Per M2.3 mating matrix + pitch-circle display rule. |
| L162–165 conflict: "builder decides propagation and stall presentation" | The *fairness* of a decided rule deferred | "Power propagates BFS from barrel; a part receiving two incompatible ω demands locks. The full conflicting cycle pulses red and captions 'LOCKED! Remove one link in the red loop.' Cycles with ratio-product 1 run normally." |
| L166–172 escapement "auto-oriented… Outside tolerance: no engagement" | Invisible constraint, silent failure | Add: "Fork reach and balance-distance rings are drawn while dragging either part (green in tolerance). Moving escape/fork/breaking engagement captions the broken link." |
| L177–179 "does not run (locked/still)" | Silent failure = indistinguishable states | Per M1.5 + §2 table: ungated powered trains strain/creep (bounded); unpowered parts still; caption names missing link (S4.3). Pick the presentation *in this doc*. |
| L180–182 speed slider; "Default speed is the builder's call (slow-motion recommended)" | First-Play experience is the product's first impression | "Presets STUDY 0.1× / SLOW ⅓× / REAL 1×; first Play defaults to STUDY with in-world speed badge '▶ STUDY SPEED'. Slider may interpolate; presets are the documented interface." |
| L183–187 "builder decides the exact info inventory" | Learning content is the product | Adopt Tier 1/2/3 schema (§6) + per-part Tier-1 lines table as a doc appendix requirement for the plan; decorative-parts honesty lines mandatory. |
| L216–217 tolerance & ghost hint deferred | Core loop deferred | Closed by M1.2/M2.1 in-doc; remaining builder freedom = exact glow colour/animation timing. |
| L221–222 undo/save/export listed as builder items | Undo is must (§4), export deferrable | Split: "Undo/Clear/Duplicate: Phase 1, acceptance-tested. Save/export: deferred." |
| L224 "Performance budget for the pixelation pass" (no budget) | Untestable | Per §7 target + legibility screenshot acceptance. |
| L228–230 Phase 1 acceptance "a user can add each tray part…" | Untestable: no help/time/error criteria | "Phase 1: a first-time user, no instructions beyond in-app captions, places barrel + centre wheel and achieves a mesh snap within 3 minutes; undo restores a removed part; wrong-layer drop is explained by caption." |
| L231–236 Phase 2 acceptance | Describes the *builder's* demo, not discoverability; silent on conflict identification & escapement legibility | Add: "…and a first-time user can (a) identify why a misplaced wheel is still (caption names missing link), (b) identify which link to remove to resolve a lock, (c) see interleaving teeth + pallet action at default zoom in STUDY speed (screenshot-verified)." |
| L202–204 zooms dismissed as "presentation dressing" | Removes the demos' main teaching device | "Camera remains top-down orthographic but supports pan/zoom/focus (M4.5); tumbles/orbit are out of scope." |

Also minor: L74–75 arithmetic is correct (21,600 vph = 3 Hz balance
= 6 beats/s) — keep, it's a good doc anchor for the tick/badge copy.
L124–125 "Meshing only within same layer" vs L166–172 escapement
exception: the exception is fine physically, but the doc should add
one player-facing sentence ("The fork and balance live with the
train so you can couple them") since layer tabs will otherwise make
this look like a bug.

---

## 9. Ranked summary

### Must-fix before approval (game does not work without these)

1. **M1.5/M2.1** — Visible states for powered-but-ungated trains and
   the full §2 signal table. Kills the silent-failure first minute.
2. **M1.2 + M1.3** — Mesh magnet-snap + pitch circles + visible
   pinion. Kills pixel-hunting; resolves grid/tolerance conflict.
3. **M1.4** — Auto tooth-phase decision (deletes manual-rotate risk).
4. **M4.5 + §7 legibility test** — Pan/zoom/focus camera + default-
   zoom escapement legibility acceptance (pixel pass must not erase
   the lesson).
5. **M4.1, M4.2, M4.3, M4.4** — Layer picking/ghost numbers, undo/
   clear/duplicate, escapement reach rings + break captions, speed
   presets with STUDY default.
6. **M2.2, M2.3** — Conflict-loop presentation + compatible-cycle
   rule; explicit mating matrix.
7. **§3 milestones 2 & 5** (first mesh, first beat) + caption budget
   (M4.6). Minimum viable "game feel."
8. **§8 acceptance rewrites** — timed/no-help first-mesh task,
   missing-link & lock-identification, legibility screenshot.

### Should-fix (before or during Phase 1 build, cheap if spec'd now)

- M1.1 first-run caption beats + Gear-train opener layer; "Load
  example train" (§3); full milestone ladder + free-play prompts.
- Tier 1/2/3 caption schema (§6) incl. decorative-parts honesty;
  leader-line escapement labels; ratio readouts (S2.1/S2.2).
- Audio set (§5) with speed-scaled tick gain + mute.
- Keyboard nudge/Delete (§4 S4.1), wrong-layer drop explanation
  (S4.2), missing-link caption on dead Play (S4.3).
- Perf target numbers + `prefers-reduced-motion` + available
  breakpoint behaviour (§7); Pointer-Events input unification.

### Defer (correctly out of scope — confirming)

- Ghost-layout toggle, Milestone 8 (conflict-survived celebration),
  chime/thunk audio polish order (§5), save/export/share (L222),
  manual part rotation, orbit camera, decorative-hands *motion*
  (caption honesty substitutes now), touch-perfect assembly (§7
  breakpoint behaviour substitutes now).

### Explicitly out of scope — confirmed, no change proposed

Consistent with spec L43–55 and the human's settled decisions, this
audit proposes **nothing** in: branded/guided watches or any
Phase-3 content; accounts/backend/persistence-beyond-session
(in-session undo and session milestones only); mainspring drain/
power-reserve; free-form height (named layers stay); win/lose
scoring, timers, grades, or tray gating (§3 milestones unlock
nothing); free-spinning ungated trains (M1.5 strain is bounded and
non-running); hand-made pixel sprites (procedural 3D + pixelation
pass stands, §7 legibility test only constrains its parameters);
orbit/tumble camera; mobile-first/touch-perfect acceptance.

---

## Bottom line

Approve the architecture today; do not approve the *experience*
until the eight must-fix groups above are written into the design
doc (mostly one or two sentences each, plus the §8 rewrites). The
demos already contain the entire game grammar — sequenced captions,
speed badges, progress counters, "IT LIVES!" — the spec needs is to
admit those five devices into the sandbox as first-class
requirements instead of leaving them as builder discretion.
