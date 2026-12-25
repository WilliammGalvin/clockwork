# Timepiece Simulator — Audit 1: Horology Accuracy & Realism

Date: 2026-12-25
Auditor scope: v1 sandbox only — mainspring barrel, compound going train
(centre/third/fourth wheel-and-pinion), escape wheel, pallet fork (Swiss
lever), balance + hairspring, bridges, dial + hands on named Y layers;
gears mesh when teeth meet; Play slow-motion → real-time; target
21,600 vph. Guided branded rebuilds, chronograph and other complications
are explicitly out of scope for this audit (see §7).

Design doc audited:
`docs/superpowers/specs/2026-12-25-timepiece-simulator-design.md`
Demo videos inspected: `demos/ap_demo.mp4` (30.1 s, AP Royal Oak rebuild),
`demos/demo_omega.mp4` (21.4 s, Omega Speedmaster scatter/rebuild).
Contact sheets were extracted with ffmpeg to `/tmp/opencode/audit/`.
The videos confirm the design doc's art summary: dark starfield,
chunky-pixel yellow headings + white sub-captions ("BRIDGE — HOLDS THE
GEARS IN PLACE", "CHRONOGRAPH — THE STOPWATCH INSIDE", "START — THE
WHEELS MESH", "12X FASTER"), smooth shaded metal forced pixelated.
They also show content that is Phase 3, not v1: a full chronograph
(Speedmaster), case/bezel/crystal/sledgehammer gags (AP), and hands being
fitted as a finishing step, not driven.

Every factual claim below carries a URL. Where a number is *derived*
(e.g. the proposed v1 tooth set in §2.1) the arithmetic is shown and the
inputs are cited; derived values are labelled as such.

---

## 1. Summary verdict

**The core idea is horologically sound and the doc's instincts are
mostly right**: compound wheel-and-pinion parts, meshing only at true
centre distance, a train gated by the escapement, parametric geometry
shared between physics and rendering, and a mainspring that never runs
down in the sandbox. These are the correct learning mechanics.

**Three load-bearing problems must be fixed before Phase 2 physics is
built:**

1. **Causality is backwards in one important place.** The design
   propagates speed *forwards* from the barrel (§"Power flow"). In a
   running watch the speed is set *backwards* from the escapement: the
   balance/hairspring fixes the beat rate, the escape wheel is allowed
   exactly half a tooth per beat, and every upstream shaft speed falls
   out of the tooth ratios — which is precisely why the centre wheel
   turns once per hour and the fourth once per minute (§2.1, §3-C4).
   If the builder instead fixes barrel speed, arbitrary user-chosen
   ratios will either fight the escapement or silently produce a train
   whose hands are wrong. The sandbox should propagate the escapement's
   stepping constraint upstream and *show* the implied shaft periods;
   a wrong-ratio train that runs but whose centre wheel takes 47 minutes
   per turn is one of the best aha-moments available (§5).

2. **The escapement engagement geometry in the doc is wrong**
   ("fork pivot at escape-wheel pitch radius + fork reach", §3-C2).
   The pallet arbor sits at ≈1.155 × escape-wheel pitch radius for the
   classic 15-tooth/2½-tooth-span layout, and the pallet-to-balance
   distance is a *separate* quantity set by fork length, roller-jewel
   radius and the ≈52° balance lift angle. Getting this conflation into
   the data model will make the escapement unbuildable at any size.

3. **"A train whose fork is not coupled to the balance … does not run
   (locked/still)" is true of the train but must not be applied to the
   balance itself.** The Swiss lever is a *detached* escapement: the
   balance is in contact with the fork for only a small arc near the
   centre of each swing and swings freely (and, in the sandbox, should
   be *seen* to swing freely, decaying if uncoupled) for the rest
   (§2.3, §3-C3). A balance that is still whenever it is uncoupled
   teaches the exact misconception the project exists to remove.

Secondary but important: the "same layer only" meshing rule contradicts
the compound-part design (§3-C1); pitch/module compatibility between
mating wheel and pinion is missing from the meshing rule (§3-C5); and
hands "decorative in Phases 1–2" throws away the cheapest honest
verification the user has — a minute hand on the centre arbor and a
seconds hand on the fourth arbor (§3-C6, §4-S1).

Everything else — tooth counts, beat maths, amplitude, draw/drop,
mainspring behaviour, finishing — is either correct in the doc or a
cheap-to-add caption/behaviour. The "never runs down" decision is
**consistent throughout the doc**; nothing contradicts it (§2.4).

---

## 2. Verified facts (with sources)

### 2.1 Going train: compound wheel-and-pinion, ratios, speeds, sizes

**Compound practice.** Each going-train arbor carries a large brass
wheel and a small steel pinion riveted together so they rotate as one;
the wheel is driven by the *previous* arbor's pinion, and its own pinion
drives the next wheel. Wheels are driven (they drive pinions), pinions
almost always are driven, wheel teeth are fine and many, pinion teeth
are called *leaves*, are fewer and more substantial, and the two
profiles are deliberately different shapes designed to mesh with low
friction — they are not the same tooth scaled down.
- Wheels/pinions riveted, spokes ("crossing out"), pinion leaves cut,
  hardened, tempered, polished:
  https://www.hodinkee.com/watch101/wheels
- Pinion leaves ≠ wheel teeth; profile, pitch, concentricity and axial
  (height) alignment all matter; engagement too deep = friction/wear,
  too shallow = unreliable transmission:
  https://barringtonwatchwinders.com/pages/pinion
- Same-arbor wheel+pinion rotate together; centre pinion driven by
  barrel, centre wheel must sit at the correct height to engage the
  next pinion:
  https://barringtonwatchwinders.com/pages/center-pinion
- English-language summary of the train as a *multiplicative* train,
  each wheel driving the next pinion, 4–6 wheel sets typical:
  https://horopedia.org/gear-train

**Ratio arithmetic.** Stage ratio = driving-wheel teeth ÷ driven-pinion
leaves; total ratio is the product of stage ratios ("it is necessary
only to multiply together the ratios of the mating wheels and
pinions" — Daniels' worked example 80/10 × 75/10 × 80/8 = 600 from
centre to escape pinion):
https://www.firgelliauto.com/blogs/mechanisms/watch-train
(ratios multiply; centre 1 rev/h, fourth 1 rev/min),
https://rexresearch1.com/Horology/Watchmaking%20(George%20Daniels.pdf)
(Daniels example). A second worked example: "centre wheel of 80 teeth
driving third pinion of 10 leaves … 8 times as fast":
https://www.vintagewatchstraps.com/watchmovement2.php

**Shaft speeds are fixed by the hands, not chosen freely.** The centre
wheel "revolves once per hour and carries the minute hand"; the ratio
centre→fourth is 60:1 so the fourth "will carry the seconds hand"
(Daniels): https://rexresearch1.com/Horology/Watchmaking%20(George%20Daniels.pdf)
Corroborated by Barrington's train table (centre often 1 rev/h, fourth
often 1 rev/min) and by the multiplicative-train description:
https://barringtonwatchwinders.com/pages/wheel-train
https://horopedia.org/gear-train

**Why the overall ratio is ~10³–10⁴:1, not ~100:1.** The escape end is
fixed by the balance (§2.3): one tooth passes per full oscillation
(two beats). At 21,600 vph with a 15-tooth escape wheel the escape
wheel must turn 21,600 ÷ (2 × 15) = **720 rev/h = 12 rpm = one turn
per 5 s** (derived; input rates/tooth counts:
http://horology-student.org/movements/modern-eta-and-clones/unitas-eta-6497-6498
— "escape wheel only advances by half a tooth per beat, or 3 teeth per
second … it turns every 5 seconds"). Against the centre wheel's 1 rev/h
that is a **720:1** centre→escape multiplication (derived), and against
the barrel (≈1 turn per 7–8 h, §2.4) roughly **5,000:1** barrel→escape
(derived). Any "~100:1" figure belongs to clock trains or to a single
centre→fourth segment thinking; for a wristwatch going train it is
wrong by an order of magnitude. The multiplication is necessary
because no single wheel/pinion pair can span it: a wheel drives a
pinion of 6–16 leaves, so each stage gives ≈6–16×, and three to four
stages must be multiplied — exactly the "multiplicative train"
structure above. Torque divides by the same factor, which is why the
escapement receives only microwatt-scale power
(https://biechi.github.io/blog/h0r012 — "feeble because by the time
torque reaches the escapement it has been divided down to a few
micronewton-metres").

**A concrete, validated 21,600 vph tooth set for v1 (recommended).**
ETA 6497 training data: escape wheel 15 teeth, escape pinion 10 leaves;
fourth wheel 120 teeth, fourth pinion 8 leaves; third wheel 60 teeth,
third pinion 10 leaves; centre wheel 80 teeth; movement beats
21,600/h:
http://horology-student.org/movements/modern-eta-and-clones/unitas-eta-6497-6498
The ETA/Peseux 7001 (also 21,600 vph, 15-tooth escape) independently
gives escape pinion 10, fourth 120/14, third 112/16, centre 120, and
works the same periods (escape 5 s, fourth 60 s, third 8 min, centre
60 min):
https://horology-student.org/movements/modern-eta-and-clones/eta-peseux-7001
Combining the 6497 train with a typical barrel pair (great wheel
84 teeth on a 12-leaf centre pinion; barrels of 75–101 teeth and centre
pinions of 10–17 leaves are all documented:
https://www.vintagewatchstraps.com/mainsprings.php
https://github.com/peterhudson/timegrapher/blob/main/docs/research/2824-train-wheel-counts.md
— the latter is an 28,800 vph ETA 2824-2 count set: barrel 101,
intermediate 77/17, third 90/13, fourth 108/9, escape 20/9, showing the
same count *ranges* even though the beat differs):

| Stage | Wheel teeth → pinion leaves | Stage ratio | Shaft | Period (derived) |
|---|---|---|---|---|
| Barrel → centre | 84 → 12 | 7.0× | Barrel | 7 h |
| Centre → third | 80 → 10 | 8.0× | Centre | 1 h (minute hand) |
| Third → fourth | 60 → 8 | 7.5× | Third | 7.5 min |
| Fourth → escape | 120 → 10 | 12.0× | Fourth | 60 s (seconds hand) |
| (escape wheel itself) | 15 club teeth | — | Escape | 5 s (720 rev/h) |

Centre→fourth = 8.0 × 7.5 = 60 ✓. Centre→escape = 60 × 12 = 720 ✓.
Barrel→escape = 5,040 ✓. This set is *derived* from the cited 6497
counts plus a documented-range barrel pair; label it in-app as an
"illustrative correct train", not as a specific calibre. Note the
escape pinion of 10 leaves is unusually fine (6–8 is more common;
ETA 2824-2 uses 20-tooth escape wheels because it beats 28,800 vph:
https://17jewels.info/movements/e/eta/eta-2824-2
— "steel escape wheel has got 20 teeth, since this movement is a fast
beating one with 28800 A/h"). If the builder prefers a 6-leaf escape
pinion at 21,600 vph, the fourth wheel must carry 72 teeth
(72/6 = 12; derived from
https://barringtonwatchwinders.com/en-us/pages/escape-pinion
which tabulates exactly: 3 Hz, 21,600 vph, 15 teeth, 72-tooth fourth,
6-leaf escape pinion, 12 rpm).

**Heights/sizes in the stack.** Wheel and pinion on one arbor sit at
*different heights* so each can overlap its mate in Y while clearing
the other pair ("the centre wheel must sit at the correct height so
that it engages with the following pinion without rubbing":
https://barringtonwatchwinders.com/pages/center-pinion).
Mesh centre distance = sum of the *pitch* radii of the mating pair,
and both members of a pair share one module (pitch) — teeth counts
alone do not define a mesh; a wheel and pinion of mismatched pitch
cannot mesh at any centre distance:
https://www.firgelliauto.com/blogs/mechanisms/watch-train
https://archive.org/details/practicalcoursei00kellrich
(classroom formula: centre distance from teeth+leaves over diametral
pitch). Pinions are physically tiny next to their wheels (typically
⅛–⅒ the diameter at the same module; derived from the ratios above),
which is why real trains are laid out with wheels passing *over*
neighbouring arbors — clearance in plan is a designed feature, not
accidental overlap (checks of this kind: "no wheel passes over any
arbor but the one whose pinion it drives"
https://github.com/eliasaronson/lobole/blob/main/generators/watch/README.md).
Rotation direction alternates at every external mesh; the barrel's
great wheel is on the outside of the barrel drum and drives the centre
pinion directly (§2.4).

### 2.2 Swiss lever escapement as built

**Parts and canonical numbers.** The escape wheel is steel with
usually **15 club teeth** (ratchet profile is the alternative);
entry and exit pallet jewels (synthetic ruby) are set in the pallet
fork (lever); the fork's long arm ends in horns/notch and a guard pin;
the balance carries a roller with a single ruby impulse pin; travel is
limited by two banking pins:
https://en.wikipedia.org/wiki/Lever_escapement
https://bhi.co.uk/wp-content/uploads/2025/04/DLC-Tech-L8-V3-revision-4.pdf
(BHI: "usually fifteen teeth … club shape"; pallet frame, entry/exit
pallets, horns, guard pin/dart all named).
https://www.calibreproject.com/blogs/news/how-a-swiss-lever-escapement-works
("usually has fifteen teeth with a distinctive hooked shape"; banking
pins; impulse jewel "the only point where the balance ever touches
the rest of the movement" — slight overstatement, the guard pin/safety
roller also interact, §below).

**The cycle — lock, unlock, impulse, drop — and draw/recoil.**
At rest a tooth is locked on a pallet's locking face (train stopped,
mainspring pushing). The returning balance's impulse jewel enters the
fork notch and moves the lever; because the locking face is angled
(**draw**, ≈12° in the cited layout), unlocking first turns the escape
wheel slightly *backwards* (recoil) against the balance's momentum.
The freed tooth then slides across the pallet's impulse face — in the
Swiss design impulse is shared: tooth edge on pallet face, then pallet
edge on the tooth's club face ("impulse A/B") — pushing the fork and
the jewel, i.e. pushing the balance. The tooth leaves the pallet
(**drop**): the wheel jumps freely a short distance until a tooth
lands on the opposite pallet's locking face; that landing is the
audible tick. The lever is held to its banking pin by draw until the
next unlocking. Per full cycle the wheel advances exactly **half a
tooth pitch = 12°** for a 15-tooth wheel (360/15/2):
https://en.wikipedia.org/wiki/Lever_escapement
https://horology.deep-research.jp/en/docs/technology/swissleverescapement
https://escapement.watch/journal/what-is-an-escapement
("Two ticks move the escape wheel on by one tooth"; "the watch spends
almost all its time in [lock]").
https://atlas.watchmuseum.org/academy/escapements-explained
(same four-step account; excess drop "wastes energy").
https://www.rdrop.com/~jsexton/watches/csw/les22/index.html
(classic bench description incl. recoil on unlocking, drop, re-lock).

**Geometry that a sandbox must respect.** For the classic layout the
two pallet stones span **2½ teeth = 60°** of the escape wheel, so one
stone always receives a tooth as the other releases; the pallet arbor
lies where the tangents at the two locking points meet, at centre
distance **R_escape / cos 30° ≈ 1.155 R** from the escape centre
(for R = 2.20 mm → 2.540 mm), and the pallet-to-balance centre distance
is a *separate* sum (fork length + roller-jewel radius) derived from
the balance lift angle λ ≈ 52° and fork travel ≈10.5° total
(≈1.5° lock + ≈8.5–9° impulse incl. run-to-banking):
https://podalanga.github.io/docs/watch-report.pdf
(§9: span, centre-distance formula, and full parameter table for a
15-tooth layout; worked numbers quoted above)
https://vectree.io/c/escapement-geometry-analysis
("pallets span 2.5 teeth … arbor ≈1.155R"; "fork swings only about 10°
in total … ratio 4–5:1 turns fork motion into a balance lift angle of
about 38–56°"; pallet lift ≈8–10°, escape motion 12°/beat).
Note the line of centres escape→pallet→balance is roughly straight in
the classic drawing, but the pallets themselves are two arms reaching
*around* the escape wheel from the pallet arbor — the fork does not
"point at" the escape wheel like a gear mesh; its two stones engage
at ±30° around the wheel. Tolerance is tight: outside a small window
the stones either miss the teeth or jam them (which is why real
escapements are set up with lock/drop/run adjustments, not merely
placed):
https://horologyatlas.com/escapements/lever-escapement
https://podalanga.github.io/docs/watch-report.pdf

**Safety action: guard pin, safety roller, horns, banking.** Under the
fork's slot end sits the guard pin (dart), running with tiny clearance
against the safety roller on the balance staff. A double roller has
the impulse jewel on the large roller at fork-slot height and a
smaller safety roller below, with a crescent/passing hollow aligned
with the jewel. While the balance is in its supplementary (free) arc
the solid rim of the safety roller blocks the guard pin from letting
the fork cross to the wrong banking (**overbanking** — fork jumps to
the opposite side with no jewel in the slot; the watch stops/trips).
During unlocking/impulse, the crescent lets the guard pin pass and the
*inside of the fork horns* then guards the jewel. Plainly: the fork
must never be free to swing banking-to-banking except while the jewel
is in the slot:
https://horopedia.org/distribution-organ/
https://horopedia.org/the-roller
https://en.wikipedia.org/wiki/Pallet_fork
("in normal operation it doesn't have a function … if a jar …
prematurely unlocks the lever" — i.e. it only earns its keep in abuse)
https://barringtonwatchwinders.com/pages/double-roller
https://home.datacomm.ch/rbu/L1.html
(bench text: banking pins limit *supplementary* travel after locking;
dart prevents the impulse pin striking the outside of the horn).

**Fork travel vs balance lift angle.** The fork moves only ≈10° total
between bankings, while the balance rotates through the **lift angle**
(≈52° for most Swiss calibres; ≈38° for Omega co-axial — out of scope
here) during the part of the swing when the jewel is in the slot.
The lift angle is a fixed property of the calibre's geometry, and it
is what a timegrapher needs to convert impulse duration into
amplitude; balance amplitude is measured from rest to one extreme, so
at 270° the balance sweeps ≈540° end-to-end (derived, §2.3):
https://escapement.watch/journal/lift-angle-guide
https://www.witschi.com/wp-content/uploads/firmwares/8Z1UtLGf/20251118_witschi_testing-methods-for-mechanical-watches_en.pdf
("in most modern movements, the lift angle is approximately 51°";
amplitude formula A = λ / 2 sin(πft)).
https://watchrepairtutorials.com/watch-lift-angle-chart
(distinguishes lift angle from fork-travel angle, a common confusion).

**What gets faked wrong (checklist for the builder).**
1. Escape wheel spinning continuously instead of stepping 12°/beat
   with dwell, drop and lock — explicitly rejected by the design
   doc's anti-goal, good.
2. Balance driven *by* the train (train pushes swing around all the
   time) instead of detached for most of the arc:
   https://atlas.watchmuseum.org/academy/escapements-explained
   https://escapement.watch/journal/what-is-an-escapement
   ("in contact only within half the lift angle of the middle …
   around 26 degrees either side … deliberately [undisturbed]").
3. Fork swinging through a large arc comparable to the balance's —
   real fork travel ≈10° total, balance lift ≈52°, balance amplitude
   ≈270–315° (three different angles, see above).
4. Anchor-style recoil every beat (that is the recoil escapement of
   clocks, a different machine): the Swiss lever's only backward
   motion is the small draw-recoil *during unlocking*:
   https://www.rdrop.com/~jsexton/watches/csw/les22/index.html
5. Pallets as a rocking anchor dipping into the wheel centre, or a
   single pallet: there are two separate jewel stones at ±30° around
   a 15-tooth wheel, spanning 2½ teeth (§above).
6. Impulse shown on the pallet only (English ratchet-tooth practice)
   or tooth only: Swiss club teeth share impulse tooth↔pallet:
   https://horology.deep-research.jp/en/docs/technology/swissleverescapement
7. Tick aligned with impulse start: the tick is the tooth *landing*
   after drop:
   https://escapement.watch/journal/what-is-an-escapement
8. Smooth-sweeping seconds hand at 21,600 vph: it steps in ⅙ s steps
   (6 beats/s):
   https://revolutionwatch.com/watch-words-frequency-beat-rate

**Honest slow-motion staging (what to show, in order, per beat).**
Dwell locked (draw holding fork to banking, balance in free arc) →
jewel enters horns, guard pin passes crescent → brief backward recoil
as draw is overcome (unlocking) → impulse slide (tooth on pallet,
then pallet on club face; fork driven to opposite banking, balance
accelerated through the lift angle) → drop (short free jump) → lock
(tick) on the other stone, fork runs to banking and draw pulls it
home. All of this fits inside ≈52° of balance travel near centre;
the remaining ≈220°+ each way is free swing. Sources as above; the
staging is a kinematic *summary* of those sources, implementable as
phase curves rather than contact physics (§4-M3).

### 2.3 Balance & hairspring

**Beat maths (doc is correct).** 21,600 vph = 3 Hz = 6 beats/s:
vph counts half-oscillations, Hz counts whole oscillations, so
vph = Hz × 7,200; 3 × 7,200 = 21,600; beats/s = vph ÷ 3,600 = 6:
https://quillandpad.com/2020/03/25/fast-vs-slow-hertz-vs-vph-your-watchs-frequency-explained
https://en.wikipedia.org/wiki/Vibrations_per_hour
https://prestige-watches.co.uk/the-heartbeat-of-a-watch-a-quick-intro
(full conversion table: 21,600 ↔ 3 Hz ↔ 6 ticks/s).

**Amplitude.** Healthy fully-wound amplitude is ≈270–315° per side
(most sources: 270–315°; Witschi: "today's popular wristwatches …
about 260°–310°"), falling as the mainspring runs down or oil ages;
approaching 360° the impulse pin risks knocking the fork (overbanking
errors). Amplitude is measured from equilibrium to one extreme:
https://rotatewatches.com/blogs/blog/how-to-use-timegrapher
https://www.witschi.com/wp-content/uploads/firmwares/8Z1UtLGf/20251118_witschi_testing-methods-for-mechanical-watches_en.pdf
For the sandbox (never-run-down barrel, §2.4) a constant ≈285–300°
is the honest choice (derived recommendation, §4-M4).

**The balance regulates; the train does not drive its rate.** The
period is set by the oscillator itself — balance inertia against
hairspring stiffness (ideal restoring torque ∝ angular displacement
⇒ isochronous period independent of amplitude); the escapement only
replaces dissipated energy as brief impulses and *counts* the
oscillations by releasing the train half a tooth at a time. Torque
changes amplitude first, rate only second-order:
https://en.wikipedia.org/wiki/Balance_spring
https://horology.deep-research.jp/en/docs/technology/balancespring
https://biechi.github.io/blog/h0r012
("The gear train does not correct a fast balance … tooth ratios count
the escapement's releases").

**Breathing and terminal curves.** As the balance turns, coils wind
tighter one way and open the other — "breathing". A flat spiral's
outer end is pinned at one fixed point, so a plain flat spring
breathes off-centre and exerts side thrust on the staff pivots,
hurting isochronism. Shaping the terminal (outer) curve — classically
Breguet's 1795 overcoil, which raises the last coil into a parallel
plane above the spring and bends it toward centre so expansion is
concentric — minimises that side force; Phillips' theoretical curves
are the generalisation. Flat vs overcoil is a real accuracy feature,
not decoration:
https://horology.deep-research.jp/en/docs/technology/terminalcurve
https://www.breguet.com/en/breguet-house/1775-1801/invention-breguet-balance-spring
https://watchesbysjx.com/2025/06/overcoil-hairspring-explained.html
https://mybulova.com/sites/default/files/file/Joseph%20Bulova%20School%20of%20Watch%20Making%20-%20Unit%208.pdf
(Bulova school text: overcoil misconceived ⇒ rate gains/loses between
high and low arcs — isochronal error made visible).
For v1 the design's flat spiral is a legitimate simplification
provided the caption says so and the breathing animation at least
tightens/opens with swing (§4-S4); the raised overcoil geometry is a
defer (§4-D3) — it needs a *third* height for the outer coil, which
is exactly the kind of thing the named-layer system should grow into
later, not fake now.

**Detached behaviour.** Contact fraction: with lift angle 52° and
amplitude ≈280°, the jewel is in the fork for only
(2/π)·arcsin(26/280) of each swing (derived from
https://escapement.watch/journal/what-is-an-escapement
which works this example) — i.e. roughly a tenth of the time.
Uncoupled from the fork, a given a flick, the balance must keep
swinging and slowly decay; coupled but with the train locked, it must
still swing (free arc) while delivering nothing. This is the single
most instructive behaviour in the whole simulator (§3-C3, §5).

### 2.4 Mainspring & barrel

**Mechanism.** Winding turns the arbor (ratchet wheel + click prevent
the spring unwinding the arbor); the arbor is then stationary and the
spring's pull rotates the *barrel*, whose external great-wheel teeth
drive the centre pinion:
https://en.wikipedia.org/wiki/Mainspring
**Torque is not constant** — it is highest fully wound, falls through
the mid-band roughly linearly, and falls steeply at both ends; that
is why amplitude (not rate, first-order) sags as a watch runs down,
and why a partially-wound watch misreads on a timegrapher:
https://escapement.watch/journal/how-a-mainspring-works
https://rotatewatches.com/blogs/blog/how-to-use-timegrapher
(worked example: torque ≈11.3 → 9.1 mN·m over a day in a textbook
model; full wind ≈5¼ developing turns, barrel 1 turn per 8 h,
≈42 h reserve):
https://whatmakesittick.github.io/mechanical-watch
**Turns.** Britten/Daniels practice: a going barrel should develop
≈6½ turns (5¼–6½ usable, plus ineffective end coils):
https://www.vintagewatchstraps.com/mainsprings.php
Cross-check: 84-tooth barrel / 12-leaf centre pinion at 1 rev/h centre
⇒ 1 barrel turn per 7 h (derived, §2.1); 5–6½ turns ⇒ 35–45 h reserve
(derived) — consistent with the known 40-hour-class reserve for a
≈5-turn spring (https://en.wikipedia.org/wiki/Mainspring
— "the barrel usually rotates once every 8 hours, so the common
40-hour spring requires 5 turns"). **Sandbox implication:** because
the design deliberately never runs the spring down (§2.4 closing
note below), torque — and therefore balance amplitude — may honestly
be held constant; the doc must simply never caption a falling
amplitude or a power-reserve countdown in Phase 1–2 (§4-S5, §7).

**Consistency check — "never runs down".** The doc states the rule
three times and nowhere contradicts it: Non-goals ("the mainspring
never runs down in the sandbox"), Physics ("driven by the mainspring
barrel", with no state variable for wind), and Acceptance ("runs on
Play … at the balance rate", no runtime limit). The only power-reserve
mentions are explicitly deferred: "The demos show '50 hours power
reserve'; that belongs to a later phase". Verdict: **no contradiction;
keep it, and add one caption guard** — the barrel caption may say
"slowest turn in the train: one turn in ≈7 hours", never "XX hours
left" (§5).

---

## 3. Corrections to the design doc

Each item quotes the doc (with its line numbers from the audited
draft), states the problem, and gives a corrected version the builder
can implement verbatim. Cross-references to §2 give the sources.

### C1 — "Same layer only" meshing contradicts compound sub-heights (doc lines 120–125, 135–137)

> Doc: "Meshing/physical interaction only occurs between parts on the
> same layer. Bridges don't gear with anything; they stack above."
> Doc: "each going-train part is a big wheel driven by the previous
> part's small pinion, both on one shaft at slightly different heights
> within the Gear train layer."

**Problem.** Two different claims collide. (a) A compound part's wheel
and pinion are at *different* heights by design — that is how real
trains work: "the centre wheel must sit at the correct height so that
it engages with the following pinion without rubbing against nearby
components"
(https://barringtonwatchwinders.com/pages/center-pinion),
and two mesh pairs sharing one arbor must overlap in Y with their
respective mates while clearing each other. A flat "same layer" test
on the *part* therefore both forbids correct meshes (wheel of part A
must reach the pinion of part B, which sits at a sub-height) and
permits wrong ones (anything co-planar). (b) The escapement already
breaks the rule in the doc's own next paragraph (fork/balance on Gear
train engaging the escape wheel "notwithstanding the same-layer
rule"), so the rule as stated is not even the doc's real rule.

**Corrected version.** Replace the layer test with a *sub-plane*
test, keeping named Y layers as the user-facing system:

> "Each train part carries two named sub-planes inside `Gear train`:
> `wheel plane` and `pinion plane`, offset in Y by a fixed step.
> A mesh is possible only between a wheel-plane element and a
> pinion-plane element whose Y intervals overlap. Bridges, dial and
> hands never mesh. The escapement is a special engagement (C2), not
> a gear mesh, and ignores sub-planes but requires its own heights:
> pallet stones co-planar with the escape-wheel teeth, impulse jewel
> co-planar with the fork slot, guard pin co-planar with the safety
> roller (see C2)."

This preserves the doc's UX (four named layers, no free height
slider — Non-goals, line 50–51) while making the physics stateable.
Sources: compound heights
https://barringtonwatchwinders.com/pages/center-pinion ;
axial alignment as a meshing requirement
https://barringtonwatchwinders.com/pages/pinion ;
fork/jewel/guard-pin arriving at different heights (double roller:
large roller at slot height, smaller safety roller below)
https://horopedia.org/the-roller
https://barringtonwatchwinders.com/pages/double-roller .

### C2 — Escapement engagement geometry is wrong (doc lines 166–172)

> Doc: "fork pivot at escape-wheel pitch radius + fork reach,
> auto-oriented toward the escape wheel within tolerance; balance
> staff at fixed fork-reach distance from the fork pivot, also
> auto-oriented. Outside tolerance: no engagement."

**Problem.** This conflates two independent distances and misdescribes
the fork's shape. (1) Escape-wheel→pallet-arbor distance is **not**
"pitch radius + fork reach": for the classic 15-tooth wheel the
pallet stones span 2½ teeth (60°) and the pallet arbor sits at
R/cos30° ≈ **1.155 R** from the escape centre, where the tangents at
the two locking points meet — for R = 2.20 mm that is 2.540 mm
(derived from the cited layout:
https://podalanga.github.io/docs/watch-report.pdf ;
https://vectree.io/c/escapement-geometry-analysis).
"Pitch radius + fork reach" would put the arbor roughly twice too
far away once a realistic fork length (several mm) is added.
(2) The fork does not "orient toward the escape wheel" as a citizen
gear would: its two pallet arms reach *around* the escape wheel to
engage at ±30° from the line of centres, while its tail (horns, notch,
guard pin) points the *opposite* way, toward the balance
(https://en.wikipedia.org/wiki/Pallet_fork ;
https://bhi.co.uk/wp-content/uploads/2025/04/DLC-Tech-L8-V3-revision-4.pdf).
(3) Pallet→balance distance is a third, separate quantity: fork
length + roller-jewel radius, fixed by requiring the balance lift
angle ≈52° with fork travel ≈10.5° total
(https://podalanga.github.io/docs/watch-report.pdf ;
lift-angle definition
https://escapement.watch/journal/lift-angle-guide).

**Corrected version.**

> "Escapement engagement is geometric, with three locked distances
> derived from the escape wheel's pitch radius R (15 club teeth):
> (i) escape centre → pallet arbor = R / cos 30° ≈ 1.155R, with the
> two pallet stones spanning 60° (2½ teeth) of the wheel;
> (ii) pallet arbor → balance staff = fork length + roller-jewel
> radius, fixed at build time for a 52° balance lift angle and
> ≈10.5° fork travel between bankings;
> (iii) the fork's pallet arms and tail are one rigid layout (stones
> at ±30° about the escape centre line; horns/guard pin toward the
> balance) — it auto-orients as a unit on the
> escape→pallet→balance line of centres. Heights: stones co-planar
> with escape teeth; impulse jewel in the fork slot; guard pin
> facing the safety roller of the double roller. Outside a small
> tolerance on (i) and (ii): no engagement. Banking pins are part of
> the fork assembly and travel with it."

Tolerance note for the builder: real escapements are *adjusted*
(lock, drop, run-to-banking) rather than merely placed
(https://horologyatlas.com/escapements/lever-escapement);
the sandbox equivalent is a binary engaged/not-engaged window plus
the caption "set up like a watchmaker: lock, drop, run matter" (§5).

### C3 — Uncoupled balance must not be "still" (doc lines 173–179)

> Doc: "when engaged with the escape wheel, the balance oscillates at
> the target beat rate and the fork alternately locks/releases the
> escape wheel… A train whose escape wheel is not engaged with the
> fork, or whose fork is not coupled to the balance, does not run
> (locked/still)."

**Problem.** The second sentence is correct for the *train* and
wrong-by-implication for the *balance*. The Swiss lever is a
*detached* escapement: the balance touches the fork only while the
impulse jewel is in the slot — ±26° either side of centre for a 52°
lift angle, roughly a tenth of each swing at healthy amplitude —
and swings freely otherwise
(https://escapement.watch/journal/what-is-an-escapement ;
https://atlas.watchmuseum.org/academy/escapements-explained).
Its rate is set by its own hairspring/balance inertia, not imposed
by engagement
(https://en.wikipedia.org/wiki/Balance_spring ;
https://biechi.github.io/blog/h0r012).
A balance frozen whenever uncoupled teaches the "train drives the
pendulum" misconception — the exact one §2.3 warns against.

**Corrected version.**

> "The train runs only when barrel→…→escape wheel→pallet fork→balance
> is a complete engaged chain. The balance, however, is a free
> oscillator: on Play (or via a 'flick' affordance) it swings at
> 21,600 vph whether coupled or not, decaying slowly when uncoupled
> and holding healthy amplitude (≈285–300°) when coupled and
> receiving impulse. Coupled-but-train-locked: balance swings freely
> through its arc and the fork stays banked. Uncoupled: train locked
> at the pallets if the fork engages the escape wheel, or free-
> spinning/stalling if it does not (see §4-M5) — but the balance
> still beats."

### C4 — Propagate speed backwards from the escapement, not forwards from the barrel (doc lines 159–165)

> Doc: "Power propagates from the barrel through the mesh graph
> (each mesh multiplies speed by its teeth ratio). If a wheel
> receives conflicting demands from two meshes … it locks and stalls
> the train it belongs to."

**Problem.** Kinematically over-determined and causally inverted.
In a running watch the *speed* boundary condition is at the escape
wheel: half a tooth (12° for 15 teeth) per beat at 6 beats/s sets
720 rev/h = 12 rpm at the escape arbor (derived, §2.1), and every
other shaft speed is that value divided by the intervening ratios —
which is *why* the centre wheel is 1 rev/h and the fourth 1 rev/min
when ratios are correct
(https://rexresearch1.com/Horology/Watchmaking%20(George%20Daniels.pdf) ;
formula escape rev/h = vph ÷ (2 × teeth):
https://biechi.github.io/blog/h0r012).
The barrel supplies *torque*, not speed: "the gear train does not
correct a fast balance … tooth ratios count the escapement's
releases" (same source). Forward propagation from a barrel speed
forces a choice the doc does not acknowledge: either barrel speed
is derived from the balance (then you are already propagating
backwards), or the escape wheel's required speed conflicts with the
balance's stepping and everything locks whenever a user picks
non-canonical teeth — including scientifically interesting cases
where the train *should* run with wrong hand speeds (§6). The
conflict-lock rule itself is fine pedagogy; its trigger is just
mislocated.

**Corrected version.**

> "Torque originates at the barrel. Speed is constrained at the
> escapement: when engaged, the escape wheel advances 12° per beat
> (21,600 vph ⇒ 720 rev/h), and shaft speeds are computed backwards
> through the mesh graph (each mesh divides by its teeth ratio).
> If the mesh graph contains a cycle whose ratios are incompatible
> with a single-speed solution, that component locks and stalls —
> never averaged. A train with no engaged escapement has no speed
> constraint: it is either locked at the pallets (fork engaged,
> balance uncoupled/absent) or stalls under friction (fork
> disengaged). The inspector shows each shaft's implied period
> (§6) so wrong-ratio trains are visible, not hidden."

### C5 — Meshing needs shared module/pitch, not centre distance alone (doc lines 152–158)

> Doc: "centre distance equals the sum of their pitch radii (big
> wheel radius + mating pinion radius, within a defined tolerance) …
> angular velocity ratio = teeth-count ratio … tooth phase aligned
> at the mesh point so teeth visibly interleave."

**Problem.** Correct as far as it goes, but incomplete in a way that
will produce physically impossible meshes: pitch radius is only
defined relative to a *module* (pitch), and a wheel can only mesh a
pinion cut to the same module. Teeth count alone does not fix a
pitch radius — centre distance from teeth+leaves requires the
diametral pitch/module as an input
(https://archive.org/details/practicalcoursei00kellrich ;
mesh geometry inputs incl. pitch
https://www.firgelliauto.com/blogs/mechanisms/watch-train).
Two tray spares with counts 80 and 10 at "matching" centre distance
but different modules would visually interleave and physically clash
in reality. Second, watch wheel/pinion profiles are cycloidal-class,
with pinion leaves shaped unlike wheel teeth, specifically so contact
is smooth at 6–12 leaves where a naive involute/trapezoid profile
interferes
(https://barringtonwatchwinders.com/pages/pinion ;
https://github.com/eliasaronson/lobole/blob/main/generators/watch/README.md
— cycloidal choice justified at small leaf counts).

**Corrected version.**

> "Each tray wheel/pinion carries (teeth or leaves, module, pitch
> radii). A mesh requires: (a) equal module, (b) centre distance =
> sum of pitch radii within tolerance, (c) Y-overlap of the mating
> sub-planes (C1). Ratio = teeth/leaves; direction reverses.
> Tooth phase is set so a tooth/leaves gap straddles the line of
> centres at first contact, with profile clearance (slightly
> undersized addendum) so rendered teeth interleave without visible
> overlap at Play speeds down to the slowest slow-motion.
> Mismatched-module pairs show the 'close but wrong pitch' hint
> while dragging, and never mesh."

### C6 — Hands should be driven in v1, on their correct arbors (doc lines 143–145)

> Doc: "hands are decorative in Phases 1–2 and driven in Phase 3."

**Problem.** This throws away the sandbox's only honest external
verification. In a normal train the minute hand sits on the centre
arbor (1 rev/h) and the seconds hand on the fourth arbor
(1 rev/min) — "the centre wheel … carries the minute hand", fourth
carries seconds (Daniels:
https://rexresearch1.com/Horology/Watchmaking%20(George%20Daniels.pdf);
modern centre-seconds layouts relocate the fourth wheel to the
centre, which is a Phase-3 layout question, not a reason to leave
hands unfixed:
https://github.com/peterhudson/timegrapher/blob/main/docs/research/2824-train-wheel-counts.md).
At 21,600 vph the seconds hand additionally steps in ⅙ s jumps
rather than sweeping
(https://revolutionwatch.com/watch-words-frequency-beat-rate) —
a free, visible proof that the beat rate is real.

**Corrected version.**

> "Dial & hands layer parts are *driven* when co-axial: a minute
> hand placed on the centre-wheel shaft shows that shaft's true
> angle; a seconds hand on the fourth-wheel shaft steps 6×/s at
> 1× speed. Placed elsewhere they are inert (caption: 'hands must
> sit on their arbor'). Hour hand / 12:1 motion work remains
> Phase 3."

Cost is small (read shaft angle × fixed offset) and it converts §6's
implied periods from numbers into something the eye can judge.

### C7 — "Recoil flavour" must be draw-recoil at unlocking only (doc lines 218–220)

> Doc: "Escapement motion curves (locking, impulse, recoil flavour)
> … vs. kinematically driving the train from the balance's
> oscillation."

**Problem.** "Recoil" as a general flavour risks importing the clock
recoil escapement (wheel visibly driven backwards every beat by
anchor geometry). The Swiss lever's only backward motion is the
small draw-recoil *during unlocking*, when the balance must turn the
wheel slightly backwards to lift the tooth off the angled locking
face (draw ≈12° in the cited layout), plus the draw pull that holds
the locked fork to its banking
(https://en.wikipedia.org/wiki/Lever_escapement ;
https://podalanga.github.io/docs/watch-report.pdf ;
https://www.rdrop.com/~jsexton/watches/csw/les22/index.html).

**Corrected version.**

> "Escapement motion is kinematic, phase-driven by balance angle:
> dwell (draw-held lock) → unlock with ≈1–2° escape-wheel recoil →
> impulse slide (tooth-on-pallet, then pallet-on-club-face) → drop
> (free jump, the tick) → lock + run to banking. No other backward
> motion. The full cycle is 12° of escape-wheel rotation per beat."

### C8 — Bridges are functional, not merely decorative (doc lines 141–142, 121)

> Doc: "Bridges/cocks and mainplate furniture (jewels, screws) as
> decorative layer pieces"; "Bridges (hover above the train, holding
> pivots)".

**Problem.** The parenthetical is right and the adjective undermines
it. Bridges/cocks *hold the pivots and jewel bearings*; the balance
cock additionally holds the top balance pivot, the shock setting and
the hairspring stud. A movement with no bridges still "runs" in the
sandbox only as a stated simplification —
honest if captioned, misleading if a user concludes bridges are
optional trim. Jewel bearings in bridges/mainplate are functional
(bearing surfaces with polished holes/sinks:
https://poincondegeneve.ch/en/craftsmanship), and the balance cock's
shock spring (Incabloc lyre spring holding the top pivot jewel) is
the visible reason the balance pivot survives knocks
(https://www.incabloc.ch/en/shock-absorbers ;
https://en.wikipedia.org/wiki/Incabloc_shock_protection_system).

**Corrected version.**

> "Bridges/cocks are structural furniture: they visually carry jewel
> bearings aligned over each pivot, and the balance cock carries the
> top balance jewel, shock spring and hairspring stud. Phase 1–2
> simplification (captioned): removing a bridge does not stop the
> train — in a real movement the pivots would have nothing to run
> in. No bridge ever gears."

### C9 — Minor: escape wheel teeth are club teeth, and 15 is a choice with consequences (doc line 138)

> Doc: "Escape wheel (distinct pointed teeth)".

**Problem.** "Pointed" invites a saw/ratchet rendering. The Swiss
escape wheel is steel with (usually) **15 club teeth** — hooked
teeth whose club faces share impulse with the pallet faces; the
ratchet-tooth profile is the English alternative in which impulse
is on the pallet only
(https://en.wikipedia.org/wiki/Lever_escapement ;
https://bhi.co.uk/wp-content/uploads/2025/04/DLC-Tech-L8-V3-revision-4.pdf ;
shared impulse A/B:
https://horology.deep-research.jp/en/docs/technology/swissleverescapement).
Tooth count is also not cosmetic: 15 teeth at 21,600 vph ⇒ 5 s/rev
(§2.1); a 20-tooth wheel belongs to 28,800 vph practice (ETA 2824-2:
https://17jewels.info/movements/e/eta/eta-2824-2).

**Corrected version.**

> "Escape wheel: steel, 15 club teeth leaning into rotation,
> crossed out (spoked) for lightness. Tray spares may offer 15-tooth
> only for the escapement role; other counts are labelled
> 'for experiments — changes the beat arithmetic' (§6)."

### C10 — Minor: duplication rule needs a one-barrel clarification (doc lines 129–130, 159–160)

> Doc: "The tray supplies duplicates and spares … for free
> experimentation"; "duplicates and arbitrary mesh networks are
> allowed."

**Problem.** Acceptable as stated, with one clarification the doc
owes the builder: a real movement has exactly one barrel, and the
sandbox's "conflict = lock" rule (C4) will — correctly — lock two
barrels meshed into one graph. That is a feature (§5 caption:
"two power sources, one train: they fight"), but the tray should
supply duplicates of wheels/pinions freely and a *second barrel*
only as a labelled experiment, or users will read a lock as a bug.
A single barrel also matches power flow: arbor stationary when
running, barrel rotating
(https://en.wikipedia.org/wiki/Mainspring).

**Corrected version.** Add to the tray paragraph: "Duplicates are
spares, not simultaneous parts — except as a labelled experiment:
two barrels in one mesh graph conflict-lock by the C4 rule, which
is the intended lesson."

### C11 — Checked and correct (no change)

For the record, these doc claims were verified and should be kept:
21,600 vph = 3 Hz = 6 beats/s (lines 74–75)
(https://quillandpad.com/2020/03/25/fast-vs-slow-hertz-vs-vph-your-watchs-frequency-explained);
compound wheel driven by previous pinion on one shaft (lines
135–137) (https://www.hodinkee.com/watch101/wheels);
centre distance = sum of pitch radii as a *necessary* condition
(lines 154–155, subject to C5)
(https://archive.org/details/practicalcoursei00kellrich);
flat-spiral hairspring with breathing animation as the v1 choice
(line 140, subject to §4-S4 caption)
(https://horology.deep-research.jp/en/docs/technology/terminalcurve);
mainspring never runs down (lines 47–49, §2.4 above);
parametric geometry shared by physics and rendering as an
anti-goal (lines 60–62) — in real trains profile, pitch and ratio
are likewise one design act
(https://barringtonwatchwinders.com/pages/pinion).

---

## 4. Recommended v1 features & behaviours

Effort key: **S** = small (days / one component), **M** = medium,
**L** = large. "Must" items are horology-correctness issues from §3;
a v1 without them teaches something false.

### Must

- **M1 — Backward speed propagation + conflict lock (C4). Effort M.**
  Implement the mesh graph as a constraint system seeded at the
  escape wheel (12°/beat when escapement engaged), not at the barrel.
  Barrel = torque source icon/caption only. Incompatible cycles
  lock with a visible stall caption, never averaged. This is the
  physics core; every other feature reads speeds from it.
- **M2 — Correct escapement layout constants (C2, C9). Effort S–M**
  (mostly constants + one parametric fork layout). 15 club teeth;
  pallet span 60° (2½ teeth); pallet arbor at 1.155R from escape
  centre; pallet→balance distance from 52° lift angle / ≈10.5° fork
  travel; double roller (impulse roller + safety roller with
  crescent); banking pins travelling with the fork assembly; guard
  pin + horns modelled at least as geometry that reads correctly in
  top view. Sources §2.2.
- **M3 — Kinematic escapement phase curves (C7). Effort M.**
  Per beat, driven by balance angle: dwell-locked (draw) → unlock
  with small escape-wheel recoil → impulse (fork driven
  banking-to-banking, balance accelerated through the lift arc) →
  drop (free jump) → lock + run-to-banking. Escape wheel advances
  exactly 12°/beat (half tooth). No contact physics needed; phase
  curves keyed to balance angle are honest because the real machine
  is likewise sequenced by the jewel's position in the slot
  (https://www.rdrop.com/~jsexton/watches/csw/les22/index.html).
  Tick sound, if added later, belongs at drop/lock, not at impulse
  start (§2.2).
- **M4 — Free-running balance with amplitude (C3). Effort S.**
  Balance angle = sinusoid at 3 Hz (6 beats/s) with amplitude
  ≈285–300° when coupled-and-driven, decaying slowly when uncoupled
  or un-driven, holdable/re-flickable by the user. Healthy range
  270–315° fully wound
  (https://rotatewatches.com/blogs/blog/how-to-use-timegrapher ;
  https://www.witschi.com/wp-content/uploads/firmwares/8Z1UtLGf/20251118_witschi_testing-methods-for-mechanical-watches_en.pdf).
  Expose the number in the part inspector ("amplitude ≈292° —
  healthy") — it is the horologist's first health check and costs
  one variable.
- **M5 — Honest non-running states. Effort S.**
  (a) Fork engaged with escape wheel, balance absent/uncoupled:
  train locked at pallets, caption "locked — the balance is missing;
  nothing is counting". (b) Fork disengaged from escape wheel:
  train has no gate — show it stalling to rest under friction
  (caption "no escapement: the train runs down in seconds, not
  hours" — at sandbox timescales a visible spin-down is correct
  behaviour for an ungated train powered by a barrel that would
  otherwise empty in ≈35–45 derived hours, §2.4). (c) Balance
  coupled, train incomplete: balance beats freely (C3).
- **M6 — Module + sub-plane mesh rules (C1, C5). Effort S–M.**
  Data model: (teeth/leaves, module, pitch radius, sub-plane) per
  element; mesh requires equal module + centre distance +
  Y-overlap. Drag hint distinguishes "wrong pitch" from "too
  far/near". Profile clearance so teeth interleave without overlap
  at slowest slow-motion.
- **M7 — Driven hands on correct arbors (C6). Effort S.**
  Minute hand ← centre shaft, seconds hand ← fourth shaft (stepping
  6×/s at 1×). Inert elsewhere, captioned.

### Should

- **S1 — Implied shaft-period inspector (§6). Effort S.**
  Selecting any train part shows teeth/leaves, module, mesh
  partners, and implied period (centre 1 h, third 7.5 min, fourth
  60 s, escape 5 s for the §2.1 canonical set; whatever the user's
  ratios imply otherwise). Highest learning payoff per line of code
  in the whole audit.
- **S2 — Escapement phase labels in slow-motion. Effort S.**
  At slow speeds, caption the current phase (LOCK / UNLOCK ·
  DRAW / IMPULSE / DROP) and, on first engagement, walk the
  four steps once. The phases are already computed by M3; labelling
  them is nearly free and is the demo videos' "TICK! This is where
  time is cut" moment, made accurate (§5).
- **S3 — Amplitude & beat readout on the balance. Effort S.**
  "21,600 vph · 3 Hz · 6 beats/s · amplitude ≈290° · lift angle
  52°" in the balance inspector. All constants from §2.3; lift-angle
  meaning:
  https://escapement.watch/journal/lift-angle-guide .
- **S4 — Breathing hairspring + honest caption. Effort S.**
  Flat spiral whose coils tighten/open with balance angle (already
  in doc line 140); caption: "flat spiral — breathes off-centre;
  a Breguet overcoil (Phase 3+) evens this out"
  (https://horology.deep-research.jp/en/docs/technology/terminalcurve ;
  https://www.breguet.com/en/breguet-house/1775-1801/invention-breguet-balance-spring).
  Do not fake an overcoil with a flat spring.
- **S5 — Barrel caption guard (no drain). Effort S.**
  Barrel inspector: "one turn ≈7 h · torque steady in the sandbox
  (real torque falls as it unwinds — amplitude would sag)"
  (https://escapement.watch/journal/how-a-mainspring-works ;
  https://en.wikipedia.org/wiki/Mainspring). Never show a reserve
  countdown in Phase 1–2.
- **S6 — Fork-travel honesty. Effort S.**
  Fork swings ≈10° between bankings while the balance swings
  ≈570° end-to-end at 285° amplitude (derived). If early art makes
  the fork swing theatrically, scale it down — watchmakers spot
  this instantly (§2.2, fakes list #3).

### Defer (explicitly post-v1)

- **D1 — Contact-level escapement physics** (solving pallet/tooth
  contact, restitution, oil). Kinematic phases (M3) are the honest
  v1; contact solving is a research project.
- **D2 — Winding interaction & power-reserve drain** (ratchet,
  click, torque curve, amplitude sag). Named later phase by the
  doc itself; v1 barrel is an inexhaustible torque source (§2.4).
- **D3 — Overcoil / terminal-curve geometry** (needs an extra Y
  level for the raised outer coil): caption mention only (S4).
  Theory: https://watchesbysjx.com/2025/06/overcoil-hairspring-explained.html .
- **D4 — Hour hand / motion work (12:1), cannon pinion friction
  fit, centre-seconds relocation of the fourth wheel.** Phase 3
  layout work (C6 note).
- **D5 — Individual pallet-stone adjustment** (lock/drop/run
  setting screws, draw setting). Binary engagement window (C2)
  suffices for v1; adjustment is a named-watch/Phase-3 craft topic.
- **D6 — Beat-error / position-error simulation** (timing-machine
  trace, out-of-beat). Requires asymmetric geometry the sandbox
  deliberately auto-orients away.
- **D7 — Sound.** A tick at drop/lock is physically correct (§2.2)
  but optional; if added, wrong-phase ticking is worse than none.

### Expected behaviours — acceptance checklist (extends doc lines 231–236)

1. Canonical chain ( §2.1 set, correct module/sub-planes, C2
   escapement geometry) runs on Play: teeth interleave, escape
   wheel steps 12°/beat, fork snaps ≈10° banking-to-banking,
   balance beats at 6/s with ≈290° amplitude (M3/M4), seconds hand
   steps ⅙ s, minute hand creeps 1 rev/h.
2. Remove the balance: train locks at the pallets; balance (if
   re-added and flicked) beats freely and decays (C3, M5a).
3. Remove/disengage the fork: train spins down and stalls (M5b);
   balance still beats if flicked.
4. Swap one wheel for a wrong-count spare: train still runs (M1
   backward propagation) but inspector periods and hand speeds are
   visibly wrong (§6) — this is a *pass*, not a failure.
5. Close a ratio-incompatible cycle: component locks, caption
   explains conflict (C4). Two barrels in one graph: same (C10).
6. Mismatched-module neighbours at correct centre distance: no
   mesh, "wrong pitch" hint (C5).
7. Play at 1×: 6 beats/s stepping is visible as stepping, not blur
   (pixelation pass must be checked for aliasing at this rate —
   builder's performance item, doc line 224).

---

## 5. Detail nods ranked + learning-moment captions

### 5.1 Finishing/accuracy nods, ranked by build cost vs payoff (v1)

All are visual/caption only; none may imply function the sandbox
does not model (e.g. shock spring does not make the balance
unkillable — there is no shock simulation in v1).

| # | Detail | What it is | Cost | Payoff / note |
|---|---|---|---|---|
| 1 | **Jewel bearings with polished sinks** (ruby discs + gold/chaton ring at each pivot, on bridges over arbors) | Synthetic-ruby hole jewels reduce pivot friction/wear; fine work has polished sinks around jewels and screws (https://poincondegeneve.ch/en/craftsmanship ; https://www.patek.com/en/company/savoir-faire/attention-to-details/movement-components) | **S** — instanced cylinders/discs, already in palette (ruby-red accents, doc line 197) | **High.** Instantly reads "real movement"; aligns bridges with pivots (C8) so the layout looks engineered. |
| 2 | **Côtes de Genève (Geneva stripes)** on bridges | Parallel arc-grained waves across bridge tops (https://poincondegeneve.ch/en/craftsmanship — bridges "finished with Côtes de Genève"; https://www.patek.com/en/company/savoir-faire/attention-to-details/movement-components) | **S** — procedural stripe texture/normal ripple in the shading pass; matches demo look (doc §Art direction) | **High.** The demos' bridges already show striping; a texture is cheaper than geometry and survives pixelation. |
| 3 | **Perlage (circular graining)** on mainplate | Overlapping circles from a rotating peg, often on hidden surfaces — visibility under parts is itself the finishing tell (https://www.patek.com/en/company/savoir-faire/attention-to-details/movement-components ; https://monochrome-watches.com/a-technical-perspective-all-you-want-to-know-about-finishing-in-haute-horlogerie) | **S** — procedural circle texture on mainplate only | **High.** Mainplate is the largest visible surface; perlage under the train sells depth in the pixel pass. |
| 4 | **Heat-blued screws** (bridge/balance-cock screws) | Screws blued by heating steel ≈290–300 °C forming blue oxide (https://loupelab.com/learn/movement-finishing-techniques ; table of finishes incl. blued screws: https://martinluxury.com/blogs/the-perpetual-times/movement-finishing-explained) | **S** — material colour/roughness variant on screw heads | **Medium–high.** Tiny parts, huge connoisseur signal; blue points already in palette (doc line 198) — use sparingly so accents stay accents. |
| 5 | **Polished bevels / anglage on bridges** | 45° chamfered, mirror-polished edges; inward corners are the hand-finishing tell, machines round them (https://www.patek.com/en/company/savoir-faire/attention-to-details/movement-components ; https://monochrome-watches.com/a-technical-perspective-all-you-want-to-know-about-finishing-in-haute-horlogerie) | **M** — bevel geometry or edge-highlight material on bridge outlines; crisp inward corners are the expensive part | **Medium.** Beautiful in close-up slow-motion, mostly lost at demo pixel scale — do exterior bevel highlight in v1, defer true inward-angle work. |
| 6 | **Shock spring (Incabloc lyre) on balance cock** | Lyre-shaped spring + movable jewel bushing: shock moves the bushing/jewels, staff shoulder takes the hit, spring recentres (https://www.incabloc.ch/en/shock-absorbers ; https://en.wikipedia.org/wiki/Incabloc_shock_protection_system) | **S–M** — one small lyre-shaped mesh + jewel stack at top balance pivot | **Medium.** Horology lovers look for it by name; caption must not promise simulated shocks (§4 note above). |
| 7 | **Black polish / mirror steel** (fork, screws, escape wheel) | Surfaces polished flat enough to flip black/white with angle (https://loupelab.com/learn/movement-finishing-techniques) | **S** — anisotropic/high-gloss material variant | **Medium.** Cheap material tweak; reads well on the small steel parts that move (fork snap catches light). |
| 8 | **Snailing / sunburst on barrel & ratchet**, hand-engraved balance cock lettering | Spiral/sunburst patterns on wheels/barrels; engraving on cocks (https://martinluxury.com/blogs/the-perpetual-times/movement-finishing-explained) | **M** — texture + (for engraving) text geometry | **Low for v1.** Barrel top is partly covered; engraving risks fake-branding. Defer with Phase 3 named watches. |
| 9 | **Screw-slot alignment, polished sinks under screws** | Finishing tells at loupe level (https://thehorologue.com/article/movement-finishing) | **S** but fiddly | **Low at pixel scale.** Align slots only if screws are large in slow-motion close-ups; otherwise skip — invisible detail is wasted detail. |

Ranking logic: 1–4 are texture/material/instancing on surfaces the
user already sees, in the demos' exact visual language — do all four
in v1. 5–7 are one material/geometry pass each — do if the art
pipeline has slack. 8–9 defer.

### 5.2 Learning-moment captions (each tied to a sandbox behaviour)

Caption format per doc lines 183–187 (yellow heading + white
sub-caption). Behaviour trigger is stated so the builder can wire
each line to an event, not just to part selection.

| Caption | Trigger / sandbox behaviour | Fact behind it |
|---|---|---|
| **MAINSPRING BARREL — the slowest turn here: once in ≈7 hours** | Selecting barrel; any Play. Barrel creeps while train steps. | 84/12 ⇒ 1 turn/7 h (derived §2.1); barrel ≈1 turn/7–8 h (https://en.wikipedia.org/wiki/Mainspring). No reserve countdown (S5). |
| **CENTRE WHEEL — one turn per hour: it carries the minute hand** | Minute hand co-axial and driven (M7); inspector period ≠ 1 h after a swap (§6). | Centre = 1 rev/h (https://rexresearch1.com/Horology/Watchmaking%20(George%20Daniels.pdf)). |
| **FOURTH WHEEL — one turn per minute: the seconds hand steps, it doesn't sweep** | Seconds hand co-axial at 1× (M7). | 21,600 vph ⇒ ⅙ s steps (https://revolutionwatch.com/watch-words-frequency-beat-rate). |
| **ESCAPE WHEEL — 15 teeth, half a tooth per beat: 5 seconds a turn** | Slow-motion impulse/drop phases (M3/S2). | 12°/beat, 720 rev/h (derived §2.1 from https://biechi.github.io/blog/h0r012). |
| **LOCK — a tooth rests on the pallet. The whole train is stopped, mainspring pushing** | Dwell phase in slow-motion (S2). | Lock/draw/banking (https://en.wikipedia.org/wiki/Lever_escapement). |
| **UNLOCK — the balance fights draw: watch the wheel step *backwards*** | Unlock recoil moment (C7/M3) — the most surprising 1–2° in the movement. | Draw forces slight backward unkocking motion worked by the balance (https://en.wikipedia.org/wiki/Lever_escapement ; https://www.rdrop.com/~jsexton/watches/csw/les22/index.html). |
| **IMPULSE — tooth pushes pallet, pallet pushes tooth: the balance gets its shove** | Impulse slide (M3). | Shared Swiss impulse A/B (https://horology.deep-research.jp/en/docs/technology/swissleverescapement). |
| **DROP — *tick* — the tooth lands on the other pallet** | Drop→lock landing (M3/S2). | Tick = landing after drop (https://escapement.watch/journal/what-is-an-escapement). |
| **PALLET FORK — swings barely 10°, and only when the jewel is home** | Fork placed/engaged; compare with balance swing (S6). | Fork ≈10.5° total vs lift 52° (https://podalanga.github.io/docs/watch-report.pdf). |
| **GUARD PIN — the safety pin you never see work… until the watch is knocked** | Balance in free arc, guard pin against safety roller (M2 geometry). | Safety action vs overbanking (https://horopedia.org/distribution-organ/). Caption only in v1 — no shock sim. |
| **BALANCE — free for most of its swing. The escapement only visits near the centre** | Uncoupled balance beating/decaying (C3/M4); jewel entering/leaving slot each beat. | Detached escapement, contact ≈±26° of centre (https://escapement.watch/journal/what-is-an-escapement). |
| **HAIRSPRING — breathing: coils open one way, close the other** | Any Play; coils animate with balance angle (S4). | Breathing and off-centre flat-spring behaviour (https://horology.deep-research.jp/en/docs/technology/terminalcurve). |
| **Locked: two demands, one wheel.** | Ratio-incompatible cycle or two barrels (C4/C10). | Conflict = lock rule (doc lines 163–165, retained). |
| **Bridge — holds pivots in jewels. (In v1 it won't stop the train if removed — a real one would.)** | Bridge selected/removed (C8). | Bridges carry jewel bearings (https://poincondegeneve.ch/en/craftsmanship). |

---

## 6. Implied shaft periods: the wrong-ratio aha-moment

**The feature (S1, §4).** Because speed is seeded at the escapement
(C4/M1), *every* shaft in a connected train has a computable implied
period from the user's actual tooth counts: period_shaft =
period_escape × (product of ratios escape→shaft). The inspector
shows this for the selected part, and M7's driven hands render it
visible. For the canonical §2.1 set the display reads: barrel
≈7 h, centre 1 h, third 7.5 min, fourth 60 s, escape 5 s — the
arithmetic checks: escape 15 teeth × 2 beats/tooth at 6 beats/s ⇒
5 s/rev (derived; half-tooth-per-beat:
http://horology-student.org/movements/modern-eta-and-clones/unitas-eta-6497-6498);
centre→fourth 60:1 ⇒ fourth 1 rev/min (Daniels:
https://rexresearch1.com/Horology/Watchmaking%20(George%20Daniels.pdf)).

**The aha.** Swap, say, the canonical fourth wheel (120 teeth) for a
96-tooth spare driving the same 10-leaf escape pinion: fourth→escape
ratio falls 12.0 → 9.6 (derived), so escape still steps at 720 rev/h
(it must — the balance dictates it) but the fourth wheel now implies
60 s × (12.0/9.6) = 75 s/rev (derived), the centre implies 75 min/rev
(derived), and a co-axial seconds hand visibly gains/loses against
real time while everything still meshes and runs. Caption on first
detection of any implied period ≠ canonical:

> **SECOND HAND IN THE WRONG PLACE? — The train runs, but your
> ratios are wrong: centre wheel takes 75 min/turn, not 60.
> The balance never lies; the wheels just count wrong.**

This is horologically exact: tooth ratios "count the escapement's
releases" and cannot correct a rate error
(https://biechi.github.io/blog/h0r012);
a miscut/miscounted wheel makes hands run at the wrong speed with
no calibration able to fix it — the same point made for real
trains (https://www.firgelliauto.com/en-ee/blogs/mechanisms/watch-train
— "If even one tooth count is wrong the watch will not run at the
correct rate"). Acceptance (§4 checklist item 4): a wrong-ratio
train that *runs with wrong hands* is a pass; silently forcing
hands to canonical speeds would be a fail.

Display spec (builder): inspector line `implied period: X (canonical
Y)` per shaft + optional ghost tick marks at canonical positions on
driven hands. No scoring/win-lose (doc Non-goals) — the numbers are
the feedback.

---

## 7. Explicit out-of-scope list (v1)

The following are **out of scope for the v1 sandbox**, however
interesting. Several appear in the demo videos; all belong to the
doc's Phase 3 or later, and captions must not imply they are
modelled.

1. **Chronograph** (clutch wheel, chrono wheel, column wheel,
   seconds/minutes counters, start/stop/reset) — prominent in
   `demos/demo_omega.mp4` ("CHRONOGRAPH — THE STOPWATCH INSIDE",
   "START — THE WHEELS MESH"); a complication train on top of the
   going train, not part of it. Later phase.
2. **Co-axial escapement** (Omega) — different geometry and lift
   angle (≈38°, §2.2); mutually exclusive with the Swiss lever
   modelled here.
3. **Tourbillon** — a rotating cage carrying the whole escapement;
   averaging gravity effects. The balance/hairspring gravity
   problem it addresses is real (§2.3) but the mechanism is far
   outside v1.
4. **Winding & power-reserve drain** — crown, ratchet wheel, click,
   torque curve, amplitude sag, "50 hours" captions from the demos.
   Doc Non-goals lines 47–49; v1 barrel never runs down (§2.4, S5).
5. **Automatic winding** (rotor, reversing wheels — visible in the
   AP demo) — power-source plumbing, Phase 3.
6. **Date/calendar, alarm, striking, GMT and other complications.**
7. **Hour hand, motion work (12:1), cannon pinion slip, centre-
   seconds relocation** — Phase 3 layout (C6, D4). Minute/seconds
   hands *on their arbors* are in v1 (M7) precisely because they
   verify the going train without motion work.
8. **Overcoil / Breguet terminal-curve geometry** — caption mention
   only (S4, D3); needs an extra Y level. Theory is real (§2.3) but
   out of v1 geometry.
9. **Free height system / tilt-of-pivots / endshake adjustment** —
   named layers only (doc Non-goals lines 50–51); sub-planes (C1)
   are internal constants, not a user slider.
10. **Multiple simultaneous barrels/sources as a normal build**
    (one-barrel clarification C10; a second barrel is a labelled
    conflict-lock experiment only).
11. **Beat error, positional rates, shock simulation, lubrication**
    — timing-machine and benchcraft topics; v1 has atomic digits
    (amplitude/period readouts, S1/S3) but no fault simulation (D6).
12. **Named/branded watches, guided rebuilds, win/lose scoring**
    — doc Phase 3 / Non-goals lines 38–46. The demos' AP/Omega
    rebuild narratives are the visual target, not v1 content.

**Closing note.** Within its stated scope the design is one
corrected physics core (M1–M3), one corrected escapement geometry
(C2), and one corrected balance behaviour (C3) away from teaching
the real craft: a torque source, a multiplicative counting train,
and a free oscillator that the escapement merely visits. Everything
else in this audit is captions, constants, and finishes that make
that truth visible in slow-motion.




