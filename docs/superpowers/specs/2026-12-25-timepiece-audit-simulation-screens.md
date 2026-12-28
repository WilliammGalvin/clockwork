# Timepiece Simulator — Audit 3: Simulation Completeness, Screens / User Flow / Vercel Site, Horology Learning Page

Date: 2026-12-25
Auditor scope: simulation well-roundedness and edge cases; every website
screen/state; user flows; Vercel hosting/routing; the horology learning
section. Settled decisions are **not** relitigated: sandbox → physics →
guided branded watches; full basic movement with duplicates; compound
wheel+pinion; backward propagation from the escapement; named Y layers;
Play + STUDY/SLOW/REAL presets; mainspring never runs down; Three.js
procedural 3D + pixelation; desktop-first website; no new skill installs.

Inputs read in full: final-pass design doc; Audit 1 (horology) §§2–7
incl. §5.2 caption inventory and §4 M1–M7 behaviours; Audit 2 (game
design). Both demo videos re-skimmed via ffmpeg contact sheets
(`demos/ap_demo.mp4`, `demos/demo_omega.mp4`) for art/flow grammar only.
All timeline dates/facts in §6 were re-researched online for this audit
and carry URLs; one brief-supplied date is **corrected** there
(Breguet overcoil = 1795, not 1801 — 1801 is the tourbillon patent).

---

## 1. Verdict

**The physics core is now correct and complete enough to build; the
product around it is not yet specified.** The final-pass design (after
Audits 1–2) pins backward propagation, escapement geometry/staging,
free-balance behaviour, the mating matrix, signal table, milestones,
captions, audio, camera, and acceptance. What it still does not pin —
and what a builder would otherwise invent incompatibly — is everything
temporal and everything navigational:

1. **Simulation is specified as a still-life, not as a running machine
   being edited.** The design says what states exist (running, locked,
   powered-ungated, spinning down) but not what happens when the player
   *acts during* those states: grabbing/moving/removing a meshed part
   while running, removing the balance mid-impulse, pausing mid-beat,
   changing speed mid-drop, switching layers mid-run, flicking the
   balance, or pressing Play with no barrel / no escapement / a partial
   chain (§2 gives an exact behaviour for every one of these, in a form
   that can be copied into the design doc and acceptance-tested).
2. **There is no website in the design doc — only a simulator page.**
   No landing page, no Learn section, no routes, no deep links, no
   hosting. The human now requires a Vercel-hosted static site, so §3
   inventories every screen/state (landing, simulator shell, inspector,
   help, empty/first-run, example-train, error/unsupported, mobile
   breakpoint), §4 gives the three user flows with friction fixes, and
   §5 specifies routing, caching, preview deployments, and the custom
   domain placeholder. Recommendation in one line: **one Vercel project,
   prerendered static landing + Learn pages, `/simulator` as a single
   lazily-loaded route — not a whole-app SPA.**
3. **The learning content exists only as in-sim captions.** Audit 1
   §5.2 captions and the design's Tier 1/2/3 schema are good, but they
   are trapped inside the simulator. §6 specs a data-driven Learn
   section (index + one page per part + timeline) fed from the *same*
   single-sourced content records as the in-sim captions, with a
   per-part template, a "Try it in the simulator" deep link on every
   part page, and a cited timeline. Learning pages are static content —
   cheap — so most of §6 ships in v1; only deep-link enrichments and
   long-form history essays defer.

**Bottom line:** approve the simulation architecture; do not start the
plan until §7's Must items are dropped into the design doc (they are
written as drop-in replacement text, ranked must/should/defer). None of
them changes settled decisions or the phase order.

---

## 2. Simulation gaps — exact behaviours the plan must state

Design principle used throughout this section (one sentence, to be
adopted verbatim): **the simulation is phase-driven, not
contact-integrated — balance angle is a function of a simulation clock,
escape-wheel angle is a function of beat phase within that clock, and
edit operations are transactional graph edits that take effect at a
step boundary, never mid-step.** Every behaviour below follows from
that sentence plus Audit 1's M1–M7. "Must" = builder will otherwise
invent a behaviour that is wrong, silent, or untestable.

### 2.1 Editing while running (grab / move / remove / nudge / duplicate / clear)

| # | Gap | Exact behaviour to state |
|---|---|---|
| G1 | Grabbing a **meshed, running** part and dragging it | On grab (pointer-down that begins a move), the part is **lifted out of the mesh graph immediately** — not on drop. Its shaft angle freezes at the grab instant; the remaining graph re-solves at the next sim step (may lock, strain, spin down, or keep running — whichever the remaining graph dictates). Caption only if the removal changes state: e.g. "ESCAPE WHEEL MOVED — fork lost the beat" (already in design for escape wheel; generalise to any part whose removal breaks a running chain). Transport keeps running; **no auto-pause**. Esc during drag cancels back to the exact pre-grab position/angle and rejoins the graph. |
| G2 | Dropping a moved part | Graph re-solves on release. If it re-meshes (magnet snap), tooth phase auto-aligns **without rotating the part's accumulated shaft turns** — phase offset is recomputed modulo one tooth pitch from current angle, so a dropped wheel never visibly jumps more than half a pitch. If the drop creates a conflict cycle (G8), the lock state + red loop appear at release, tick audio stops, and the caption names the loop. |
| G3 | Removing (Delete / drag-to-tray) a running part | Removal is immediate and undoable (snapshot taken). Downstream consequences are recomputed, not special-cased: removing the balance → train locks at pallets (§2.5 row B); removing the fork → powered train spins down (§2.5 row C); removing a mid-train wheel → everything downstream of the break goes still except a flicked/coupled balance. Caption names the first broken link in power order. |
| G4 | Removing the balance **mid-impulse** (jewel in slot) | Escape wheel freezes at its current interpolated angle, then settles **forward to the nearest lock** (≤12° travel, draw-held). Fork animates to its nearest banking under draw. No tick marks the settle (tick = drop landing only). Caption: "BALANCE REMOVED — locked at the pallets." Balance instance returns to tray at zero amplitude. |
| G5 | Keyboard nudge (arrows) of a meshed/running part | First arrow press lifts the part out of the graph (same as G1) and nudges ¼ grid; subsequent arrows keep it out. It rejoins only via magnet-snap distance being reached (nudge into tolerance = snap + mesh caption) or Esc (revert). The inspector shows "unmeshed" state so keyboard-only players are not silently disconnected. |
| G6 | Duplicate selected while running | Creates a new instance offset by one grid step diagonally from the original (never coincident — coincident shafts are rejected per design), selects it, lifts it into the graph only if dropped/meshed. Original keeps running untouched. New instance gets the next per-type number (§2.3). |
| G7 | Clear plate while running | Pushes an undo snapshot, removes all parts, simulation clock keeps running (balance gone → nothing moves). Caption: "PLATE CLEARED — Ctrl+Z brings it back." No confirmation dialog (undoable). |
| G8 | "Load example train" while running | Replaces the plate as **one undoable transaction**: snapshot current build, clear, place canonical train at true mesh distances, reset sim clock to a clean beat boundary (balance angle 0, amplitude healthy, phase LOCK), transport state = paused at STUDY with badge "EXAMPLE TRAIN — press Play". This avoids spawning a running train mid-beat with stale phases. |

### 2.2 Pausing and speed changes mid-beat

The beat has internal structure (LOCK → UNLOCK·DRAW → IMPULSE → DROP,
design §Physics). The design never says what pause/speed do inside it.

| # | Gap | Exact behaviour |
|---|---|---|
| G9 | Pause **mid-impulse / mid-unlock / mid-drop** | Pause freezes the sim clock **at the current phase fraction**: balance angle, fork angle, and escape-wheel interpolated angle all hold exactly where they are (including mid-recoil backwards angle, mid-drop free jump). Resume continues the same segment. Consequences that must be stated: no tick is skipped or doubled (tick fires only when DROP completes, i.e. after resume if paused mid-drop); beat counter/hands freeze coherently. Transport label while paused in STUDY shows the frozen phase ("PAUSED — IMPULSE"). |
| G10 | Play pressed while paused mid-beat at a different speed | Resume at the new speed *from the frozen phase fraction* — the impulse simply completes faster/slower. Speed is a multiplier on sim-time flow, never a re-initialisation. |
| G11 | Speed change **while running**, any phase | Rescale from that instant: phase fraction, balance angle/amplitude, and escape interpolation are preserved; only the rate of advance changes. STUDY→REAL mid-impulse is legal and the impulse visibly completes quickly; the tick still fires only at landing, with gain fading at REAL per design §Audio. Preset buttons are the documented interface; a slider between presets is optional and must quantise identically. |
| G12 | Speed change while paused | Takes effect on resume; badge updates immediately so the player sees what resume will do. |
| G13 | Pause via Space while a part is being dragged | Drag continues (placement is not sim), but the dragged part's graph-removal (G1) already happened at grab; dropping while paused re-solves the graph but nothing moves until Play. Milestone "first beat" cannot fire while paused. |
| G14 | Tab hidden / window blurred / long frame hitch | Sim uses a fixed-step accumulator (step = 1/240 s of sim time is a sufficient builder default) with a max catch-up of 100 ms of sim time per frame; excess wall time is **discarded, never replayed** (no spiral of death, no burst of ticks). On `visibilitychange → hidden` while playing: auto-pause and show "PAUSED — tab hidden" badge; do **not** auto-resume on return (player presses Play) so a returning player never finds the watch in an unknown phase. |

### 2.3 Duplicate / conflict naming

| # | Gap | Exact behaviour |
|---|---|---|
| G15 | Duplicates are indistinguishable ("Centre wheel" × 4) | Every placed instance gets a **stable session-unique display name**: `<Type> <n>` with a per-type monotonic counter that is **never reused within the session** (removing Centre wheel 2, adding another gives Centre wheel 3). Tray shows the type + teeth/pitch sub-label (design §Work area); inspector header, captions, and conflict messages use the instance name. Internal id = type slug + counter (e.g. `centre-wheel-3`) — these ids are also the Learn deep-link targets (§5). |
| G16 | Conflict caption doesn't say *which* parts | Conflict caption format: "LOCKED! — Centre wheel 2 (80T) is being demanded at two speeds. Remove one link in the red loop." Two-barrel case (Audit 1 C10): "Barrel 2 added — two power sources, one train: they fight." The red pulse highlights the actual cycle path (design §Feedback), and selecting any part in the cycle highlights the whole loop. |
| G17 | Compatible cycle (ratio product exactly 1) | Runs normally (design §Topology) — stated here as the general rule: a cycle locks **iff** its demanded speeds are incompatible; compatible cycles are rare (needs matched ratios both ways) and simply run. Inspector on a cycle member shows "in a loop — ratios agree" Tier-3 fact. |
| G18 | Two identical spares meshed to the same pinion | Legal arbitrary-network case: both mesh if module/centre-distance/sub-plane pass; the graph solver decides lock vs run by speed compatibility (G17), never by part identity. No hidden "one spare per slot" rule. |

### 2.4 Layer switching while running; wrong-layer drops

| # | Gap | Exact behaviour |
|---|---|---|
| G19 | Switching active layer while running | **View-only. Never pauses, never re-solves, never changes engagement.** Sim keeps running; ghost opacities change (Gear train 35% / Bridges 25% / Dial & hands 20% when inactive, per design); picking raycasts the newly active layer first. Caption-suppression rule: layer switches never emit captions while running (they would talk over beat captions) except the existing wrong-layer-drop line. |
| G20 | Dropping a tray part while a *different* layer is active | **Pick one — this audit picks: parts have a home layer and drop onto it.** Barrel/train/escapement → Gear train; bridges/cocks → Bridges; dial/hands → Dial & hands; plate furniture → Mainplate. Dropping a Bridges part while Gear train is active places it on Bridges, **auto-switches the active tab to Bridges**, and captions "BRIDGES — switch tabs to edit" (first time per part; silent after). This resolves the design's open "auto-switch vs ghosted" choice in favour of auto-switch, because a part landing invisibly on an inactive layer is the layer-confusion trap Audit 2 §4 S4.2 warns about. |
| G21 | Moving an already-placed part to another layer | **Not supported in Phases 1–2.** Layer is a property of the part type, not a user assignment (there is no free-height system — settled). Dragging a part does not change its layer; the drag ghost chip reads "releases onto: GEAR TRAIN" with its home layer named. A future "move to layer" affordance is Phase 3+. |
| G22 | Running train hidden under opaque dial | Solo/eye toggle per layer (design §Layers) is the fix; additionally, if the train is running and Dial & hands is active with the dial not soloed-out, the transport bar shows a persistent "train running underneath" dot. Acceptance: dress-over-running-train (Milestone 7) must not stop, slow, or alter the train. |

### 2.5 No barrel / no escapement / partial chains (cross-check Audit 1 §4 M1–M7)

The design covers M5's three cases in prose. The table below is the
complete decision matrix the plan should reproduce as acceptance cases.
Vocabulary: **powered** = barrel connected through mesh graph to the
escape pinion; **gated** = escape wheel engaged with fork; **coupled** =
fork↔balance jewel engagement in tolerance. Balance behaviour is always
Audit 1 C3/M4: free oscillator, decays when undriven.

| # | State | Train | Balance / fork | Caption on Play (first missing link) |
|---|---|---|---|---|
| B1 | **No barrel**, rest gated+coupled, balance flicked | Locked at pallets. No torque → escape wheel cannot advance through impulse; unlock recoil may occur (≤2°) and returns to lock. **Never runs backwards.** | Balance swings, decays (no impulse energy returned). Fork follows jewel near centre only. | "NO BARREL — nothing is pushing. The balance alone can't drive the train." |
| B2 | No barrel, fork disengaged | Still. Nothing to spin down (no torque source). | Balance free/decays if flicked. | "NO BARREL — add the mainspring barrel to power the train." |
| B3 | Barrel present, **no escape wheel** (chain ends at fourth pinion) | Powered-ungated: strain/creep shiver only (design M1.5), bounded, reversible. Never free-spins (no escapement to step it, no continuous drive model). | Fork+balance (if coupled) beat free/decay; fork does not rock a missing wheel. | "…fourth wheel drives nothing — escape wheel missing." |
| B4 | Barrel+escape meshed, **no fork** (M5b) | **Spins down and stalls**: at Play, the barrel-connected component accelerates briefly then friction-stalls within ~2–3 s at REAL (≈ proportionally longer in sim-time at STUDY — duration is in sim seconds, so STUDY shows it in slow motion; state this). Caption once. | Balance (if placed, uncoupled) free/decays. | "NO ESCAPEMENT — the train runs down in seconds, not hours." |
| B5 | Escape+fork engaged, **balance absent/uncoupled** (M5a) | Locked at pallets + bounded torque strain/shiver on Play. Escape angle holds at lock. | — (or balance free/decays uncoupled, fork unaffected). | "LOCKED — the balance is missing; nothing is counting." |
| B6 | Fork+balance coupled, **train locked upstream** (conflict or incomplete) | Train holds its conflict/lock state. | Balance swings its free arc and **decays** (jewel passes the slot; fork stays banked; no impulse credited, no tick). Caption: "The balance swings free — the train has no power to give." (This is Audit 1 C3's coupled-but-locked case; the design's "still swings its free arc" needs this decay clause.) | Missing-link/conflict caption as applicable. |
| B7 | Complete chain, wrong-ratio spare (Audit 1 §6) | **Runs.** Backward propagation; implied periods wrong; driven hands visibly wrong. Pass, not failure. | Healthy ≈285–300° coupled amplitude. | Tier-3 wrong-ratio caption on first Play (design §Physics). |
| B8 | Escape wheel present but **its pinion unmeshed** (island escapement), fork+balance coupled, balance flicked | Escape wheel does not advance past unlock recoil (no torque behind it, B1 logic applied to the island). | Balance decays; fork rocks with jewel near centre. | "ESCAPE PINION DRIVEN BY NOTHING — mesh the fourth wheel to its pinion." |
| B9 | Barrel island only (barrel meshed to nothing) | Barrel alone: still (its great wheel drives nothing). No creep — strain requires a meshed partner. | n/a | "BARREL ALONE — mesh its great wheel to the centre pinion." |
| B10 | Multiple disconnected powered islands (two partial trains, one barrel each — second barrel is the labelled experiment) | Each island evaluated independently: island with escapement runs; island without gates strains/spins-down per B3/B4; if islands later mesh into one graph, re-solve (possible conflict lock, G16). | Balance couples to at most one fork (nearest in tolerance; second fork island is inert). | First-missing-link caption refers to the island containing the barrel the player presumably means — define: the island containing the **escape wheel if gated, else the island containing Barrel 1**. State this tie-break in the plan. |

Fork-without-balance and balance-without-fork are B5/B6; every row is
an acceptance case (§7).

### 2.6 Balance flick affordance

The design says "the player can flick/re-flick the balance" (Audit 1
M4) but never defines the gesture — and the obvious gestures collide
(move-part drag, double-click-centre camera). Exact spec:

| # | Behaviour |
|---|---|
| G23 | **Direct flick:** grabbing the balance **rim** and dragging tangentially around its centre through ≥20° is a flick, not a move. On release: amplitude is set toward healthy (≈290°) in proportion to flick speed (slow release = small amplitude), phase continues from the release angle. Grabbing by the **centre/collet** is a move (G1 applies). This is the only radial-vs-tangential disambiguation in the app; state it in Help (§3). |
| G24 | **Inspector button:** "Flick balance" sets amplitude to ≈290° at current phase (or starts swing from centre if at rest) — the keyboard/screen-reader path. Disabled (greyed, glossed "balance not placed") when no balance is on the plate. |
| G25 | **Flick while coupled & train healthy:** amplitude clamps to healthy range (270–315°); flicking harder does nothing extra — caption first time: "290° — healthy amplitude. More would risk overbanking." (Audit 1 §2.3: approaching 360° risks knocking the fork.) No overbanking simulation in v1. |
| G26 | **Flick while uncoupled (or coupled-but-locked, B6):** amplitude decays exponentially in sim time (builder's number, ~15–25 s half-life at 1× sim time so decay is visible within one STUDY session); inspector amplitude readout updates live. Re-flicking re-energises. Decay rate is sim-time-based, so STUDY shows decay in slow motion — intended. |
| G27 | Flicking is **not** a move-edit: it does not disconnect the balance from fork coupling graph (coupling is positional, not energetic) and is not undoable. Moving the balance staff out of coupling tolerance is the way to uncouple (G1/G5), captioned "BALANCE MOVED — jewel out of the fork". |

### 2.7 State, save-within-session, determinism

| # | Gap | Exact behaviour |
|---|---|---|
| G28 | What "state" exists | In-memory session store, single source of truth: placed instances `{id (G15), typeSlug, homeLayer, x, y, shaftAngle}`, active layer, selection, camera `{centre, zoom}`, transport `{playing, speedPreset}`, sim clock `{simTime, beatPhase, balancePhase, amplitude}`, milestones fired, Tier-1 caption counts, mute. **No localStorage/IndexedDB in v1** (settled: no persistence beyond session). Refresh = empty plate + first-run captions again. State this on the landing page fine print ("your build lives in this tab") so refresh-loss is never a surprise bug report. |
| G29 | Undo scope | Snapshots cover: place, move (one snapshot per drag, at grab), remove, duplicate, clear, load-example, layer-change is **not** undoable (view-only, G19). Cap 50 snapshots/session. Undo while running: restores the snapshot's parts graph and re-solves; sim phase/clock are **not** rewound (document this — undo restores the build, not time). Ctrl+Z and button; Ctrl+Shift+Z / Ctrl+Y = redo (cheap once snapshots exist; should-tier). |
| G30 | Determinism / reproducibility of a build | Same build (instance list + positions) + same preset + same sim-time ⇒ same shaft angles, beat count, and hand positions, on any machine. Mechanisms to state: (a) fixed-step sim accumulator independent of render fps (G14); (b) balance angle = analytic sinusoid of simTime + phase offset — never integrated from frame dt; (c) graph re-solves happen only on edits (G1), and shaft angles are preserved across re-solves modulo tooth-pitch alignment (G2); (d) **acceptance probe:** load example train, Play at STUDY for exactly 60 sim-seconds (provide a hidden `?debug=1` readout or test hook showing beat count), escape wheel advances exactly 720 beats/turn-equivalent (60 s × 6 beats/s ÷ 2 = 180 teeth = 12 turns… builder computes expected count; the *test* is that two runs agree bit-for-bit on beat count). |
| G31 | Reload / example-train reproducibility | "Load example train" is a **data constant** (instance list with exact coordinates), not a saved user artefact — same layout every load, on every machine. It is also the determinism fixture for G30 and the screenshot fixture for legibility (§2.8). |

### 2.8 Performance legibility at the edges

| # | Edge | Exact behaviour |
|---|---|---|
| G32 | Many duplicates (tray is unlimited) | Soft cap: **64 placed parts** (builder's number to state). At cap, tray drag shows "plate full — remove a part" and refuses placement (no silent drop). Geometry must be instanced/shared per type+teeth-count (one extruded geometry per parametric variant, reused); graph re-solve is on-edit only (G30), never per-frame. Perf target stays design §Constraints (60 fps ≤1×, mid-range laptop); exceeding cap is a spec'd refusal, not a frame-rate cliff. |
| G33 | Pixel block erases teeth at fit-all zoom | Pixel block size **scales down on zoom-in** and the legibility acceptance (design §Art) applies at **default framing in STUDY** only. At fit-all, pinions may legitimately be sub-block — but the near-mesh pitch circles (drawn as overlay graphics, not geometry) must remain visible at every zoom ≥ fit-all, because they are the discoverability aid (Audit 2 M1.2). Overlay rings are exempt from pixelation (render in the UI layer). |
| G34 | Zoom limits | Min zoom: whole plate fits. Max zoom: escapement fills screen (design §Play controls). Wheel/pinch zoom stops at clamps with no rubber-banding in v1. Zooming never changes sim state. |
| G35 | Shaft at plate edge / wheels overhanging plate | Shafts clamp to plate disc (design §Work area). A wheel may overhang the plate edge visually if its shaft is on the plate — allowed, never meshes outside. Hands coaxial check uses shaft position only. |
| G36 | Coincident shafts | Rejected at drop: part springs back to drag-start position (or stays in tray if new) + caption "TWO SHAFTS, ONE HOLE — move one." Keyboard nudge into coincidence is refused at the step that would collide (no partial move). |
| G37 | STUDY legibility of pallet action at max zoom | At escapement-fills-screen zoom in STUDY, entry/exit stones and impulse jewel must be distinguishable (screenshot acceptance, extends design §Art). If the pixel pass fails this, default max-zoom framing/block size adjusts — legibility wins (design already states priority). |

---

## 3. Screen inventory + sitemap

Every screen/state of the website. "Entry/exit" is exhaustive: if a
state is not listed here, it does not exist in v1. Routes are specified
in §5; this section is the product inventory.

### 3.1 Inventory

| # | Screen / state | Route | Purpose | Key elements | Entry | Exit |
|---|---|---|---|---|---|---|
| S1 | **Landing / home** | `/` | Sell the idea in 10 seconds; route to simulator or Learn; show (don't tell) the demo grammar. | Dark indigo starfield + pixel-font hero ("BUILD A WATCH. / WATCH IT TICK."), one hero visual (running example-train still or short looping muted render — a poster frame + CSS/SVG animation is enough; **no Three.js chunk on this page**, §5), two CTAs: **"Enter the simulator"** and **"Load a running train"** (deep link §5.3), three "how it works" steps (Place → Mesh → Beat), Learn cards (one per §6 part family, linking to part pages), timeline teaser strip, footer (Learn index, Timeline, Help, "builds live in this tab" fine print). | Direct visit, `/learn/*` footer, 404 home link, sim "Home" link | CTA → S5; cards → S3; timeline → S4 |
| S2 | **Learn index** | `/learn` | The textbook contents page; SEO entry for "what is a pallet fork" searches. | Grouped part list (Power / Going train / Escapement / Regulating / Structure / Dial) from the single content source (§6.4), each row: name, ≤7-word role, "Open in simulator" affordance. Timeline link. Reading-order hint ("start with the barrel"). | Landing cards/footer, search engines, sim inspector "Learn more" (§3.2), 404 | Part page S3; timeline S4; simulator §5.3 |
| S3 | **Learn part page** (×~13) | `/learn/parts/<slug>` | One part, fully: role, how it interacts *in this sim*, history with cited dates, try-it deep link. Template in §6.2. | Tier-1 caption line as heading sub-caption; "What it does" / "In the simulator" / "History" sections; key numbers table (teeth/module/period where applicable, generated from part data — §6.4); history dates linking to timeline anchors; primary CTA **"Open `<part>` in the simulator"**; prev/next part navigation. | Learn index, timeline entries, sim inspector, landing cards | Simulator (deep link, §5.3); prev/next part; index |
| S4 | **Timeline page** | `/learn/timeline` | Cited chronological spine (§6.5); the "why does this part exist" story. | Vertical timeline, one entry per dated fact with inline source links; each entry links to the part page(s) it touches. Single page in v1 (entries are short); anchors per entry (`#y1675-hairspring`). | Learn index/part pages, landing teaser | Part pages; simulator via part CTA |
| S5 | **Simulator shell** | `/simulator` (+ optional query, §5.3) | The product. Everything below is *states/components of this route*, not separate pages. | Canvas (Three.js, pixelated), transport bar (Play/Pause, STUDY/SLOW/REAL presets + speed badge, mute, fit-camera), layer tabs (Mainplate / Gear train / Bridges / Dial & hands + solo/eye per layer), parts tray (grouped, teeth/pitch sub-labels), caption zone (top-left safe area, demo grammar), milestone indicator (quiet, §3.2), Help button, "Load example train" button, Home link, inspector (S6). | Landing CTAs, Learn deep links, direct URL/bookmark | Home → S1; Learn (inspector link) → S3; Help overlay S7 (modal over shell) |
| S6 | **Part inspector** (in-shell panel, not a route) | — (within `/simulator`) | Per-instance truth: name (G15), teeth/module, mesh partners, implied vs canonical period (Audit 1 S1), amplitude for balance (S3), state lines (meshed/locked/unmeshed/coupled), actions: **Flick balance** (balance only, G24), Duplicate, Remove, **Learn more →** part page. | Desktop: right-side panel, appears on selection, dismissible (Esc). Mobile: bottom sheet, collapsed by default (§3.3). Empty-selection state: instructions + first-missing-link summary if a partial chain exists. | Clicking/tapping a placed part; keyboard Tab-through | Esc/deselect; "Learn more" → S3 (sim state preserved in-session — browser back returns to the *same tab's* sim if the SPA shell isn't unloaded; builders: Learn links from inspector open in a **new tab** in v1 to guarantee the build survives, see §4 friction F4) |
| S7 | **Help / shortcuts overlay** | — (modal over S5; also reachable from landing footer → opens S5 then overlay if JS present, else static list on landing) | Teach controls without a manual wall. | Shortcut table (Space play/pause, arrows nudge ¼ grid, Shift+arrows 1⁄16, Delete remove, Esc deselect/cancel drag, F fit-all, Ctrl+Z undo, ? or H help), the rim-flick gesture (G23), layer rules in 3 lines, "what the captions mean" legend (near-mesh/meshed/locked colours **with shape/brightness redundant cue**, Audit 2 §7). | "?" button/key (H or ? — pick `?`), landing footer | Esc/close button; **opening Help auto-pauses** if playing and restores prior play state on close only if it was playing when opened (state this in plan) |
| S8 | **First-run / onboarding state** | — (state of S5, not a screen) | Empty plate → first mesh → first beat, demo-style, never modal (design §Work area). | Opens on Gear train layer, empty plate, 3-beat caption sequence (drag barrel → mesh centre → "MESHED!"), persistent "Load example train" button, tray items pulse-highlighted in sequence. Dismissible by doing the action or pressing Esc / clicking ✕ on caption zone. | First arrival at `/simulator` with empty session (no query params) | Completes on first mesh; never replays this session; replayable in v2 via Help "restart tour" (defer) |
| S9 | **Example-train loaded state** | — (state of S5) | Known-good build to run, then break apart (design §Work area, Audit 2 §3). | Canonical train (§6 part data `exampleTrain`) at true mesh distances, paused at STUDY, badge "EXAMPLE TRAIN", caption invites Play then "now drag a wheel out and rebuild it". One undo snapshot protects prior build (G8). | Landing "Load a running train" CTA (`/simulator?train=example`), in-sim button | Any edit (becomes user's build); Play → running state |
| S10 | **Running / paused / locked / ungated states** | — (states of S5, §2) | The sim's own states, each with in-world signal (design §Feedback). | Running (power path lit, beat flash), paused (phase label, G9), powered-ungated (strain), locked/conflict (red loop), spinning-down (B4). Speed badge mirrors demos ("▶ STUDY SPEED" / "3× SLOWER"). | Play/edits per §2 | Per §2 transitions |
| S11 | **Loading state** | — (state of S5; brief states on S1–S4 not needed, static HTML) | Three.js chunk is the heavy asset; never a blank page. | Pixel-font "LOADING THE MOVEMENT…" + progress shimmer over dark plate outline; landing/Learn remain fully usable if sim chunk fails (retry button → S12). Target: shell interactive < ~3 s on mid-range laptop/broadband (builder's number to state). | Navigating to `/simulator` | Chunk ready → S8/S9; failure → S12 |
| S12 | **Error / unsupported states** | — (states of S5; plus global 404) | Honest failure, never silent breakage (design anti-goal). | (a) **WebGL unavailable:** static fallback panel over plate area — "This simulator needs WebGL" + link to Learn + example-train **poster description**; no canvas attempted. (b) **Chunk load failure:** retry button + Learn link. (c) **Invalid deep link** (`?part=bogus`): sim loads empty, caption "UNKNOWN PART — here's the tray" (never an error page for a query param). (d) **JS disabled:** `<noscript>` on landing/Learn explains sim needs JS and Learn still works; sim route shows same. (e) **404:** static branded page, links to home/Learn/simulator (§5). | (a) capability probe at boot; (b) network; (c) §5.3 validation; (e) unknown path | (a) terminal-with-Learn (no retry loop); (b) retry; (e) link-out |
| S13 | **Mobile breakpoint layout** | — (state of S1–S5 below ~900 px) | Desktop-first, usable-not-perfect on phones (settled). | Tray → bottom strip (horizontal scroll, same groups); layer tabs stay top-reachable; transport compacts (Play + preset cycle button; slider hidden); inspector → collapsed bottom sheet (tap part = sheet peeks name+state, expand for actions); captions shrink but keep ≥ minimum CSS px (design §Art/a11y); plate pannable, basic Pointer-Events drag works; pinch/fine-mesh explicitly not acceptance criteria. Landing stacks vertically; Learn is single-column (native static behaviour). | Viewport < ~900 px (live resize across breakpoint must not lose placed parts or sim phase) | Resize back ≥900 px restores desktop layout, same session state |

### 3.2 Simulator-shell component notes (things screens share)

- **Caption zone is a component with a queue, not free text.** One
  caption at a time, ~4 s, typed reveal only on first encounter
  (design §Captions). Priority order when events collide:
  lock/conflict > broken-running-chain > first-beat/milestone >
  mesh/placement > Tier-1 encounter. A higher-priority caption
  pre-empts; lower-priority queued events are dropped, not stacked.
  This queue is what prevents caption spam during spin-downs (B4).
- **Milestone indicator:** quiet corner counter (Audit 2 §3 ladder:
  first placement → first mesh → powered pair → chain reaches escape
  → first beat → sustained 10 s → full dress → conflict survived),
  captions only, gates nothing, no persistence beyond session.
- **Transport bar** owns: Play/Pause (Space), STUDY/SLOW/REAL preset
  segmented control, in-world speed badge, mute (prominent, session-
  persistent), fit-all (F), Help (?), Load example train, Home.
  Scroll-wheel over canvas = camera zoom and must never fight the
  (DOM) speed control (Audit 2 M4.4).
- **All colour-only signals get a redundant cue** (brightness/shape):
  in-tolerance = green **and brightened**, locked loop = red pulse
  **and** caption, running = power-path glow **and** beat flash.
  Required for colour-vision accessibility (Audit 2 §7) and stated
  here so the plan cannot defer it.

### 3.3 Sitemap (text form)

```
/                        S1 Landing
/learn                   S2 Learn index
/learn/parts/<slug>      S3 Part page ×13 (§6.3 slugs)
   mainspring-barrel, centre-wheel, third-wheel, fourth-wheel,
   escape-wheel, pallet-fork, balance-wheel, hairspring,
   bridges-and-cocks, mainplate-and-jewels, dial, hands,
   going-train (overview)  [overview slug optional v1 — see §6.3]
/learn/timeline          S4 Timeline
/learn/timeline#<anchor> entries, canonical anchors cited from part pages
/simulator               S5 Simulator shell (S6–S13 are states of it)
   ?train=example          → S9
   ?part=<slug>            → S5 with part selected/highlighted (§5.3)
   ?part=<slug>&focus=...  → camera centred (§5.3)
*                         S12e 404 (static)
```

---

## 4. User flows

### 4.1 Diagrams (textual)

**Flow A — first visit (the flow that decides whether the site lives):**

```
Arrive `/` (S1 landing)
  └─[CTA: Enter the simulator]→ `/simulator` empty, Gear train (S8)
       └─ caption 1: drag barrel ─→ place barrel
            └─ caption 2: mesh centre pinion ─→ first mesh "MESHED!" (milestone 2)
                 ├─[stuck]→ "Load example train" (S9) ─→ Play ─→ first beat
                 └─[continue]→ add parts… ─→ Play (dead press?)
                            └─ "first missing link" caption (§2.5) ─→ fix link
                                                              └─→ FIRST BEAT (milestone 5)
                 └─[escapement close-up]→ zoom (F / dbl-click) ─→ STUDY phase labels
                            └─ flick balance / swap spare ─→ wrong-ratio aha (§2.5 B7)
Drop-off risks: F1 empty-plate paralysis, F2 silent dead Play, F3 pixel-hunting mesh.
```

**Flow B — learning-led:**

```
Arrive `/` or search engine
  └─→ `/learn` (S2) or `/learn/parts/<slug>` (S3) directly
        └─ read part → history dates → timeline anchors
             └─[Try it: "Open <part> in the simulator"]→ `/simulator?part=<slug>` (S5)
                  └─ part highlighted/selected, camera centred (§5.3)
                       └─ place it / mesh it ─→ in-sim caption (Tier 1→2)
                            └─[inspector] "Learn more →" ─→ SAME part page (S3, new tab, F4)
Drop-off risks: F5 read-everything-build-nothing, F6 deep link lands on confusing plate.
```

**Flow C — returning (same session / new session):**

```
Same tab this session: browser Back from Learn/inspector → build EXACTLY as left
  (sim state is in-memory; see F4 — so Learn-from-inspector MUST open new tab in v1,
   or the shell must be kept alive; pick new-tab, §3 S6).
New tab / new visit / refresh: empty plate + S8 captions again (v1: no persistence,
  settled). Landing CTA "Load a running train" is the returning shortcut.
  └─→ S9 example → break/rebuild → milestones re-fire this session only.
Drop-off risks: F7 "my build vanished" (refresh), F8 re-onboarding fatigue.
```

### 4.2 Per-step friction + fixes

| # | Step | Friction | Fix (spec'd, not aspirational) |
|---|---|---|---|
| F1 | First 5 s in sim | Empty plate, no idea what to drag first (Audit 2 §1). | S8: Gear-train opener, tray pulse on barrel, caption 1 names the drag. Acceptance: first-time user meshes barrel+centre within 3 min with no instructions beyond captions (design §Acceptance, retained). |
| F2 | First Play press on partial build | Silence reads as "broken game" (Audit 2 M1.5). | Every dead Play captions the first missing link in power order (§2.5) + strain/shiver for powered-ungated. Covered by B-matrix acceptance. |
| F3 | Meshing by eye | Invisible pitch distance; pinion occluded under wheel (Audit 2 M1.2/M1.3). | Pitch circles brighten within 2× tolerance, magnet-snap overrides grid, pinion marker/X-ray while dragging. If a user cannot mesh in 3 min, the spec — not the user — has failed. |
| F4 | Sim → Learn → back | In-memory build dies if navigation unloads the sim tab. | Inspector "Learn more" opens **new tab** in v1 (target=_blank, rel=noopener). Sim→Home links likewise. Returning via browser Back within the same tab only works if the shell was never unloaded — do not promise it. This is a v1 constraint to state in Help ("open Learn in a new tab; your build lives in this tab"). |
| F5 | Learn-first reader never builds | Static pages are satisfying to finish; sim is intimidating. | Every part page's primary CTA is the sim deep link (§6.2), and the deep link lands with the part **already selected and its tray item highlighted**, camera centred — one drag from placing. Optional v1.1: the example train with that part pre-placed (`?train=example&part=<slug>` selects it). |
| F6 | Deep link lands mid-confusion | `?part=` on a non-empty existing session: replace build or add? | Rule: if session plate is empty → select/highlight part, suggest example optionally. If plate non-empty → **never clear silently**: select the tray item, caption "PALLET FORK — drag it onto the plate (your current build is untouched)". `?train=example` is the only param allowed to replace a build (with undo snapshot, G8). |
| F7 | Refresh loses the build | User expects autosave (settled: none in v1). | Landing + sim fine print: "Your build lives in this tab." + beforeunload prompt **only** if plate non-empty and milestones ≥ first mesh (builder's call — must pick one; silent loss is the unacceptable option). URL-encoded build sharing is defer (§7). |
| F8 | Returning user re-reads onboarding | S8 captions replay every cold visit. | S8 captions dismiss permanently per session on first mesh; on later cold visits they are shortened to one line ("Drag parts on. Mesh them. Press Play — or load the example train.") unless the plate is still empty after 20 s. Milestone Tier-1 suppressions are per-session (v1). |
| F9 | Escapement illegible at whole-plate zoom | Pixel pass erases pallet action (Audit 2 §7). | Zoom-to-escapement is a first-class gesture (dbl-click part centres, F fits); first-beat moment auto-suggests via caption "Double-click the fork to zoom in" (once). Legibility screenshot acceptance at default framing in STUDY (§2.8 G37). |
| F10 | Mobile visitor bounces | Desktop-first sim on a phone looks broken. | Below 900 px: S13 layout + landing CTA copy changes to "Best on desktop — Learn works anywhere" with Learn as primary mobile path. Never block mobile from Learn (static pages are the mobile product). |
| F11 | Audio surprise | Tick at 6/s at REAL startles. | Sound only after first Play gesture (autoplay policy + design §Audio), gain speed-scaled, prominent mute, mute persists for session. Beat flash is the visual equivalent (reduced-motion disables). |

---

## 5. Vercel hosting / routing

The site is **one Vercel project, fully static** (no functions, no
database, no analytics backend in v1). Builder chooses the static
framework (the design doc leaves stack to the plan — candidates: a
meta-framework with static generation such as Astro/Next.js, or Vite
with prerendered entry pages); this section constrains *routing and
hosting behaviour*, not the framework choice. Vercel facts below were
checked against current Vercel docs during this audit (project
configuration `vercel.json`/rewrites/redirects/headers, preview
deployments, environments).

### 5.1 Routing decision: NOT a whole-app SPA

A single-page app with client-side routing for everything would make
Learn pages invisible to search engines, un-linkable per-part (hash
routing aside), and slow on landing (Three.js in the critical path).
Instead:

| Route class | Kind | Why |
|---|---|---|
| `/`, `/learn`, `/learn/parts/<slug>`, `/learn/timeline`, 404 | **Prerendered static HTML** (SSG at build time from §6 content records) | SEO ("pallet fork", "breguet overcoil"), instant first paint, works without JS for text, shareable per-part URLs, zero backend. |
| `/simulator` | **Single static route shell** + lazily loaded Three.js chunk | Only one "app" page; everything in §3 S6–S13 is state inside it. No sub-routes (`/simulator/inspector` etc. do not exist). |
| Unknown paths | Static 404 page (S12e) | A catch-all rewrite to `/` or `/index.html` is **explicitly rejected**: it swallows Learn typos, breaks 404 semantics, and makes preview/deep-link debugging miserable. Vercel serves a custom `404.html` for unmatched static routes. |

Config-level corollaries for `vercel.json` (builder writes exact file;
these are the requirements it must satisfy):

- `cleanUrls: true` (no `.html` in URLs) and a **single** trailing-slash
  policy (recommend no trailing slash except root) — pick in plan, apply
  uniformly, redirect the other form.
- Rewrites: **none needed** if the framework emits real files per route.
  If the builder chooses a Vite SPA-style build for the simulator only,
  the one allowed rewrite is `/simulator` → its shell `index.html`
  (extensionless deep link), never a wildcard.
- Redirects: only the www→apex (or apex→www) host redirect and any
  renamed Learn slug's permanent (308) redirect. No path rewrites to
  external URLs.
- Headers: shipped in `vercel.json` `headers` (cache policy §5.4) or
  framework defaults achieving the same.

### 5.2 What is intentionally NOT on Vercel

No backend functions, no accounts/auth, no persistence, no build
saving/sharing service, no analytics in v1. The simulator's entire
state is client-side (§2.7 G28). If the human later wants shareable
builds, the cheap static route is a URL-hash-encoded build
(`#build=…`) decoded client-side — still no backend — listed as defer
in §7. **Do not add Vercel KV/Postgres/Blob or any function** to make
v1 "feel" like it saves; the settled no-persistence decision stands,
and F7 handles the honesty.

### 5.3 Deep links between Learn and simulator

Query-param contract on `/simulator` (validated at boot; unknown values
degrade per S12c, never error):

| Param | Values | Behaviour |
|---|---|---|
| `?train=example` | `example` only in v1 | Loads S9 (undo-snapshot, §2 G8). Without it, a fresh session starts empty (S8) even if `?part=` present. |
| `?part=<slug>` | Slugs from §6.3 (`pallet-fork`, `mainspring-barrel`, …) | Tray item for that part is highlighted + its inspector-style info card is pre-opened (name, role line, key numbers) with a "Drag me onto the plate" prompt. If a same-type instance is already placed, that instance is selected instead. Never clears a non-empty build (F6). |
| `?focus=<slug>` or `focus=self` semantics with `?part=` | e.g. `?part=pallet-fork&focus=escapement` | Camera centres on the named placed part (or, if none placed, on the plate position where coupling would occur per escapement geometry — builder's constant). Optional; `?part=` alone must already centre the *tray highlight*, `focus` only moves the camera. Keep v1 simple: `part` required for focus to do anything. |
| `?speed=study\|slow\|real` | Preset names from §Play controls | Sets the *next* Play speed; does **not** auto-play. First Play still requires the gesture (audio policy, F11). Learn "watch it tick" buttons may use `?train=example&speed=study` but must not autoplay motion with sound. |
| (none) | — | S8 first-run. |

Reverse links: sim inspector "Learn more →" → `/learn/parts/<slug>` for
the selected instance's type (new tab, F4). Sim Help overlay links to
`/learn` index. Landing CTAs: primary `/simulator`, secondary
`/simulator?train=example`.

Slug stability is a public contract: once `/learn/parts/pallet-fork`
ships, the slug never changes (add a 308 redirect if it must). Slugs
double as instance type ids (§2.3 G15) — one registry, §6.4.

### 5.4 Asset caching

| Asset class | Cache policy (requirement for `vercel.json`/framework) |
|---|---|
| Hashed JS/CSS/wasm/fonts under a versioned assets dir (`/_astro/`, `/assets/`, framework equivalent) | `Cache-Control: public, max-age=31536000, immutable` — filenames change per build, so long caching is safe and makes returning visits instant. |
| HTML documents (`/`, `/learn/**`, `/simulator`) | Short/no-cache revalidation (`max-age=0, must-revalidate` or framework default equivalent) so a new deployment reaches returning users immediately; HTML is tiny because the heavy sim chunk is separate. |
| Static images/posters (landing hero, OG image) | Long cache with hashed/versioned filenames; unversioned images (favicon, OG) short cache. |
| Three.js sim chunk | In the hashed-assets class (immutable). Code-split so landing/Learn **never download it**: `/simulator` loads shell HTML fast (S11), then the chunk. Chunk-split failure → S12b retry. |
| Fonts (pixel font for captions/headings) | `font-display: swap`, self-hosted (no third-party font CDN dependency), in hashed assets. Minimum caption CSS px size is a design requirement regardless of canvas scale (design §Art). |

### 5.5 Preview deployments, domains, environments

- **Preview per PR (required workflow):** the Git repo's non-production
  branches and pull requests each get a Vercel Preview deployment with
  branch-specific and commit-specific URLs (current Vercel behaviour:
  preview deployment on push to a non-production branch or PR creation;
  the PR comment/dashboard carries the link). The plan must state:
  (a) production branch = `main`; (b) previews are the acceptance
  environment for §7's screenshot/legibility checks; (c) preview URLs
  carry `X-Robots-Tag: noindex` by default on Vercel generated URLs, so
  previews won't pollute search results — **except** a custom domain
  assigned to a preview Git branch, which Vercel does not noindex;
  therefore symmetrical rule: do **not** assign the production custom
  domain (or any public custom domain) to a preview branch in v1.
  (d) Deployment Protection: if enabled on the team, previews may
  require Vercel sign-in — the plan must pick and state the setting so
  testers aren't locked out of the acceptance URL.
- **Production:** merge to `main` → production deployment → production
  domains repoint. First-deployment caveat (Vercel makes the very first
  deployment of a new project a production deployment regardless of
  branch) — plan should sequence repo connection accordingly so an
  accidental first preview doesn't become the public URL.
- **Custom domain (placeholder):** `<custom-domain-TBD>` — e.g.
  `timepiece-simulator.example` in all docs/plans until the human buys
  a domain. Plan requirements once chosen: add domain in project
  settings, DNS per Vercel instructions, decide apex-vs-www canonical
  + 308 redirect the other way, set it as the production domain (not a
  preview branch domain, §above), and update OG/canonical URLs (build
  reads domain from one config constant — no hardcoded hostnames in
  Learn content). Until then the `*.vercel.app` production URL is the
  public address and all links remain relative.
- **Environments:** Local / Preview / Production are the only ones
  needed in v1 (no custom staging environment — Preview + a `staging`
  branch domain only if the human later wants a stable QA URL; cost
  note: custom environments are Pro/Enterprise, preview-branch staging
  works on Hobby). No environment variables are needed in v1 (fully
  static); if the builder adds any (build-time only), document scope
  per environment — Preview must never receive Production-only values
  by accident (Vercel env scoping handles this; state it so nobody
  "fixes" a preview by copying prod vars).

**Sources for this section:** Vercel project configuration
(`vercel.json` rewrites/redirects/headers/cleanUrls/trailingSlash):
https://vercel.com/docs/project-configuration ;
environments & preview deployments (branch/PR previews, generated URLs,
noindex on preview URLs, first-deployment-is-production rule):
https://vercel.com/docs/deployments/environments (fetched this audit);
custom 404 pages (SPA catch-all alternative explicitly not chosen):
https://vercel.com/docs/routing/custom-404-pages ;
frameworks/static-asset support matrix:
https://vercel.com/docs/frameworks .

---

## 6. Horology learning section spec

### 6.1 IA

```
/learn                        index: grouped parts (§6.3), reading order, timeline link
/learn/parts/<slug>           one page per part (13 in v1, §6.3)
/learn/timeline               cited timeline (§6.5), anchors per entry
```

- **Index grouping follows power flow**, which is also reading order:
  Power (barrel) → Going train (centre, third, fourth, overview) →
  Escapement (escape wheel, pallet fork) → Regulating (balance,
  hairspring) → Structure (bridges & cocks, mainplate & jewels) →
  Dial & hands. This mirrors tray groups (design §Work area) so Learn
  and tray teach the same map.
- **One page per part, not one long essay.** Part pages are the SEO
  surface, the deep-link targets, and the inspector's "Learn more"
  destinations. A combined "how a watch works" long page is *defer*
  (§6.6) — the timeline already carries the narrative spine.
- Every part page links: prev/next in reading order, its timeline
  anchors, and the simulator (§6.2). The index links down to parts and
  across to timeline. No orphan pages: sitemap generation from the
  content registry is a build requirement (§6.4).

### 6.2 Per-part page template (mandatory fields)

Every part page renders exactly these blocks, in this order, all fields
required in the content record (§6.4) — a missing field fails the build:

1. **Name + Tier-1 line** — heading (pixel font) + the part's Tier-1
   caption (≤7-word role) as sub-caption. Identical text to the in-sim
   first-encounter caption (single source, §6.4).
2. **What it does** — 3–6 plain sentences: role in the movement,
   what would happen without it. Written for a curious non-watchmaker.
3. **How it connects** — 2–4 sentences on neighbours (drives/is driven
   by, meshes with, engages with), matching the sim's mating matrix.
4. **In the simulator** — concrete, testable interactions: how to
   place/mesh/couple it, what caption/state it produces, any v1
   simplification stated honestly (e.g. bridges removed ≠ train stops;
   flat hairspring, overcoil deferred; mainspring never runs down).
   This block is generated partly from part data (teeth, module,
   period) so Learn numbers can never drift from sim numbers.
5. **Key numbers** — table from part data: teeth/leaves, module
   class, canonical period and/or amplitude/lift facts where
   applicable. For non-gear parts: the defining number (fork travel
   ≈10°, lift ≈52°, beat 21,600 vph = 3 Hz = 6 beats/s).
6. **History** — dated bullets, **each with an inline source URL**
   (§6.5 is the master list; part pages reuse the same entries).
   Undated claims allowed only as clearly-marked simplifications.
7. **Try it** — primary CTA: "Open `<Part>` in the simulator" →
   `/simulator?part=<slug>` (§5.3), plus, where relevant, a second
   link `?train=example&part=<slug>` ("see it running in the example
   train"). Secondary: prev/next part.
8. **See also** — timeline anchors touching this part + the one
   neighbour part page.

### 6.3 Part list (derived from Audit 1 §5.2 captions + design tray)

Slugs are the public contract (§5.3). "§5.2 source" = Audit 1 §5.2
caption row(s) the entry is built from; rows marked † are additions
where §5.2/ the tray imply a part the caption list doesn't name
(third wheel, dial, hands, mainplate/jewels).

| Slug | Part | Tier-1 line (≤7-word role, from §5.2 where given) | Key numbers (canonical train) | Sim interaction ("In the simulator" block) | §5.2 source |
|---|---|---|---|---|---|
| `mainspring-barrel` | Mainspring barrel | "Stores the power — slowest turn here" | Great wheel 84T → centre pinion 12; 1 turn ≈7 h; torque steady (never runs down) | Torque source behind train; second barrel = labelled conflict experiment (G16); no reserve countdown ever | "MAINSPRING BARREL — slowest turn ≈7 hours" |
| `centre-wheel` | Centre wheel & pinion (compound) | "One turn per hour — carries the minute hand" | Wheel 80T / pinion 10† (train set: centre wheel 80, drives third pinion 10); 1 h/rev canonical | Compound part; wheel driven by barrel great wheel, pinion drives third wheel; minute hand coaxial here (hands page) | "CENTRE WHEEL — one turn per hour" |
| `third-wheel` † | Third wheel & pinion (compound) | "The middle multiplier — steadily faster" | Wheel 60T, pinion 8 leaves driven from centre; 7.5 min/rev canonical | Compound; implied period in inspector drifts visibly when a wrong-count spare replaces it (B7) | Implied by §2.1 train + tray; no §5.2 row — authored to same template |
| `fourth-wheel` | Fourth wheel & pinion (compound) | "One turn per minute — the seconds wheel" | Wheel 120T / pinion 8; drives escape pinion 10; 60 s/rev canonical | Compound; seconds hand coaxial here, stepping ⅙ s at 1× | "FOURTH WHEEL — one turn per minute; seconds step, don't sweep" |
| `going-train` | Going train (overview) | "Multiplies speed ~5,000:1, barrel to escape" | Stage ratios multiply; barrel→escape 5,040:1, centre→escape 720:1 (illustrative set) | The mesh graph itself: arbitrary networks, conflict locks, compatible cycles (G17–G18); wrong ratios still run (B7) | §2.1 arithmetic + §5.2 mesh rows |
| `escape-wheel` | Escape wheel | "15 club teeth — half a tooth per beat" | 15 club teeth; 12°/beat; 5 s/rev (720 rev/h) | Engages only the pallet fork; steps, dwells, drops; recoils 1–2° only at unlock | "ESCAPE WHEEL — 15 teeth, half a tooth per beat: 5 s a turn" + LOCK/UNLOCK/DROP rows |
| `pallet-fork` | Pallet fork (Swiss lever) | "Swings barely 10° — cuts power into beats" | Stones span 60° (2½ teeth); arbor at 1.155R; fork travel ≈10°; includes guard pin, horns, banking pins as sub-features | Couples escape wheel ↔ balance; guard pin/safety-roller block shown geometrically, no shock sim (caption-only, §5.2 guard-pin row) | "PALLET FORK — swings barely 10°" + GUARD PIN row (same page, own subsection+anchor `#guard-pin`) |
| `balance-wheel` | Balance wheel & roller | "Free most of its swing — the heartbeat" | 21,600 vph · 3 Hz · 6 beats/s; amplitude ≈285–300° coupled; lift 52°; impulse jewel + safety roller | Free oscillator when uncoupled (decays), sustained when coupled; flick affordance G23–G27; inspector amplitude readout | "BALANCE — free for most of its swing…" |
| `hairspring` | Hairspring (balance spring) | "Breathing spring — sets the beat rate" | Flat spiral in v1; coils tighten/open with swing; overcoil deferred (1795, §6.5) | Breathing animation keyed to balance angle; caption states flat-vs-overcoil simplification | "HAIRSPRING — breathing: coils open one way, close the other" |
| `bridges-and-cocks` | Bridges & balance cock | "Hold pivots in jewels — the frame's top half" | Geneva stripes, polished sinks/bevels (visual); balance cock carries top jewel, shock spring, stud | Structural: never gears; removing one does **not** stop train in v1 (captioned simplification, C8) | "Bridge — holds pivots in jewels…" |
| `mainplate-and-jewels` † | Mainplate, jewels & screws | "The bed everything pivots in" | Perlage texture; jewel bearings (rubies) at pivots; heat-blued screws | Permanent plate; shafts clamp to it (G35); jewels are furniture aligned over pivots, locks nothing | Tray "Furniture" + Audit 1 §5.1 nods 1,3,4 |
| `dial` † | Dial | "The face the train is really for" | Navy disc; sits on Dial & hands layer, ghosts the train beneath | Decorative-over-running: must never stop the train (Milestone 7); solo/eye per layer (G22) | Tray "Dial" (design §Parts) |
| `hands` † | Hands (minute & seconds) | "Driven when they sit on their arbor" | Minute ← centre arbor 1 rev/h; seconds ← fourth arbor, 1 rev/min stepping ⅙ s at 1× | Coaxial = driven (cheapest honest verification, C6/M7); off-arbor = inert, caption says which; hour hand deferred (Phase 3) | Design §Parts (hands driven) amending Audit 2; §5.2 fourth-wheel row |

(† = Audit 1 §5.2 has no dedicated caption row; content authored to
the same template from Audit 1 §2 facts + the design tray. The
`going-train` overview is the one page whose Tier-1 line is authored
here rather than copied — flag for human approval in the plan.)

### 6.4 Authoring format — single-sourced content

**One content registry feeds both Learn pages and in-sim captions.**
Requirement, not preference: if the Tier-1 line (or any number) can
differ between the Learn page and the simulator, the design has failed.

- **Part data (numbers, sim parameters):** a typed TypeScript registry
  (`PartDef` per slug): teeth/leaves, module, pitch radii, sub-planes,
  canonical period, home layer, tray group/sub-label, example-train
  placement. This is the *existing* parametric part data the design
  already requires (physics + rendering share it) — Learn imports it.
- **Prose + captions:** one content file per part (Markdown with
  frontmatter, or equivalently a TS record — builder picks; Markdown
  is recommended so writers never touch TS). Frontmatter carries:
  `slug`, `name`, `tier1`, `tier2` (array of in-context lines),
  `tier3`, `role` (what-it-does body), `connections`, `inSimulator`,
  `history` (dated items, each `{date, text, sourceUrl}`),
  `seeAlso`. Body = any longform beyond the template fields.
- **Build split (the load-bearing detail):** at build, generate
  (a) full Learn pages (SSG) from prose+data, and (b) a **captions-only
  JSON** (`tier1/2/3` per slug + inspector strings) bundled into the
  simulator chunk. The simulator must **not** bundle longform prose —
  landing/Learn stay light and the sim chunk stays the only heavy asset.
- **Validation gates (build fails if violated):** every slug in
  PartDef has a content file and vice versa; every history item has a
  `date` + `sourceUrl`; every Tier-1 ≤7 words (lint); every part page
  has a `?part=` deep link; sitemap includes all slugs; timeline
  anchors referenced by part pages exist.
- **Editing workflow:** authors edit Markdown only; numbers change in
  PartDef only (which also changes physics — deliberate: one edit, both
  update). Content PRs preview on Vercel Preview deployments (§5.5) —
  this is where "cheap static content" pays off.

### 6.5 History timeline (researched online for this audit; every row cited)

Master list for `/learn/timeline`; part pages reuse rows via anchors.
Dates are stated with the precision the sources support — where
historians dispute a date, the page must say so.

| Date | Fact (as it should appear on the site) | Source URL |
|---|---|---|
| Late 13th century | The **verge escapement** appears in Europe — the oldest known mechanical escapement; with a foliot/balance it makes the first all-mechanical clocks possible. Its wheel is driven briefly backwards each swing ("recoil") — the flaw later escapements exist to fix. | https://en.wikipedia.org/wiki/Verge_escapement · https://www.hodinkee.com/articles/a-brief-history-of-escapement-development ("13th Century: Verge Escapement") |
| c. 1400–1430 | **Coiled springs** are used in locks, then in clocks. Mainsprings appear in **15th-century** European spring-driven clocks, replacing hanging weights; the oldest surviving mainspring clock (the Burgundy Clock, Nuremberg) dates to **around 1430**. There is no single inventor — crediting Peter Henlein (c. 1511) is a later error. | https://en.wikipedia.org/wiki/Mainspring · https://www.hodinkee.com/articles/consider-the-mainspring |
| 15th century (dated example 1525) | The **fusee** — a cone-shaped pulley that evens out the mainspring's fading pull as it unwinds — appears alongside the first spring-driven clocks. (Often mis-credited to Jacob Zech, Prague, c. 1525; the earliest *dated* fusee clock is his, the device itself is earlier.) | https://en.wikipedia.org/wiki/Fusee_(horology) |
| **1675** (disputed priority) | The **balance spring (hairspring)** is published: Christiaan Huygens describes a spiral balance spring in the *Journal des sçavans* in 1675 (protecting priority with an anagram letter of 30 Jan 1675). Robert Hooke claimed he had conceived it years earlier (c. 1658) and quarrelled over it for decades; who was first is still argued — the form the world adopted was Huygens' spiral. Accuracy jumps from hours/day to minutes/day. | https://en.wikipedia.org/wiki/Balance_spring · https://watchesbysjx.com/2019/02/robert-hooke-huygens-hairspring-inventor.html · https://www.breguet.com/en/breguet-house/1775-1801/invention-breguet-balance-spring ("flat balance spring, invented by Huygens in 1675") |
| Late 17th century (c. 1680s) | The **minute hand** is introduced to pocket watches (Daniel Quare is credited; he patented a repeating watch in 1680). Before the hairspring, watches rarely resolved minutes well enough to need one. | https://www.hautehorlogerie.org/en/watches-and-culture/watchmaking-knowledge/encyclopedia/daniel-quare · https://www.britannica.com/biography/Daniel-Quare |
| **1704** | **Jewel bearings:** Nicolas Fatio de Duillier's method for drilling pierced stones is patented in England (Patent No. 371, 1704); jewelled watches exhibited to the Royal Society March 1705. Rubies at pivots cut friction and wear for centuries after. | https://en.wikipedia.org/wiki/Nicolas_Fatio_de_Duillier · https://monochrome-watches.com/technical-perspective-jewel-bearings-watch-movement-rubies/ |
| **c. 1754–1756** | The **lever escapement** is invented by English clockmaker Thomas Mudge (sources give c. 1754 / c. 1756 / a 1750–55 experimental clock). Detached lever + ruby pallets: the balance is only touched near the centre of its swing — ancestor of the Swiss lever in the sim. Modern (club-tooth/Swiss) form develops through the late 18th–19th century (improved by Breguet 1787, Litherland 1791, Massey 1800 per standard histories). | https://en.wikipedia.org/wiki/Lever_escapement · https://museum.seiko.co.jp/en/knowledge/MechanicalTimepieces06/ |
| **1795** (not 1801) | **Breguet overcoil:** Abraham-Louis Breguet raises the hairspring's last coil above the plane and curves it inward so the spring "breathes" concentrically, improving isochronism and reducing staff wear. **Correction to common misdating: 1801 is Breguet's tourbillon patent (26 June 1801), a different invention.** The sim's flat hairspring caption points here. | https://www.breguet.com/en/breguet-house/1775-1801/invention-breguet-balance-spring ("In 1795 Abraham-Louis Breguet solved the problem…") · https://www.hautehorlogerie.org/en/watches-and-culture/watchmaking-knowledge/encyclopedia/abraham-louis-breguet- · (1801 tourbillon, for contrast:) https://www.breguet.com/en/magazine-quai-de-l-horloge/272497/birth-tourbillon |
| **1902** | **Synthetic ruby:** Auguste Verneuil's flame-fusion process makes lab-grown ruby/sapphire — today's jewel bearings — cheap and uniform, ending reliance on natural stones. | https://en.wikipedia.org/wiki/Jewel_bearing |
| **1934** | **Incabloc shock protection:** Georges Braunschweig & Fritz Marti (Universal Escapements, La Chaux-de-Fonds) patent the lyre-spring shock system that carries the balance's top jewel in a movable bushing — the spring visible on the sim's balance cock (visual only; no shock sim in v1). | https://en.wikipedia.org/wiki/Incabloc_shock_protection_system · https://monochrome-watches.com/the-history-and-evolution-of-shock-resistance-in-watches/ |
| 2006 (context row) | Silicon hairsprings arrive (Breguet's first wristwatches with silicon balance spring/escapement, 2006) — immune to magnetism, corrosion-resistant; the modern material chapter beyond this sim's steel hairspring. | https://www.breguet.com/en/breguet-house/1775-1801/invention-breguet-balance-spring (silicon section) |

Explicitly **not** given invented dates on the site: Côtes de Genève
striping and perlage (finishing techniques — describe, don't date;
Audit 1 §5.1 sources them as techniques, not inventions), the going
train's internal layout (describe the multiplicative principle, §2.1
of Audit 1), and "Swiss lever" as a single invention moment (it is
Mudge's lever + later Swiss club-tooth development — the timeline
says exactly that).

### 6.6 Must / should / defer vs Phase 1–2 sandbox scope

Learning pages are static content — they cost no physics, no runtime,
and no phase delay. The split is therefore generous to v1:

| Tier | Item |
|---|---|
| **Must ship in v1 (with Phase 1–2)** | Content registry + build split (§6.4) incl. validation gates; Learn index; all 13 part pages to template (§6.2–6.3); timeline page with §6.5 cited rows; Tier-1/2/3 captions single-sourced into sim; both-way deep links (§5.3); honest-simplification blocks (bridges, flat hairspring, never-run-down barrel, driven-vs-inert hands). |
| **Should ship in v1 if cheap (plan decides)** | Prev/next part navigation; `?train=example&part=` combined link on escapement pages; guard-pin anchored subsection on pallet-fork page; OG/social image per part page (generated from template); "restart tour" in Help. |
| **Defer to post-v1 / Phase 3** | Long-form history essays per part beyond template bullets; combined "how a watch works" narrative page; glossary page; quizzes; branded-watch histories (the AP/Omega demo calibres are Phase 3 guided content — v1 Learn must also avoid any wording implying brand affiliation/endorsement); URL-encoded shareable builds; overcoil interactive demo (needs the deferred third sub-height geometry). |

---

## 7. Concrete drop-in additions / rewrites for the design doc (ranked)

Written as text the plan/human can paste into
`2026-12-25-timepiece-simulator-design.md`. **Must** = builder invents
wrong/silent behaviour without it. **Should** = cheap now, expensive
later. **Defer** = correctly later; listed so the deferral is a
decision, not an omission.

### Must (before writing-plans)

| # | Drop-in (where it lands in the design doc) | Source |
|---|---|---|
| M-A1 | **New subsection "Editing a running watch"** (§Work area): grab lifts part out of graph immediately, shaft angle freezes, Esc reverts, drop re-solves with phase preserved modulo one pitch; nudge = grab; duplicate/clear/load-example semantics (G1–G8). One paragraph + the G-table as acceptance. | §2.1 |
| M-A2 | **New subsection "Pause/speed inside a beat"** (§Play controls): pause freezes phase fraction incl. mid-recoil/mid-drop; tick fires only at DROP completion after resume; speed change preserves phase, rescales rate; hidden-tab auto-pause, 100 ms catch-up cap, fixed-step accumulator, analytic balance angle (G9–G14, G30). | §2.2, §2.7 |
| M-A3 | **Partial-chain decision matrix** (§Physics, replacing/expanding the M5 prose): rows B1–B10 verbatim as the state table + acceptance cases. Includes the B10 island tie-break (escape-wheel island else Barrel 1) and B6 coupled-but-locked decay clause. | §2.5; Audit 1 M1–M7 |
| M-A4 | **Instance naming rule** (§Parts): per-type monotonic counter, never reused in session; ids = deep-link slugs; conflict captions name instance + teeth (G15–G18). | §2.3 |
| M-A5 | **Balance flick spec** (§Physics): rim-tangential flick ≥20° vs centre-grab move; inspector "Flick balance" button; healthy clamp 270–315°; uncoupled decay in sim time; flick ≠ edit, not undoable (G23–G27). | §2.6; Audit 1 M4 |
| M-A6 | **Layer rules completed** (§Layers): switching is view-only while running; **parts drop onto their home layer + auto-switch tab** (resolves the design's open builder choice); moving a placed part between layers unsupported Phases 1–2; running-under-dial dot (G19–G22). | §2.4 |
| M-A7 | **Session-state + determinism paragraph** (§What's left to the builder → promote to design): in-memory store contents (G28), no localStorage v1, refresh-loss honesty (landing fine print + Help line), undo scope/cap/no-time-rewind (G29), reproducibility probe (G30–G31). | §2.7 |
| M-A8 | **Edge/perf caps** (§Constraints/§Art): 64-part soft cap with refusal caption; instanced geometry per variant; on-edit-only graph solves; overlay rings exempt from pixelation; zoom clamps; coincident-shaft spring-back; plate-edge overhang rule (G32–G37). | §2.8 |
| M-A9 | **New section "Website, screens & hosting"**: S1–S13 inventory (§3), flows F1–F11 constraints (§4 — esp. inspector Learn links open new tab, deep link never clears a build), and §5 routing/caching/preview/domain contracts. This is the largest addition and the human's explicit new requirement. | §§3–5 |
| M-A10 | **New section "Horology learning pages"**: IA, template, 13-slug registry, single-source authoring + build split + validation gates, timeline (§6). Learn ships **with** Phases 1–2 (static, cheap), not after Phase 3. | §6 |
| M-A11 | **Acceptance additions** (§Acceptance shape): B-matrix rows as tests; pause-mid-drop tick test; flick/decay test; determinism probe (same build ⇒ same beat count); deep-link tests (`?part=` on empty/non-empty, `?train=example` undo); mobile-resize-preserves-build test; WebGL-failure fallback test. | §§2–5 |

### Should (specify in plan; cheap if decided now)

| # | Item |
|---|---|
| S-A1 | Redo (Ctrl+Shift+Z) alongside undo snapshots (M-A7 makes it nearly free). |
| S-A2 | Caption priority queue rules (§3.2) — pre-emption order for lock > broken-chain > milestone > mesh > Tier-1. |
| S-A3 | Help overlay auto-pause/restore semantics + `?` shortcut (§3 S7); "restart tour" entry. |
| S-A4 | `?speed=` param + `?train=example&part=` combined links; OG images per Learn page (§5.3, §6.6). |
| S-A5 | Before-unload prompt only for non-trivial builds (F7) — pick yes/no in plan, state it. |
| S-A6 | Prev/next Learn navigation; guard-pin anchor subsection (§6.6). |
| S-A7 | Determinism `?debug=1` beat-count readout for the G30 probe (test hook may ship hidden or be stripped — plan decides). |

### Defer (explicit, with trigger)

| # | Item | Trigger to revisit |
|---|---|---|
| D-A1 | URL-encoded shareable builds (`#build=…`, still no backend) | After Phase 2 acceptance; needs build-serialisation schema frozen first. |
| D-A2 | localStorage autosave / accounts / any backend | Phase 3+ human decision; contradicts settled v1 scope today. |
| D-A3 | Moving placed parts between layers; free-height | Phase 3 layer-system growth (same trigger as overcoil geometry). |
| D-A4 | Long-form Learn essays, glossary, quizzes, branded-watch history pages | Post-v1 content phase; AP/Omega pages belong with Phase 3 guided rebuilds (and need brand-care review). |
| D-A5 | Ghost-layout toggle (example positions faintly shown while building) | Post-Phase-2 polish (Audit 2 §3 deferral stands). |
| D-A6 | Stable staging domain (`staging.<domain>` on a preview branch) | Only if Preview-per-PR proves insufficient; remember the noindex exception for branch domains (§5.5). |

### Closing note

Nothing in §§2–6 relitigates a settled decision. The design's physics
(M1–M7) survives intact; this audit only insists that a *running*
machine being edited, a *website* being navigated, and a *textbook*
being shared each get the same exactness the design already achieved
for a still plate. With §7 Must items dropped in, the doc is ready for
writing-plans as directed by the human.






