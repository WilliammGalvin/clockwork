# Timepiece Simulator — Copy Document

Date: 2026-12-25
Amendment (2026-12-27, plain-language pass): all em dashes removed from
app copy and marketing filler cut ("piece by piece", "quietly",
"heartbeat", contrast-reveal constructions). Where strings below still
show an em dash or the cut phrases, the shipped code wins; this document
is retained as the historical source for copy not covered by the pass.
Hero rebranded the same day: the landing leads with "Horology" and its
definition (the study of timekeeping devices), then timepieces, their
parts and history, and the interactive simulator. No text sits under
the hero buttons; the paused-train note is removed.
Amendment (2026-12-28, internal linking): cross-links added only in
established patterns, reusing existing strings as link text unless
noted here. (a) §11 timepiece entries gain a brand link reading
"Brand: {brand name}" (brand name reused from §12) where the maker is
a §12 brand; Harrison H4 has none. (b) §11 entries for Harrison H4 and
Seiko Quartz Astron gain `related` timeline links reusing the §4
headings ("Timeline entry: {heading}"); the Breguet tourbillon entry
keeps its existing 1795 link, which its body explains. (c) §4 timeline
entry-refs gain the §11 timepiece name as a link for the 1759, 1801
and 1969 entries. (d) §12 brand pages gain a "Notable timepieces"
panel (heading reused from §11) listing that brand's §11 entries by
name and date label, linking to their §11 anchors; brands with no
entry show no panel. (e) §3 part pages append §11 timepiece names to
"See also" where the timepiece's existing `relatedPart` names the
part. (f) §10: pendulum-clocks `seeAlso` corrected to the 1656
timeline entry (was the 1675 hairspring anchor); quartz-clocks gains
the 1969 timeline entry; atomic-clocks gains quartz-clocks (its body
already states radio clocks keep time by quartz between syncs). (g)
The §4 page eyebrow becomes a "Learn" link to `/learn/`, matching the
§11 page. No other copy changes.
Amendment (2026-12-29, home hero and source-boast sweep): the landing
hero paragraph becomes "Horology is the study of timekeeping devices.
This site is an encyclopedia of timepieces, currently focused primarily
on watches. Learn how mechanical clocks work, then build your own in
the sandbox." One hero action row serves every viewport: primary
"Start learning" (link `/learn/guided/`), secondary "Enter the sandbox"
(link `/sandbox/`). The former "Load the example train" hero link and
the mobile-only "Start with Learn" variant are removed. The "Learn
more" panel gains the intro line "The sections below cover horology,
from watch mechanics to the history of watches." In the header Learn
dropdown, the first entry reads "Start learning" with sub "Work through
a complete movement" (link `/learn/guided/`), and the second reads
"Parts" with sub "Look up an individual part" (link `/learn/parts/`).
Site-wide, rendered copy no longer boasts about checking claims against
sources or about each entry carrying a source: the phrases "checked
against sources", "each with its source", "carries its source(s)",
"sourced pages/facts", "ends with its sources" and equivalent clauses
are removed from page leads, meta descriptions, index rows, dropdown
subs and search snippets, and the sentences are reworded as plain
descriptions. Source links and source lists themselves are unchanged.
Status: Audited (find-skills: ux-writing + antislop-copywriting via
`npx skills use`, not installed) — all 15 BLOCKING items from
`2026-12-25-timepiece-copy-audit.md` folded in; Tier-1 lines re-verified
≤7 words programmatically.
Companion sources: design doc `2026-12-25-timepiece-simulator-design.md`; horology facts Audit 1; Learn/timeline Audit 3 §6.
Scope: **every proposed word of the app** — landing, Learn pages, timeline,
simulator chrome, captions, states, errors, help, SEO patterns. Implementation
notes (templates/slots/gates) are marked where they constrain copy.

## 0. Voice guide (applies to everything below)

**Register:** calm, unhurried, a knowledgeable friend at the workbench.
Sentence case everywhere, including labels (Gear train, Pallet fork,
Centre wheel 2). Full stops, not exclamation marks (a rare
exclamation is allowed in a milestone only, never in errors/states).
Short sentences. Plain words first; horological terms only where they are
the thing being taught, then explained on first use. British English
throughout — *centre, neighbours, off-centre* as used below.

**Do / don't**

| Do | Don't |
|---|---|
| "Meshed — the teeth are talking now." | "MESHED! Teeth interlock!!" |
| "Power is waiting. The fork will let it through, beat by beat." | "POWER WAITING — gate it!!" |
| "Locked — this loop asks for two speeds at once." | "ERROR: invalid cycle detected" |
| "Your build lives in this tab." | "Warning: unsaved data will be lost" |
| "Loading the movement…" | "LOADING…" |
| "It's ticking — this is where time is cut." | "IT LIVES!" |

**Numbers:** digits for counts ("84 teeth", "6 beats a second"); spelled
out only in prose flow ("one turn an hour"); ranges with en dash
("270°–315°"). Times: "sim-time" in help/debug contexts only; player copy
says "slow motion" instead of multipliers where possible (badges keep the
multiplier for honesty).

**Names:** parts lower-case in prose ("the pallet fork"), initial-capital
only as a heading or label ("Pallet fork", "Gear train", "Centre wheel
2"). *Arbor* means the shaft a wheel turns on; *staff* means an arbor
carrying a roller or hairspring (balance staff). Use one word per part.
Instance names: "Centre wheel 2".
Buttons: verb + object, sentence case ("Load example train", "Flick
balance"). No "OK", "Submit", "Click here".

**Never invent facts.** Every date/number below traces to Audit 1 or
Audit 3 §6.5. Where the sim simplifies, the copy says so in the same breath.

---

## 1. Landing page

**Page title:** Timepiece simulator — build a watch, piece by piece
**Meta description:** Place the parts of a watch movement, mesh the gears,
and watch the escapement tick. A quiet, hands-on way to learn how a watch
actually works.

**Hero eyebrow:** A watch movement simulator
**Hero heading:** Build a watch, piece by piece.
**Hero sub-copy:** Horology is the study of timekeeping devices. This
site is an encyclopedia of timepieces, currently focused primarily on
watches. Learn how mechanical clocks work, then build your own in the
sandbox.

**Primary CTA:** Start learning (link `/learn/guided/`)
**Secondary CTA:** Enter the sandbox (link `/sandbox/`)

**Explore menu:** One calm panel headed "Learn more", with the intro
line "The sections below cover horology, from watch mechanics to the
history of watches.", and four quick link rows (name, then one
sentence). It replaces the former teaser cards.
- **Browse the parts** — Every part has its own short page: what it does,
  what it connects to, and where it came from. (Link: `/learn/parts/`)
- **Read the timeline** — From the verge escapement of the late 13th
  century to silicon hairsprings and the quartz watch. (Link:
  `/learn/timeline/`)
- **Meet the timepieces** — From a longitude timekeeper in 1759 to the
  first quartz wristwatch in 1969, eight watches and their stories.
  (Link: `/learn/timepieces/`)
- **Meet the brands** — Twelve watch brands with their logos, founding
  places and histories. (Link: `/brands/`)

**Header nav:** Four items. Home (link). Learn (dropdown button
opening the guided path, parts reference, timeline, types, notable
timepieces, standards, then every part by name). Brands (link to
`/brands/`). Sandbox (link to `/sandbox`).
**Footer:** Built with ❤️ by William Galvin.

**Mobile variant:** None for the hero paragraph or actions. The same
paragraph and the same "Start learning" / "Enter the sandbox" row serve
every viewport.

**`<noscript>` (landing + sandbox):** This page works without JavaScript
to read, but the sandbox needs it to run. The Learn pages are all here
if you'd like to read first.

---

## 2. Parts reference index

The parts reference has its own page at `/learn/parts/`, separate from the
general Learn landing page at `/learn/`. Part pages link back to the parts
reference, and the Learn landing page and header menu link to it as
"Parts reference" / "Look up an individual part".

**Title:** Parts reference: the parts of a watch movement
**Meta description:** Short pages on each part of a watch movement:
what it does, how it connects, and how to try it in the simulator.

**Intro:** A watch movement is a chain of small decisions. Power starts
in the mainspring, is multiplied through the gear train, and is cut into
even beats by the escapement. Read in order, or jump to the part you're
holding. Each page ends with a button that puts that part in front of you
in the simulator.

**Group headings (reading order) — with one-line intros:**
- **Power:** Where the energy comes from, and why it lasts so quietly.
- **Going train:** The wheels that turn slow power into fast counting.
- **Escapement:** The part that lets the power through, one beat at a time.
- **Regulating:** The heartbeat — and the spring that sets its pace.
- **Structure:** The frame that holds every pivot in its place.
- **Dial and hands:** The part you actually read.

**Reading-order hint:** New here? Start with the barrel, and follow the
power along.

### 2.1 Ways to learn at /learn (updated 2026-12-27, compact menu)

The Learn index lists every way in as one calm menu section: a single
panel headed "Ways to learn" with six quick link rows. Each row shows the
choice name followed by its one-sentence description. The guided path is
for a first visit. The reference path is the parts reference page at
`/learn/parts/`, kept exactly as the grouped part pages were for lookup.
History, device types, notable timepieces and standards sit alongside
as equal choices. The parts reference page carries one section headed
"Watch movements" encapsulating the reference groups (intro: "Every part
of a working movement, grouped by job."), with each job group as a
third-level heading.

**Guided path row:**
- **Title:** Work through a complete movement
- **Body:** Follow power from the barrel to the hands, one part at a
  time, and try each part in the simulator.
- **Link:** Work through a complete movement

**Reference path row:**
- **Title:** Look up an individual part
- **Body:** Find one part page with its role, connections, key numbers
  and history, grouped by job.
- **Link:** Look up an individual part (to `/learn/parts/`)

**Timeline row:**
- **Title:** Read the timeline
- **Body:** Dated entries from the verge escapement to silicon
  hairsprings.
- **Link:** Read the timeline

**Watch types row (added 2026-12-28, §19):**
- **Title:** Types of watch by function
- **Body:** What makes a dive watch a dive watch, what a GMT is for, and why the Reverso flips.
- **Link:** Types of watch by function

**Types row:**
- **Title:** Types of timekeeping device
- **Body:** Sundials to atomic clocks, grouped by the regulator that
  keeps count.
- **Link:** Types of timekeeping device

**Timepieces row:**
- **Title:** Notable timepieces
- **Body:** Eight timepieces and their stories.
- **Link:** Notable timepieces

**Standards row:**
- **Title:** Standards and certifications
- **Body:** What ISO 6425, ISO 22810, COSC and Swiss Made actually
  require.
- **Link:** Standards and certifications

The guided path carries one light recall prompt per step (see §3.14).
This supersedes the deferred quizzes in the simulator design spec: that
deferral meant a scored quiz feature, not a single recall line shown
collapsed on the page.

---

## 3. Learn part pages

Template per part: Tier-1 line (also the in-sim first caption) → What it
does → How it connects → In the simulator → Key numbers → History →
Try it. Numbers in "Key numbers" are generated from PartDef at build —
the figures below are the canonical-train values they must match.

### 3.1 Mainspring barrel — `mainspring-barrel`

**Tier 1:** Stores the power — the slowest turn here.
**What it does:** Inside the barrel is a long ribbon of spring steel,
wound tight. As it slowly unwinds, it pushes the barrel around — one
turn in about seven hours in our movement. That gentle, constant push is
the only power a watch has; everything else is gearing and counting.
**How it connects:** The teeth on the outside of the barrel (the great
wheel) drive the small pinion of the centre wheel. Nothing drives the
barrel in return — it only pushes.
**In the simulator:** The barrel is the torque source standing behind the
train. Here it never runs down, so its push — and the balance's swing —
stay steady. Real torque fades as a spring unwinds; in this sandbox we've
left that out, on purpose.
**Key numbers:** Great wheel 84 teeth · drives centre pinion (12 leaves) ·
one turn ≈7 hours (canonical train).
**History:**
- c. 1400–1430 — Coiled springs move from locks into clocks; mainsprings
  replace hanging weights in 15th-century clocks. The oldest surviving
  mainspring clock dates to around 1430.
- 15th century — The fusee, a cone that evens out the spring's fading
  pull, appears alongside the first spring-driven clocks.
**Try it:** Open the mainspring barrel in the simulator
**Tier 2:** "One turn every 7 hours — the slowest turn here."
**Tier 3:** "Fully wound, a real barrel gives roughly five to six turns
before it rests. Ours is spared that worry."

### 3.2 Centre wheel and pinion — `centre-wheel`

**Tier 1:** The hour wheel — carries the minute hand.
**What it does:** The centre wheel is the first compound part: a small
pinion in the middle, driven by the barrel, and a large wheel on the same
shaft, riveted together so they turn as one. Because the barrel's 84 teeth
drive a 12-leaf pinion, the centre arbor turns seven times for each barrel
turn.
**How it connects:** Barrel → centre pinion (driven); centre wheel →
third wheel's pinion (driver). The minute hand sits on this shaft in a
finished watch.
**In the simulator:** Place it so its pinion meshes with the barrel's
great wheel, and its wheel meshes with the third pinion. Put the minute
hand on its shaft (hands page) and the hand follows whatever speed your
gear choices imply — right or wrong.
**Key numbers:** Pinion 12 leaves · wheel 80 teeth · 1 hour per turn
(canonical).
**History:**
- Late 17th century — The minute hand appears on pocket watches, once
  hairspring watches were accurate enough to show minutes.
**Try it:** Open the centre wheel in the simulator
**Tier 2:** "The barrel turns it seven times faster than itself — that's
the first multiplication."
**Tier 3:** "Three of these stages multiply together: 8 × 7.5 × 12 turns
the centre wheel's hour into the escape wheel's five seconds."

### 3.3 Third wheel and pinion — `third-wheel`

**Tier 1:** The middle multiplier, steadily faster.
**What it does:** The third wheel does the same job as the centre wheel,
one stage further on: its pinion is driven by the centre wheel, and its
own wheel drives the fourth wheel's pinion. Nothing touches the dial from
this shaft — its whole job is arithmetic.
**How it connects:** Centre wheel → third pinion → third wheel → fourth
pinion.
**In the simulator:** Swap this wheel for a spare of the same module
and size, with a different tooth count: it still meshes and runs, but
the periods move. The inspector shows by how much.
**Key numbers:** Pinion 10 leaves · wheel 60 teeth · 7.5 minutes per turn
(canonical).
**History:** No separate invention — the third wheel belongs to the
multiplicative going train. Historians do not date the train's layout,
so we do not either.
**Try it:** Open the third wheel in the simulator
**Tier 2:** "Same trick as the centre wheel, one stage on."
**Tier 3:** "Swap me for a spare. The train still runs, but the
seconds hand will gain or lose."

### 3.4 Fourth wheel and pinion — `fourth-wheel`

**Tier 1:** One turn a minute — the seconds wheel.
**What it does:** The fourth wheel carries the seconds hand in most
movements, turning exactly once a minute. Its pinion is driven by the
third wheel; its large wheel drives the escape wheel's pinion — the last
multiplication before the escapement.
**How it connects:** Third wheel → fourth pinion → fourth wheel → escape
pinion.
**In the simulator:** Put the seconds hand on this shaft. In a real watch it steps six
times a second; here it sweeps, so give it a few seconds to show the rate. With the canonical train it is
exactly one turn a minute.
**Key numbers:** Pinion 8 leaves · wheel 120 teeth · 60 seconds per turn
(canonical).
**History:** Develops with the going train; its one-turn-a-minute rate is
why the fourth wheel traditionally carries the seconds hand.
**Try it:** Open the fourth wheel in the simulator
**Tier 2:** "One turn a minute — this is where seconds come from."
**Tier 3:** "Centre to fourth is 60:1. That single ratio is the whole
difference between minutes and seconds on the dial."

### 3.5 Going train (overview) — `going-train`

**Tier 1:** Multiplies speed five-thousandfold, barrel to escape.
**What it does:** The going train is the whole chain — barrel, centre,
third, fourth, escape — considered as one machine for multiplying speed.
Each stage multiplies by the ratio of a wheel's teeth to the next pinion's
leaves, and the stages multiply together. A wristwatch needs a factor of
roughly five thousand between the barrel's seven hours and the escape
wheel's five seconds; no single pair of gears can span that, so the work
is shared.
**How it connects:** Every wheel drives the next pinion; every pinion is
driven by the previous wheel. The barrel pushes; the escapement counts.
**In the simulator:** A wheel meshes a pinion of the same module, at
the right distance and height — build the canonical chain, branch it,
or close a loop and lock it. Speeds are set backwards from the
escapement, so whatever you build, the inspector shows each shaft's
implied period.
**Key numbers:** Stage ratios (canonical): 7 × 8 × 7.5 × 12 · overall
5,040:1 barrel→escape, 720:1 centre→escape.
**History:** The multiplicative train develops alongside spring-driven
clocks from the 15th century; no single wheel is the invention — the
multiplying chain is.
**Try it:** Load the example train and watch it count
**Tier 2:** "Each stage trades torque for speed. By the escape wheel
there is almost none left."
**Tier 3:** "Odd loops lock themselves: go round a three-wheel loop and
the directions disagree. Even loops with matched ratios can run."

### 3.6 Escape wheel — `escape-wheel`

**Tier 1:** Half a tooth per beat, fifteen teeth.
**What it does:** The escape wheel is the last wheel in the train, made of
steel with fifteen hooked "club" teeth. It does not turn smoothly: it
advances half a tooth (12°) per beat, rests locked against a pallet stone,
then slips free and lands with a tick. That stepping is the watch
dividing power into equal slices of time.
**How it connects:** Its pinion is driven by the fourth wheel. Its teeth
engage only the pallet fork — no other part meshes with it.
**In the simulator:** Mesh the fourth wheel to its pinion and couple the
fork correctly, and the escape wheel steps at 6 beats a second. In slow
motion you can watch it recoil slightly as each tooth unlocks — the only
backwards movement in the whole machine.
**Key numbers:** 15 club teeth · 12° per beat · 5 seconds per turn
(720 turns an hour).
**History:**
- Late 13th century — The verge escapement appears in Europe — the
  oldest known mechanical escapement.
- c. 1754–1756 — Thomas Mudge invents the lever escapement; the Swiss club-
  tooth form in this simulator develops from it over the following century.
**Try it:** Open the escape wheel in the simulator
**Tier 2:** "Half a tooth a beat. Count the landings and you count the
seconds."
**Tier 3:** "Fifteen teeth at 21,600 beats an hour is one turn every five
seconds. A 20-tooth escape wheel belongs to a faster-beating watch."

### 3.7 Pallet fork — `pallet-fork`

**Tier 1:** Barely ten degrees. Cuts power into beats.
**What it does:** The pallet fork (or lever) is a small rocking lever with
two ruby stones at one end and a forked slot at the other. The stones
take turns catching and releasing the escape wheel's teeth; the slot
receives a jewel on the balance staff, so the balance rocks the fork and
the fork, in return, gives the balance a push. Banking pins limit its
swing to about ten degrees in total.
**How it connects:** Pallet stones ↔ escape wheel teeth (one stone always
holds the wheel while the other waits). Fork slot ↔ balance's impulse
jewel. Guard pin (under the slot) ↔ safety roller on the balance staff —
a safety pairing that only matters if the watch is knocked.
**In the simulator:** Two distances must both be right: escape wheel to
fork arbor, and fork to balance staff. The rings drawn while you drag turn
green independently, so you can see which distance is off. Move any of
the three parts afterwards and the coupling breaks — we'll say so.
**Key numbers:** Pallet span 60° (2½ teeth) · fork travel ≈10° · lift
angle ≈52° · locking faces sit at ≈12° of draw.
**History:**
- c. 1754–1756 — Mudge's lever escapement: the balance is only touched near
  the centre of its swing.
- 1934 — Incabloc patents its lyre-spring shock protection. You will
  not see it here: no shocks are simulated, and the spring itself is
  post-launch.
**Guard pin subsection:** Under the fork's slot sits a guard pin, running
past the balance's safety roller with a hair of clearance. In a real
watch, if it is knocked while the jewel is out of the slot, the
roller's solid rim stops the pin — and stops the fork crossing to the
wrong banking. You
will never see it work here. That's rather the point of it.
**Try it:** Open the pallet fork in the simulator
**Tier 2:** "Ten degrees of swing, doing all the counting."
**Tier 3:** "The tick is the tooth landing after the drop."

### 3.8 Balance wheel — `balance-wheel`

**Tier 1:** Free most of its swing — the heartbeat.
**What it does:** The balance is a small wheel that swings back and forth,
its period set by its own inertia against the hairspring's stiffness.
Crucially, it is detached: the escapement touches it only near the centre
of each swing, for about a tenth of the time. The rest of the swing is
free — which is why a watch keeps time even as its power fades.
**How it connects:** Its staff carries the roller with the impulse jewel,
which enters the fork's slot each swing. The hairspring's inner end is
pinned to the staff; its outer end is fixed to the balance cock.
**In the simulator:** Flick the rim (drag it in a small circle) or use the
inspector's Flick button. Coupled and running, it settles near 290° of
amplitude; on its own, it swings and slowly comes to rest. The escapement
never drives its rate — it only keeps it topped up.
**Key numbers:** 21,600 beats an hour · 3 oscillations a second · healthy
amplitude ≈290° (peak, one side) · lift angle ≈52°.
**History:**
- 1675 — Huygens publishes the spiral hairspring; Hooke claims priority
  from years earlier. Who was first is still argued; the spiral form
  everyone adopted was Huygens'.
- 2006 — Silicon hairsprings arrive in wristwatches: immune to magnetism,
  resistant to magnetism and corrosion, and still beyond this
  simulator's steel spring.
**Try it:** Open the balance wheel in the simulator
**Tier 2:** "Free for most of each swing. The escapement only visits near
the centre."
**Tier 3:** "Amplitude is your watch's health check: around 290° is
healthy. Near 360°, the jewel starts knocking the fork."

### 3.9 Hairspring — `hairspring`

**Tier 1:** A breathing spring — it sets the pace.
**What it does:** The hairspring is a fine flat spiral of spring steel.
As the balance turns, the coils wind tighter in one direction and open in
the other — watchmakers call it "breathing". Its stiffness against the
balance's inertia is what fixes the beat rate.
**How it connects:** Inner end pinned to the balance staff; outer end
pinned to a stud on the balance cock. It connects nothing electrically or
geared — it simply resists, evenly.
**In the simulator:** Ours is a flat spiral, so it breathes slightly
off-centre, as flat springs do. Breguet's raised overcoil (1795) evens
that out; reproducing its extra height is beyond this sandbox, so we say
so rather than fake it.
**Key numbers:** Flat spiral (this simulator) · overcoil invented 1795 ·
beat rate 21,600 an hour with our balance.
**History:**
- 1675 — See the balance wheel page: the Huygens–Hooke priority dispute.
- 1795 — Breguet raises the last coil above the plane and curves it
  inward, so the spring breathes concentrically. (1801 is his tourbillon
  patent — a different invention, often confused with this one.)
**Try it:** Open the hairspring in the simulator
**Tier 2:** "Watch it breathe — tighter one way, open the other."
**Tier 3:** "A flat spring breathes off-centre and tugs the staff sideways.
The overcoil was invented to stop exactly that."

### 3.10 Bridges and cocks — `bridges-and-cocks`

**Tier 1:** Hold pivots in jewels — upper frame.
**What it does:** Bridges are plates that span the movement, each bearing
a polished jewel hole over a pivot end. They are what the arbors actually
spin in. The balance cock is the bridge over the balance, carrying its
top jewel, the hairspring stud, and (in fine watches) a shock-protection
spring.
**How it connects:** Nothing gears with a bridge. Its jewels align over
pivots beneath; removing one in a real watch would leave those pivots
unsupported.
**In the simulator:** Bridges are structural dressing here: place them
over the train and they hold nothing up — removing one won't stop your
train, and the caption says so. In a real movement, it would.
**Key numbers:** None geared. Finishing (post-launch): Geneva stripes,
polished sinks and bevels.
**History:**
- 1704 — Fatio's jewel-drilling patent; pierced ruby bearings become
  standard over the following centuries.
- 1934 — Incabloc's lyre-spring shock protection appears on balance cocks
  like the one modelled here.
**Try it:** Open bridges and cocks in the simulator
**Tier 2:** "It holds pivots, not power. In this sandbox it won't stop the
train if removed — a real one would."
**Tier 3:** "In a real movement every jewel sits over a pivot. Here,
place it where it belongs — nothing stops you placing it wrong."

### 3.11 Mainplate and jewels — `mainplate-and-jewels`

**Tier 1:** The bed everything pivots in.
**What it does:** The mainplate is the movement's foundation: a thick
plate with wells and jewel bearings for the lower pivots. The gear train
sits in it; bridges cap it from above. Its surface is finished with
perlage in fine work — rows of overlapping polished circles
(post-launch texture here).
**How it connects:** Every arbor's lower pivot runs in its jewels. The
plate itself never moves.
**In the simulator:** The plate is always there, grid and all. Shafts
clamp to its disc; wheels may overhang its edge visually but never mesh
out there.
**Key numbers:** None geared. A jewel bearing at every pivot — ours is
illustrative, not a count.
**History:**
- 1704 — Pierced jewel bearings patented (Fatio); rubies at pivots cut
  friction and wear for three centuries after.
- 1902 — Verneuil's flame-fusion process makes synthetic ruby cheap and
  uniform; modern jewel bearings are usually synthetic.
**Try it:** Open the mainplate in the simulator
**Tier 2:** "Everything pivots in this. The grid helps you place parts."
**Tier 3:** "Count the pivots and you count the jewel bearings. The
pallet stones and impulse jewel are jewels too, but they are not
bearings."

### 3.12 Dial — `dial`

**Tier 1:** The face the train is for.
**What it does:** The dial hides the movement and presents the result:
twelve hours around an edge, hands turning above it. Almost everything in
a watch exists to move the hands at the right rates — the dial is where
that arithmetic becomes visible.
**How it connects:** It sits above the gear train on its own layer, feet
soldered to the mainplate in a real watch. It drives nothing.
**In the simulator:** Place it over a running train and nothing changes —
the train runs on underneath (the transport bar reminds you). Use the
layer solo toggle to hide it again.
**Key numbers:** None. Sits on the Dial and hands layer.
**History:**
- Late 17th century — Once hairspring watches could show minutes, dials
  gain the minute track they still carry.
**Try it:** Open the dial in the simulator
**Tier 2:** "It covers the train. It doesn't stop it."
**Tier 3:** "Every rate in this simulator was chosen so this face would be
right: one hour, one minute, up the arbors."

### 3.13 Hands — `hands`

**Tier 1:** Driven when they sit on their arbor.
**What it does:** Hands are pushed onto tapered arbors: the minute hand
on the centre-wheel arbor, the seconds hand on the fourth-wheel arbor. Where
a hand sits decides its rate — there is no other instruction it takes.
**How it connects:** Minute hand → centre-wheel arbor (one turn an
hour). Seconds hand → fourth-wheel arbor (one turn a minute). The hour
hand needs a
12:1 reduction (motion work) — later than this sandbox.
**In the simulator:** Put a hand exactly on its arbor and it follows that
shaft, at whatever rate your build implies — swap a wheel and watch the
seconds hand drift from real time. Put it anywhere else and it rests,
inert, and we'll tell you so.
**Key numbers:** Minute 1 turn/hour · seconds 1 turn/minute (canonical train;
here both sweep continuously — a real seconds hand at this beat rate steps).
**History:**
- Late 17th century — Minute hands reach pocket watches (Daniel Quare,
  who patented a repeating watch in 1680, is credited with bringing it
  to pocket watches); before the hairspring, few watches resolved
  minutes well enough to need one.
**Try it:** Open the hands in the simulator
**Tier 2:** "On the arbor, driven. Anywhere else, decoration."
**Tier 3:** "Wrong ratios still run. The hands show the wrong time —
that is the tell."

### 3.14 Guided path lessons (added 2026-12-27)

One step per part in reading order, after a short overview. Each intro
is at most 25 words and carries one idea for a reader meeting the
terms for the first time: *pinion* is explained at the barrel step,
*arbor* at the centre wheel step, and *staff* at the pallet fork step,
then reused. Each step ends with one recall prompt and a short answer,
at most 20 words each. Every fact restates the part page in §3 above
or a number from its PartDef. No new dates or counts are introduced.

**Flashcard treatment (added 2026-12-28):** Each recall prompt is a
flashcard. The summary opens with the label "Flashcard:" followed by the
recall question. A hint at the side reads "Show answer" while closed and
"Hide answer" while open. The answer stays collapsed until the reader
opens it, by pointer or keyboard.

**Overview: `overview`**
- **Title:** Start with the whole movement
- **Intro:** Power starts in the mainspring barrel and ends at the dial. Each step follows that flow and names one part in turn.
- **Recall question:** Where does power start, and where does it end?
- **Recall answer:** Power starts in the mainspring barrel. It ends at the dial and hands.

**Mainspring barrel: `mainspring-barrel`**
- **Title:** Start with the barrel
- **Intro:** Inside the barrel, a wound spring pushes the great wheel around. Its teeth drive the next pinion, a small gear on a shaft.
- **Recall question:** What drives the centre wheel pinion?
- **Recall answer:** The teeth on the outside of the barrel, called the great wheel.

**Centre wheel: `centre-wheel`**
- **Title:** Meet the centre wheel
- **Intro:** The centre wheel turns seven times for each barrel turn. Its shaft is called an arbor, and it carries the minute hand.
- **Recall question:** How many times does the centre arbor turn per barrel turn?
- **Recall answer:** Seven times. The barrel has 84 teeth and the pinion has 12 leaves.

**Third wheel: `third-wheel`**
- **Title:** Continue to the third wheel
- **Intro:** The third wheel does the same job one stage further on. The centre wheel drives its pinion, and its wheel drives the fourth pinion.
- **Recall question:** What does the third wheel drive?
- **Recall answer:** Its wheel drives the fourth wheel pinion. Its pinion is driven by the centre wheel.

**Fourth wheel: `fourth-wheel`**
- **Title:** Reach one turn a minute
- **Intro:** The fourth wheel turns exactly once a minute. It carries the seconds hand and drives the escape wheel pinion.
- **Recall question:** How long does the fourth wheel take for one turn?
- **Recall answer:** Exactly one minute, which is 60 seconds. That rate carries the seconds hand.

**Going train: `going-train`**
- **Title:** See the whole going train
- **Intro:** Each stage multiplies speed by a wheel and the next pinion. Together they multiply roughly five thousandfold, from barrel to escape wheel.
- **Recall question:** Why does no single pair of gears span the whole multiplication?
- **Recall answer:** No single pair can span it, so the stages share the work and multiply together.

**Escape wheel: `escape-wheel`**
- **Title:** Meet the escape wheel
- **Intro:** The escape wheel has fifteen hooked teeth and turns in steps. It advances half a tooth per beat, then rests locked.
- **Recall question:** What does the escape wheel do once per beat?
- **Recall answer:** It advances half a tooth and locks against a pallet stone.

**Pallet fork: `pallet-fork`**
- **Title:** Follow the pallet fork
- **Intro:** The pallet fork rocks ten degrees, catching and releasing escape teeth. Its slot meets a jewel on the balance staff, an arbor carrying a roller.
- **Recall question:** How far does the pallet fork swing?
- **Recall answer:** About ten degrees in total, limited by the banking pins.

**Balance wheel: `balance-wheel`**
- **Title:** Meet the balance wheel
- **Intro:** The balance wheel swings back and forth at a steady rate. The fork touches it only near the centre of each swing.
- **Recall question:** About how much of each swing is the balance free?
- **Recall answer:** Most of it. The fork touches it for about a tenth of the time.

**Hairspring: `hairspring`**
- **Title:** Add the hairspring
- **Intro:** The hairspring is a flat spiral pinned to the balance staff. As the balance turns, its coils wind tighter one way and open the other.
- **Recall question:** What fixes the beat rate with the balance?
- **Recall answer:** The hairspring stiffness against the balance inertia fixes the rate.

**Bridges and cocks: `bridges-and-cocks`**
- **Title:** Look at the bridges and cocks
- **Intro:** Bridges span the movement and cap the train from above. Each bears a jewel hole over a pivot end, and the arbors spin in them.
- **Recall question:** What do bridges hold in place?
- **Recall answer:** They hold pivot ends in jewel holes. Removing one would leave pivots unsupported in a real watch.

**Mainplate and jewels: `mainplate-and-jewels`**
- **Title:** Stand back at the mainplate
- **Intro:** The mainplate is the foundation every lower pivot runs in. The gear train sits in its wells, and bridges cap it from above.
- **Recall question:** Where does every lower pivot run?
- **Recall answer:** In a jewel bearing in the mainplate. The plate itself never moves.

**Dial: `dial`**
- **Title:** Read the result on the dial
- **Intro:** The dial hides the movement and presents twelve hours around its edge. Hands turn above it, and it drives nothing itself.
- **Recall question:** Does the dial drive anything?
- **Recall answer:** No. It sits above the train and shows the result while the train runs underneath.

**Hands: `hands`**
- **Title:** Put the hands on their arbors
- **Intro:** A hand follows the arbor it sits on. The minute hand rides the centre arbor, and the seconds hand rides the fourth arbor.
- **Recall question:** What decides each hand rate?
- **Recall answer:** Where the hand sits. The minute hand turns once an hour, the seconds hand once a minute.

**Course home at `/learn/guided/` (redesigned 2026-12-28):** Steps grouped by job under an "All steps" heading. Primary action reads "Start with the barrel" before any visit in the tab, then "Continue with {step title}". Panel count line: "{count} steps". Progress line: "{visited} of {count} steps visited". Visited rows are marked "Visited". Reset action: "Reset progress". The power flow strip is removed; orientation comes from the step list and the "Step N of 13" kicker on each step page. Progress is session scoped (sessionStorage visited ticks), per the 2026-12-27 two-paths plan Decision 4.

**Course home restructure at `/learn/guided/` (amended 2026-12-29):** Two sections. The introduction keeps the existing title, lead, start or continue action, panel count line, progress line, reset action, and course mode toggle wording above, unchanged. Below it, a course browser section headed "Browse all steps" holds the overview entry and every step inside one native disclosure. The disclosure summary's main text is "All steps in order". Its decorative show and hide hints (aria-hidden, following the flashcard pattern in §3.14) read "Show all steps" and "Hide step list". The browser replaces the former "All steps" heading; the overview stays the unnumbered first entry inside it, and the steps stay grouped by job, each keeping its step number, title, introduction line, introduction sibling link, and visited marking. No other wording on the page changes.

**Course mode (added 2026-12-28; control redesigned 2026-12-29):** An opt-in persistent visited marking, separate from the session progress above. The control is a bookmark icon button with the visible label "Course mode" (its accessible name; the glyph alone would not say what it does), at least 44px tall, carrying `aria-pressed` for the on/off state and `aria-haspopup="dialog"`/`aria-expanded` for the popup it opens. It is filled and brass while on, so the state is never colour alone. The control appears in the guided index panel and on part and guided step pages, hidden until script reveals it, so a no-JavaScript visit never sees an inert control. Activating it opens a native dialog: heading "Course mode"; body "When it is on, opening a part or a guided step marks that part visited, checking a recall answer marks the step checked, and the guided path keeps a count. Your progress stays in this browser."; a status line reading "Course mode is on." or "Course mode is off."; the action "Turn on course mode" while off or "Turn off course mode" while on; and a "Close" button. Escape, the backdrop, and "Close" dismiss the dialog and return focus to the button; choosing the action applies it, dismisses the dialog, and returns focus to the button. It is off by default, and while it is off no course visited marking shows anywhere, even when stored data exists. While it is on, opening a part page or a guided step page records that part as visited in localStorage under `clockwork:course-mode:visited`, with the on/off setting under `clockwork:course-mode:enabled`. A visited part page shows a brass check with the text "Visited" (never colour alone). The guided index panel then shows the checked count in "Checked understanding" below and marks each visited row "Course visited". Turning course mode off hides all of this marking without deleting the stored data, so turning it back on shows the same progress again. Announcements for the polite status region stay: "Course mode on. {checked} of {count} checked." on the guided index (and "Course mode on. Visited marking is on." elsewhere), and "Course mode off. Visited marking is hidden." when turned off. (The checked count wording supersedes the earlier "{visited} of {count} visited" count; per-item visited marks are unchanged.)

**Guided step sidebar (added 2026-12-29):** Every guided step page carries a step sidebar listing all steps in reading order, each row showing its step number (or "Overview" for the unnumbered overview step) and its existing step title. The sidebar landmark and its visible heading read "Guided steps". The current step is marked for assistive technology as the current step and is never shown by colour alone. A step visited in this tab shows the existing "Visited" mark, and a step visited under course mode shows the existing "Course visited" mark, reusing the course home wording. The prev/next nav at the foot labels itself "Previous and next step", so the two navigation landmarks stay distinct. No new step titles, numbers, or lesson copy.

**Checked understanding (added 2026-12-29, checked-understanding plan Stage 1):** After a guided step flashcard answer is revealed, the learner may record that they knew it. The self-check appears only on the 13 numbered steps (the overview step has no place in the checked count), only while course mode is on, and only once script has revealed it, so a no-JavaScript visit keeps today's reveal-only flashcard. Its prompt reads "Did you know that before you looked?" with two choices, "I knew that" and "Show me again" (sentence case, at least 44px tall). A miss is information, never failure: no score, streak, or failure wording appears anywhere. "I knew that" adds the step slug to a second course-mode list in localStorage under `clockwork:course-mode:checked` (a JSON array of slugs), gated exactly like visited: inert while course mode is off, retained while off, and never recorded while off. The polite status region by the flashcard then reads "Checked. You knew that one." and the step shows the checked mark. "Show me again" leaves the step unchecked (removing any existing check for that step, so a mistaken tap can be undone), collapses the flashcard, and the status region reads "Not checked yet. Looking again is fine." with one link, "Read this step again", to the top of the step content on the same page. If the step is already checked when its flashcard is opened again, the status line reads "This step is checked." and both choices stay available. The checked mark is the existing seal icon with the text "Checked" (never colour alone, and distinct from the visited check glyph and text), shown everywhere the course visited mark is shown: guided index rows, the step sidebar, the guided step breadcrumb, and part pages (the part-page mark sits beside its visited mark in the same eyebrow line, so it adds no new line). The guided index course progress count reads "{checked} of {count} checked", replacing the course visited count; session progress wording and ticks are unchanged and stay distinct. Turning course mode off hides checked marking and the self-check without deleting stored checks.

**Return trails and continue targets (added 2026-12-29, checked understanding Stage 3):** The continue action on the guided index points at the weakest unfinished step, decided per state. With neither session visits nor stored course data, the server-rendered default reads "Start with the barrel" and links to the first step, so a no-JavaScript visit and a fresh device both start there. With session visits only (course mode off, or on with no stored course data), the action reads "Continue with {step title}" and links to the first step not visited in this tab, as before. With course mode on and stored course data, the action still reads "Continue with {step title}" but links to the first step not yet checked, even when that step was opened earlier; if every step is checked, the action reads "Re-check the {part name}" and links to the oldest checked step. On a guided step page, the first unchecked sidebar row carries the same emphasis when course mode is on and stored course data exists. Returning after a gap adds one re-entry line to the continue panel, shown only while course mode is on, at least one step is checked, and no step has been visited yet in this tab: "{checked} of {count} checked, {opened} opened but not checked. [Re-check the {part name}]", where the bracketed words are a link to the oldest checked step and the middle clause is dropped when nothing is merely opened. The offer is invitational only: no badges, streaks, scores or guilt copy anywhere. A fresh device or empty store shows no re-entry line and the default start action above.

**Lookup trails (added 2026-12-29, checked understanding Stage 3):** Part pages, watch model pages and timeline entries may carry one footer trail line: the label "Go deeper:" followed by two authored links that answer the natural next question, separated by a middle dot. The line is static server-rendered text (it works with JavaScript off), uses the existing subtext link treatment at the usual 44px target height, and is authored per page in `src/data/trails.ts`, reusing existing link targets only. A page with no genuinely apt pair of links carries no trail line; coverage is not a goal. Part pages trail to the gear-ratios guide and the guided step where the train arithmetic is the natural next question, or to the matching timeline entry and guided step; dive model pages trail to the dive watch types page and ISO 6425; timeline entries trail to the part or standard the date leads to next.

---

## 4. Timeline page

**Title:** Timeline — eleven dates in the history of the movement
**Intro:** Eleven dates that explain the parts in this simulator. Where
historians argue, the page says so.

Entries (innovation-name heading · short text — full with sourceUrl in
content files; date labels stay as the card's date gutter):
- **The verge escapement** (Late 13th century) — The verge escapement
  appears in Europe, the oldest known mechanical escapement. With a
  foliot, it makes the first all-mechanical clocks possible, and recoils
  on every swing, the flaw later escapements fix.
- **The mainspring** (c. 1430) — Coiled springs replace hanging weights
  in clocks. The oldest surviving mainspring clock dates to around this
  year; there is no single inventor to credit.
- **The fusee** (15th century) — The fusee, a cone that evens out the
  mainspring's fading pull, appears beside the first spring-driven clocks.
- **The spiral hairspring** (1675) — Huygens publishes the spiral
  hairspring and protects his priority with an anagram. Hooke claims he
  thought of it years earlier. Who was first is still argued; accuracy
  improves from hours a day to minutes.
- **The minute hand** (Late 17th century) — Minute hands reach pocket
  watches, once hairspring watches could show minutes reliably.
- **Pierced jewel bearings** (1704) — Fatio patents a way to drill
  pierced jewel bearings. Rubies at the pivots begin their three-century
  career.
- **Mudge's lever escapement** (c. 1754–1756) — Thomas Mudge invents the
  lever escapement. The balance is touched only near the centre of its
  swing; the Swiss lever in this simulator descends from it.
- **Breguet's overcoil hairspring** (1795) — Breguet raises the
  hairspring's last coil into its own plane, curving it inward so the
  spring breathes concentrically. (His tourbillon patent follows in
  1801. That is a different invention.)
- **Synthetic ruby** (1902) — Verneuil's flame-fusion process makes
  synthetic ruby cheap and uniform. Modern jewel bearings are almost all
  synthetic.
- **Incabloc shock protection** (1934) — Incabloc patents the lyre-spring
  shock protection carried by balance cocks like ours: a knock moves the
  jewel bushing, and the spring recentres it.
- **The silicon hairspring** (2006) — Silicon hairsprings reach
  wristwatches: immune to magnetism, resistant to corrosion. Our spring
  is still steel.

Not dated on purpose: Geneva stripes and perlage (finishing techniques,
described not invented on a date), and "Swiss lever" as a single moment
(it is Mudge's lever plus a century of Swiss development).

---

## 5. Simulator chrome copy

**Layer tabs:** Mainplate · Gear train · Bridges · Dial and hands
**Solo toggle (aria-label):** Show only the {layer} layer
**Running-underneath indicator (tooltip):** The train is still running
underneath. Show only one layer to peek.

**Tray groups:** Power · Going train · Escapement · Regulating ·
Structure · Dial and hands
**Tray item sub-labels (pattern):** "{teeth}-tooth wheel · {leaves}-leaf
pinion" — e.g. "80-tooth wheel · 12-leaf pinion"; structural items name
their layer: "On the Bridges layer".

**Transport:** Play / Pause (aria-labels "Play the simulation" /
"Pause the simulation") · speed presets **Study speed** · **Slow** ·
**Real time** (badges show the same name with its multiplier: "Study
speed · 10× slower", "Slow · 3× slower", "Real time") ·
Turn sound off / Turn sound on (one button, label = next action) · Fit
view · Open help · Load example train. (No Go home button: the wordmark
and Home nav link serve that.)

**Drag chip (while dragging or moving):** "{name} · {layer} layer", with
a state suffix when the pointer is near another part, joined with a
middle dot: " · Mesh will catch here" once inside the catch distance,
" · Near a mesh, release to catch" inside twice the distance, and
" · No matching mesh here" when beside a geared part at a distance
where no mesh can catch (wrong pitch or same kind, or just outside the
catch window). The base text stands alone when no geared part is nearby.
Hands read "Seats on the arbor" / "Near the arbor, release to seat" in
place of the mesh wording, since a hand seats rather than meshes.

**Inspector:** heading = instance name ("Centre wheel 2"); rows: "Wheel
80 teeth · pinion 12 leaves", "Meshes with: Barrel 1, Third wheel 1",
"Implied period: 1 hour (canonical 1 hour)" or "…47 minutes (canonical
1 hour) — this build counts differently", balance-only rows "Amplitude
≈290° — healthy" / "Amplitude falling — it needs the escapement or a
flick", state line ("Meshed and running" / "Meshed, waiting for the
escapement" / "Locked in a loop" / "Not meshed").
Actions: **Flick balance** · **Duplicate** · **Remove** · **Learn more**
(new tab). Empty-selection state: "Nothing selected. Select a part to see
its numbers, or drag one in from the tray."

**Help overlay:**
Heading: A quiet moment with the controls
Intro: Everything here can be done with a mouse, touch, or the keyboard.
Shortcuts table rows: Space — play or pause · Arrow keys — nudge the
selected part (Shift for finer steps) · Delete — send it back to the tray
· Esc — deselect, or cancel a drag · F — fit the whole plate · Ctrl+Z —
undo · ? — this help.
Flick: "To flick the balance, grab its rim and drag in a small circle.
Grabbing the centre moves it instead."
Layers (three lines): "Each part drops onto its own layer, and the tab
follows it there. Switching layers changes only what you see — the
watch keeps running."
Signal legend: green **and** brighter means in tolerance · a lit path means
power is flowing. (Cycle-2 C2-02: the former "pulsing red loop" clause was
removed — with the shipped part set a solver conflict is unreachable, see
`docs/qa/ui-ux-audit/cycle-2-findings.md` Catch-up 1. The conflict cue code
and its captions stay as defence for future part sets.)
Session honesty line: "Your build lives in this tab. Learn pages open in
a new tab so it survives."

---

## 6. Caption system copy

### 6.1 Milestones (quiet ladder; example load excluded — B1)

1. First placement: "On the plate. Now mesh it with the barrel."
2. First mesh: "Meshed — the teeth are talking now."
3. First powered pair: "Power is waiting. The fork will let it through,
   beat by beat."
4. Chain reaches escape: "Nearly there — fork and balance next."
5. First beat: "It's ticking — this is where time is cut."
6. Sustained 10 s: "21,600 beats an hour, quietly."
7. Full dress: "Dressed — the bridges hold, the dial watches."
8. Conflict resolved (deferred polish): "Free. Loops have to agree on
   one speed."

### 6.2 Free-play prompts (dismissible, stop after first beat)

- "Try this: branch the train with a spare wheel."
- "Try this: slow down. Watch one tooth enter a pinion."
- "Try this: flick the balance. Watch it come to rest."
- "Try this: close a loop on purpose, then take one link out."
- "Try this: fit the seconds hand, swap a wheel, watch it drift."

### 6.3 Onboarding

Beat 1: "Mainspring barrel — drag it onto the plate."
Beat 2 (on placement): "Centre wheel — settle its pinion into the barrel's
teeth."
Beat 3 (on first mesh): "Meshed — the teeth are talking now."
Cold-visit one-liner: "Drag parts on. Mesh them. Press Play — or load the
example train."
Dismiss tips (button): "Dismiss tips"
Example loaded: "Example train — now take it apart and rebuild it, piece
by piece."

### 6.4 State captions (templates — slots in {braces})

- Meshed (first time): "Meshed — {wheel} teeth drive {leaves}: watch the
  small one spin faster."
- Near mesh: no caption (pitch rings only).
- Powered, ungated (B3/B5): "Power is waiting — {missingLink} is missing.
  Nothing counts without it."
- Locked at pallets (B5): "Locked at the pallets. The balance is
  missing, so nothing counts. Add the balance, or flick one into
  place."
- Spin-down (B4): "No escapement — the train runs down in seconds, not
  hours."
- No barrel (B1/B2): "No barrel, so nothing is pushing. A balance on
  its own cannot drive the train. Drag in the barrel, or load the
  example train."
- Barrel alone (B9): "Barrel alone — mesh its great wheel to the centre
  pinion."
- Escape island (B8): "The escape pinion is driven by nothing — mesh the
  fourth wheel to it."
- Conflict: "Locked — {instance} ({teeth}T) is being asked for two speeds
  at once. Remove one link in the red loop."
- Two barrels in a loop (only when the cycle includes both): "Locked —
  this loop contains both barrels and disagrees with itself."
- Compatible cycle (inspector Tier 3): "In a loop — and the ratios agree,
  so it runs."
- Wrong pitch: "Close, but the wrong pitch — these teeth were cut for
  different spacing and will never mesh."
- Plate full: "Plate full — remove a part to make room."
- Coincident shafts: "Two shafts, one hole — move one."
- Escape wheel moved (coupling broken): "Escape wheel moved — the fork
  lost the beat."
- Balance moved: "Balance moved — its jewel is out of the fork."
- Balance removed mid-swing: "Balance removed — locked at the pallets."
- Wrong-ratio aha (first detection): "It runs, but the ratios are
  wrong: centre wheel {implied} a turn, not {canonical}."
- Phase labels at STUDY (transport status, not captions): "Paused —
  impulse" · "Paused — unlocking" · "Paused — locked" · "Paused — drop".
- Tab hidden: "Paused — tab hidden. Press Play when you're back."
- Running under dial (tooltip §5): above.

### 6.5 Tier lines

Tier 1 per part: §3 headings above (≤7-word role lines, identical in sim
and Learn). Tier 2: §3 "Tier 2" lines per part plus §6.4 state lines.
Tier 3: §3 "Tier 3" lines per part, shown only after the first beat.
Static lines ship in captions.json; computed lines (§6.4, inspector rows)
are templates in code with slots — that boundary is deliberate (B10).

---

## 7. Errors, loading, empty states

**Loading:** "Loading the movement…"
**WebGL unavailable:** Heading "This simulator needs WebGL." Body: "Your
browser could not start the 3D view, so the movement cannot run here.
The Learn pages still work — start there." Link: "Read the Learn
pages".
**Chunk load failure:** "The movement didn't load." Body: "Something
interrupted the download. Your Learn pages are unaffected." Button:
"Reload the movement".
**Unknown deep-link part:** caption "Unknown part. Drag a part in from
the tray."
**404:** Heading "This page has run down." Body: "There's nothing at
this address. Use the links below." Links: Home · Learn · Sandbox.
**Empty plate (sim, after onboarding dismissed):** inspector state §5.
**Paused with nothing placed:** Play press → caption "An empty plate —
drag the barrel in, or load the example train."

---

## 8. SEO patterns

- Landing: title above; description §1.
- Learn index: title "Learn — the parts of a watch movement"; description §2.
- Part page: title "{Part} — what it does | timepiece simulator";
  description generated: "{Tier1} {What-it-does first sentence}."
  (truncate at 155 characters at a word boundary).
- Timeline: title "Timeline — eleven dates in the history of the movement";
  description §4 intro, first two sentences.
- Sandbox: title "Sandbox — build a watch, piece by piece"; `noindex`
  is **not** set (shareable), description §1 meta reused. Canonical
  route `/sandbox`; `/simulator` remains an alias serving the identical
  page (canonical link to `/sandbox`) so existing deep links, query
  string included, keep working.
- Guided index: title "Guided: a complete watch movement, step by step";
  description: the guided path card body in §2.1.
- Guided step: title "{Lesson title} | Learn"; description: the step
  intro in §3.14.
- OG image alt (landing): "A pixelated watch movement, exploded into its
  parts." Part OG alt pattern: "{Part}, rendered in the simulator's
  pixelated metal style."

---

## 9. Copy patterns & slots (implementation contract)

- Missing-link caption: "{part} is missing — {consequence}." where
  consequence ∈ {"nothing is counting", "the train has no power to
  give"}. (The escape-island case has its own line in §6.4 — it is not
  a missing-link slot value.)
- Inspector period line: "Implied period: {implied} (canonical
  {canonical})" + suffix when unequal: " — this build counts differently".
- Amplitude line: "Amplitude ≈{value}° — {healthy|falling|at rest}".
- Conflict caption: §6.4 template; instance + teeth always named.
- Error copy follows: [what happened]. [why, if known]. [what to do].
  State captions (§6.4) are exempt from the action clause where no
  action exists yet — they name the state and the missing link instead.
  No exclamation marks in either class.
- British spelling throughout (centre, neighbours, off-centre); digits
  for counts; "°" attached without space ("290°"); "≈" attached to its
  number ("≈290°", "≈7 hours").

---

## 10. Types of timekeeping device pages

Hub route: `/learn/types/`, entered from `/learn` only. Subpages, in hub
order: `/learn/types/sundials/`, `/learn/types/water-clocks/`,
`/learn/types/mechanical-verge/`, `/learn/types/pendulum-clocks/`,
`/learn/types/balance-wheel/`, `/learn/types/quartz-clocks/`,
`/learn/types/atomic-clocks/`. Each subpage carries the fields below:
summary, regulator, howItWorks, limits, example, history.

### Hub page

**Heading:** Types of timekeeping device

**Intro paragraph 1:** Every clock needs two things. It needs a regular
process that marks off equal intervals, and a way of counting those
intervals and showing the result. The regular process is the regulator.
This section is organised by regulator, from the moving shadow of the
sun to the radiation of atoms.

**Intro paragraph 2:** Hourglasses and candle clocks measure an interval
rather than telling the time of day, and a sundial shows solar time, the
time given by the sun's position. The devices below do more than measure
an interval. Each one keeps count of its intervals, so it can show the
time of day, and each one fails in its own way when conditions change.

**Intro paragraph 3:** Read them in order, or jump to the one you want.
The order is roughly the order in which the regulators took over from
one another. Where this copy overlaps the timeline in section 4, it
links there rather than restating the entry.

### Sundials

**Summary:** Time read from a shadow cast by the sun.

**Regulator:** A sundial keeps time by the sun's apparent movement across
the sky. The shadow it reads is solar time, not the standard time a
mechanical clock shows.

**How it works:** A gnomon is the part that casts the shadow. On many
sundials it is a blade or bar set at the centre of the dial. As the sun
moves, the gnomon's shadow moves across marked hour lines. The shadow's
position gives the time.

**Limits:** A sundial needs direct sun. Cloud stops it, and night stops
it. It also shows solar time, which differs from standard time through
the year and from place to place.

**Example:** The Science Museum Group holds an ancient Egyptian altitude
sundial, or shadow clock, in pine wood, made in Egypt between 1000-800
BCE. A raised horizontal bar, the gnomon, casts a shadow on a marked
base. The bar is turned to face the sun, and the shadow falls on marks
for equal units of time.

**History:**

- **c. 1500 BCE:** An Egyptian shadow clock, possibly the first portable
  timepiece, divides a sunlit day into 10 parts plus two twilight hours.
  Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-early-clocks
- **1000-800 BCE:** The Egyptian altitude sundial above is made in Egypt.
  Source: https://collection.sciencemuseumgroup.org.uk/objects/co473/ancient-egyptian-altitude-sundial-or-shadow-clock-in-pine-wood
- **c. 300 BCE:** The hemicycle, a half-bowl sundial, is said to have been
  invented about this year. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-early-clocks

### Water clocks

**Summary:** Time read from water flowing at a steady rate.

**Regulator:** A water clock keeps time by water flowing at a rate that
is made as steady as its maker can manage. Nothing in the flow itself
counts the intervals, so the steadiness of the flow is the whole design.

**How it works:** In one common form, water drips from a small hole near
the bottom of a vessel. Marks on the inside show the hours as the level
falls. In another form, water fills a container and the rising level is
read against the marks. More elaborate clocks regulate the pressure to
make the flow more constant.

**Limits:** The flow rate is very difficult to control accurately, so a
water clock could never achieve excellent accuracy. Water also freezes,
and a frozen clock stops. Evaporation slowly loses water, so the vessel
needs refilling and recalibrating.

**Example:** A Ctesibius-type water clock, from third century BCE
Alexandria, survives as a reconstruction at the Thessaloniki Technology
Museum. Its design follows the Egyptian pattern of regulating the flow
of water out of a tank. Marks on the tank represent the hours, and the
level of the remaining water shows the time.

**History:**

- **c. 1500 BCE:** One of the oldest known water clocks is found in the
  tomb of the Egyptian pharaoh Amenhotep I, buried around this year.
  Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-early-clocks
- **c. 325 BCE:** The Greeks begin using clepsydras, water vessels that
  drip at a nearly constant rate from a small hole near the bottom.
  Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-early-clocks
- **1088 CE:** Su Sung and his associates complete a water-driven clock
  tower in China, incorporating a water-driven escapement invented about
  725 CE. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-early-clocks

### Mechanical clocks with a verge escapement

**Summary:** Weights drive wheels, counting swings of a foliot bar.

**Regulator:** An escapement is the mechanism that lets a driven wheel
advance one step at a time and counts those steps. In the earliest
mechanical clocks the regulator is a verge and foliot: a vertical shaft
carrying two pallets, topped by a horizontal bar called a foliot, with
movable weights at each end. The foliot swings back and forth, and each
swing lets one tooth of the crown wheel escape.

**How it works:** A hanging weight drives the going train. The crown
wheel tries to turn continuously, but the verge and foliot hold it back.
Each swing of the foliot releases one tooth, so the train advances in
steps. Moving the weights along the foliot changes the rate.

**Limits:** The rate depending on the driving force and on friction in
the drive is the basic problem. As the weight falls and friction varies,
the swing changes, so the rate drifts. Accuracy stays poor by later
standards.

**Example:** In the first half of the 14th century, large mechanical
clocks appeared in the towers of several large Italian cities. They were
weight-driven and regulated by a verge-and-foliot escapement. No record
survives of the working models that preceded these public clocks.

**History:**

- **First half of the 14th century:** Large weight-driven mechanical
  clocks appear in Italian city towers, regulated by a verge-and-foliot
  escapement. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution
- **Late 13th century:** The verge escapement appears in Europe. See the
  timeline in section 4, which carries this entry with its source.
- **More than 300 years:** Variations of the verge-and-foliot mechanism
  reign for this long, all with a rate that depends heavily on driving
  force and friction. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution

### Pendulum clocks

**Summary:** A swinging pendulum divides the day into equal beats.

**Regulator:** A pendulum clock keeps time by the swinging of a pendulum.
A pendulum has a natural period of oscillation set mainly by its length,
so each swing takes the same time as the last.

**How it works:** The escapement gives the pendulum a small push with
each swing to replace energy lost to friction. The same mechanism counts
the swings and advances the hands. Changing the length of the pendulum,
usually by moving a weight on its rod, changes the rate.

**Limits:** Temperature changes the length of the pendulum rod, and the
rate changes with it. George Graham improved matters in 1721 by
compensating for changes in length due to temperature variations. A
pendulum clock also needs to hang still and upright, so it stays a
stationary clock.

**Example:** Christiaan Huygens made the first pendulum clock in the
1650s. Sources differ on the year. One NIST account dates his first
pendulum clock to 1656, and another says he had the first pendulum clock
built in 1657. Which year is right is still argued, in the same spirit
as the Huygens and Hooke dispute in section 4, so this page does not
hinge on one year.

**History:**

- **1656 or 1657:** Huygens makes, or has built, the first pendulum
  clock. The two NIST accounts opened for this page give different
  years, 1656 and 1657, and the disagreement is stated on the page.
  Sources: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution and https://www.nist.gov/si-redefinition/second/second-past
- **1671:** William Clement begins building clocks in London with the
  anchor escapement, which interferes less with the pendulum's motion
  than the verge did. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution
- **1721:** George Graham compensates for temperature changes in the
  pendulum's length. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution

### Balance-wheel clocks and watches

**Summary:** A spinning balance wheel and hairspring divide the day.

**Regulator:** A balance wheel keeps time by swinging back and forth
under the control of a hairspring, a fine spiral spring attached to its
staff. The spring returns the wheel toward the centre of its swing, and
the escapement counts each swing and keeps it going.

**How it works:** Power from a mainspring, or a weight in a clock, drives
the train. The escapement lets the train advance one step per swing of
the balance. The hairspring makes the swing regular, so the balance can
keep time while moving with its clock or watch. The balance staff is the
arbor that carries the balance wheel and hairspring.

**Limits:** Temperature affects the hairspring and the balance, and
friction affects the whole train. Mechanical clocks of the 19th century
remained highly susceptible to errors from friction and temperature
changes. A balance also needs power, from a spring that must be wound or
a weight that must be raised.

**Example:** Harrison's H4 is a marine timekeeper, completed in 1759.
Work began on H4 in 1755, after a pocket watch made to Harrison's design
by John Jefferys in 1753 proved successful. H4 has a very stable, high
frequency balance, and it is the prize-winning longitude watch in the
Royal Museums Greenwich collection.

**History:**

- **c. 1675:** Huygens develops the balance wheel and spring assembly,
  still found in some of today's wristwatches. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution
- **1675:** Huygens publishes the spiral hairspring. See the timeline in
  section 4 for the dispute with Hooke over priority.
- **1759:** H4 is completed. Source: https://www.rmg.co.uk/collections/objects/rmgc-object-79142

### Quartz clocks

**Summary:** A vibrating quartz crystal divides electrical time.

**Regulator:** A quartz clock keeps time by the regular vibration of a
quartz crystal. Quartz is piezoelectric: an electric field makes the
crystal change shape, and squeezing or bending it makes an electric
field. In a suitable circuit the crystal vibrates at a relatively
constant frequency.

**How it works:** A battery drives an electronic circuit. The circuit
keeps the crystal vibrating and counts its vibrations. The count drives
the display, by hands or digits. A quartz clock has no gears or
escapement to disturb its regular frequency.

**Limits:** The frequency depends critically on the crystal's size, shape
and temperature, so no two crystals are exactly alike. The clock needs
electrical power, so a flat battery stops it. Temperature still matters,
though far less than it matters to a pendulum.

**Example:** Quartz crystal oscillators became the primary frequency
standard in 1929. NIST's quartz clocks were insulated from noise and
outside vibration and were accurate to about 3 seconds per year. The
quartz oscillator remained the United States primary frequency standard
until the 1960s, and it continues to power billions of wristwatches and
other timekeeping devices.

**History:**

- **1920s:** Quartz crystal oscillators and clocks are developed.
  Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-revolution
- **Early 1920s:** Quartz crystal oscillators are invented and made into
  standard electrical circuits, typically vibrating tens of thousands of
  times per second. Source: https://www.nist.gov/si-redefinition/second/second-past
- **1929:** Quartz crystal oscillators are adopted as the primary
  frequency standard. Source: https://www.nist.gov/si-redefinition/second/second-past

### Atomic clocks

**Summary:** Atoms divide time by their own steady radiation.

**Regulator:** An atomic clock keeps time by counting radiation at the
characteristic frequency of an atom. Each element absorbs and emits
electromagnetic radiation at its own characteristic frequencies, and
those resonances are inherently stable over time and space. The second
is defined by the caesium 133 atom: its unperturbed ground state
hyperfine transition frequency is exactly 9 192 631 770 Hz.

**How it works:** The clock exposes atoms to microwaves at the resonant
frequency and counts the radiation absorbed and released. A particular
frequency is converted into a time interval, and a count of cycles marks
off seconds. In a caesium fountain clock, laser-cooled atoms are tossed
upward and fall back through a microwave cavity, which lengthens the
time they spend in resonance.

**Limits:** Primary atomic standards are large, costly laboratory
instruments, not wristwatches. Other kinds of atomic clock trade accuracy
for size, cost and power: rubidium vapour clocks are more compact, lower
in cost, and require less power. Atomic clocks also do not run forever
once turned on. They run very accurately for limited periods, then need
to be recalibrated or adjusted.

**Example:** NIST-F1 is NIST's first caesium clock to operate on the
fountain principle. As of January 2002 it was NIST's latest primary
caesium standard, capable of keeping time to about 30 billionths of a
second per year. It is the 8th of a series of caesium clocks built by
NIST.

**History:**

- **1949:** NIST builds the first atomic clock, based on ammonia.
  Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-atomic-age-time
- **1955:** The first practical caesium atomic frequency standard is
  built at the National Physical Laboratory in England. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-atomic-age-time
- **1967:** The caesium atom's natural frequency is formally recognised
  as the new international unit of time, replacing the second defined in
  terms of the Earth's motions. Source: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-atomic-age-time
- **1967:** The second is defined as the duration of 9 192 631 770 periods
  of the radiation corresponding to the transition between the two
  hyperfine levels of the ground state of the caesium 133 atom. Source: https://www.nist.gov/pml/special-publication-330/sp-330-section-2

### Closing section for the atomic page: received time

**Heading:** Receiving atomic time is not generating it

Some clocks and watches are sold as atomic clocks. NIST is plain about
this. An atomic clock has an atomic oscillator inside, such as a caesium
or rubidium oscillator. A radio controlled clock has a radio inside,
which receives a signal that comes from a place where an atomic clock is
located.

A radio controlled clock decodes the signal and synchronises its own
clock to it. Between synchronisations it keeps time using its own quartz
crystal oscillator. If the signal is not being received, it is just a
regular quartz clock, and its accuracy depends on the quality of the
quartz crystal.

GPS time works the same way at one remove. Each GPS satellite carries
multiple atomic clocks, synchronised daily with atomic clocks on the
ground and with each other. The satellites broadcast their positions
along with the time they broadcast that position, and a receiver uses
the signals to fix its own position and time. The receiver still does not
generate atomic time. It receives it.

### SEO patterns

- Hub: title "Types of timekeeping device | Learn". Description: the hub
  intro paragraph 1, first two sentences.
- Subpage: title "{Type name} | Learn", for example "Sundials | Learn"
  and "Water clocks | Learn". Description generated: "{summary}
  {regulator first sentence}." Truncate at 155 characters at a word
  boundary.
- OG image alt pattern: "{Type name}, {object or scene}, rendered in a
  calm, plain style." Sentence case throughout.

### Image credit line pattern

- Credit line: "Image: {short title}, {date}. Credit: {holding
  institution}, {licence or terms}."
- Alt text stays sentence case and names the object first, then what it
  shows. Example pattern: "{Object name}: {one short clause on what it
  shows}."

## 11. Notable timepieces page (added 2026-12-27)

Page copy for `/learn/timepieces/`, transcribed verbatim by the content
files and the page template. Entries are chronological. Each entry
gives the heading form, `dateLabel`, standfirst, story, facts line (if
any), source label wording with its URL, and the related part or
timeline link. Ledger notes at the end of this section are document
notes for reviewers, not page copy.

**Page title:** Notable timepieces: watches with stories
**Meta description:** Eight timepieces with stories, from a longitude
timekeeper to the first quartz wristwatch. Each entry gives its date
and its story.
**Eyebrow:** Learn
**H1:** Notable timepieces
**Intro (lead):** Eight timepieces. The first
seven belong to the mechanical world this simulator reconstructs: a
timekeeper for longitude at sea, a patent for carried pocket watches,
early wristwatches, a navigation watch, and a watch qualified for
space. The eighth is a coda, the first quartz wristwatch.
**Closing note:** Where a claim is a maker's own, the entry says so.
Image credits appear under each photograph.
**Layout note (under the lead, added 2026-12-28 with the spine layout):**
Entries are in date order. The spacing is even, not to scale.
**Index links (added 2026-12-28):** the date index now reads by name and
date, reusing each heading's text (`<name> (<dateLabel>)`), replacing the
year-only chips. No new strings are introduced.
**Image credit line pattern (added 2026-12-28):** each entry footer
carries one photograph credit line, in this form:
"Photograph: <credit>, <licence> licence for this photograph." The credit
links to the image's source page (`sourceUrl` in the content file) and
the licence name links to `licenceUrl`. The credit name also closes the
figcaption as plain text, so attribution stays under the photograph
itself. No two entries share identical link text under this pattern.

**Entry points using this page:**
- **Learn index button:** Read about notable timepieces
- **Timeline closing line:** Whole watches have stories of their own.
  Read about eight notable timepieces, from a longitude timekeeper to
  the first quartz wristwatch. (Link text: eight notable timepieces)
- **Landing panel heading:** Eight timepieces with stories
- **Landing panel copy:** From a longitude timekeeper in 1759 to the
  first quartz wristwatch in 1969, eight watches and their stories.
- **Landing panel link:** Meet the timepieces

### 10.1 Harrison H4 marine timekeeper

**Heading:** Harrison H4 marine timekeeper (1759)
**dateLabel:** 1759
**Standfirst:** Completed in 1759, Harrison's H4 looked like a large
pocket watch but kept time at sea well enough to help solve longitude.
**Story:** John Harrison completed H4 in 1759. It initially looked
like a large pocket watch, but the instrument inside was quite
different, with a large balance beating more quickly than a typical
watch's and making a rapid ticking. H4 ticks 5 times a second.

In 1761 Harrison's son William took H4 on a trial voyage to Jamaica.
A second trial followed to Barbados. Harrison sailed in March 1764 and
arrived in May.

When the Board of Longitude met in February 1765, it confirmed that
H4 had kept time within the most stringent limits of the 1714 Act. It
recommended £10,000 once Harrison demonstrated the principles of H4,
with a further £10,000, less payments already made, conditional on
other makers being shown able to produce similar timekeepers. The
recommendations became law in the new Longitude Act of 10 May 1765.
**Facts:** Completed 1759. Ticks 5 times a second.
**Source:** Royal Museums Greenwich: H4
<https://www.rmg.co.uk/collections/objects/rmgc-object-79142> and
Royal Museums Greenwich: Longitude found
<https://www.rmg.co.uk/stories/time/harrisons-clocks-longitude-problem>
**Related:** In the simulator's world: Balance wheel
(`balance-wheel`)

### 10.2 Breguet tourbillon patent

**Heading:** Breguet tourbillon patent (1801)
**dateLabel:** 1801
**Standfirst:** Breguet's 1801 patent put the escapement and balance
in a rotating carriage, so gravity errors in a carried pocket watch
averaged out.
**Story:** Abraham-Louis Breguet was granted a patent lasting 10 years
for a new type of regulator called the tourbillon on 26 June 1801.

The invention installed the entire escapement, the balance and
spring, the lever and the escape wheel, inside a mobile carriage that
performs a complete rotation each minute. A watch carried on the
person changes position, and gravity provokes variations in timing
adjustment with each change. As the carriage turns, the same faults
repeat through every position and are partly compensated for.

The tourbillon was far from operational in the summer of 1801.
Breguet's house history says the first tourbillon was not
commercialised until 1805, and the invention was presented to the
public in Paris in September and October 1806. This patent is a
separate invention from Breguet's 1795 overcoil hairspring.
**Facts:** Patent granted 26 June 1801. First commercialised 1805.
**Source:** Breguet: Patent granted for a completely new type of
regulator called the "Tourbillon"
<https://www.breguet.com/en/breguet-house/1801-1823/patent-granted-completely-new-type-regulator-called-tourbillon>
**Related:** Timeline entry 1795 (the overcoil hairspring) on
`/learn/timeline/`

### 10.3 Cartier Santos

**Heading:** Cartier Santos (1904)
**dateLabel:** 1904
**Standfirst:** Made for aviator Alberto Santos-Dumont in 1904, the
Santos let him read the time in flight without letting go of the
controls.
**Story:** In 1904 Louis Cartier made a watch for the aviator Alberto
Santos-Dumont so that he could tell the time while flying, without
having to let go of the controls to check his pocket watch.

Cartier calls the Santos the first modern watch designed to be worn
on the wrist. That qualifier is Cartier's own, and this page keeps it.
Cartier imagined a square watch in a world dominated by round ones,
with screws traditionally hidden in watchmaking made visible on the
bezel.
**Facts:** 1904. Square case, screws visible on the bezel.
**Source:** Cartier: Continuous innovation
<https://www.cartier.com/en-us/continuous-innovation.html>
**Related:** In the simulator's world: Dial (`dial`)

### 10.4 Rolex Oyster

**Heading:** Rolex Oyster (1926)
**dateLabel:** 1926
**Standfirst:** Rolex's own history calls the 1926 Oyster the first
completely waterproof and dustproof wristwatch, proved in the English
Channel the next year.
**Story:** Rolex patented the Oyster case in 1926. The bezel, case
back and winding crown screw down against the middle case, so the
case is hermetically sealed and the movement inside is protected from
dust and moisture.

Rolex's own history calls the Oyster the first completely waterproof
and dustproof wristwatch. That is the maker's claim, so this page
leaves it with its maker. The sealed case was the breakthrough Rolex
built on.

In 1927 Mercedes Gleitze wore an Oyster while swimming the English
Channel. The swim lasted over 10 hours, and Rolex records that the
watch remained in perfect working order at the end of it.
**Facts:** Case patented 1926. Channel swim 1927.
**Source:** Rolex: History 1926 to 1945
<https://www.rolex.com/about-rolex/history/1926-1945>
**Related:** In the simulator's world: Bridges and cocks
(`bridges-and-cocks`)

### 10.5 Jaeger-LeCoultre Reverso

**Heading:** Jaeger-LeCoultre Reverso (1931)
**dateLabel:** 1931
**Standfirst:** Challenged in India in 1930 to protect a watch glass
during polo, its makers answered with a case that slides out and
flips over.
**Story:** In 1930 British army officers who played polo in India
challenged César de Trey to find a way to protect the glass of a
watch during matches.

De Trey partnered Jacques-David LeCoultre to produce the idea, and
the pair engaged French designer René-Alfred Chauvot to design the
case and its swivelling function. On 4 March 1931 Chauvot filed a
patent for a watch capable of sliding in its support and being
completely turned over.

De Trey and LeCoultre acquired the rights to the design later that
year, and in November 1931 registered the Reverso name, Latin for
"I turn". The first Reverso deliveries followed in winter 1931.
**Facts:** Patent application filed 4 March 1931. Name registered
November 1931.
**Source:** Jaeger-LeCoultre: The genesis of Reverso
<https://press.jaeger-lecoultre.com/the-genesis-of-reverso>
**Related:** In the simulator's world: Dial (`dial`)

### 10.6 Longines Lindbergh Hour Angle watch

**Heading:** Longines Lindbergh Hour Angle watch (1931)
**dateLabel:** 1931
**Standfirst:** Designed with Charles Lindbergh from Philip Van Horn
Weems's navigation system, this 1931 watch read off Greenwich hour
angles from its bezel and dial.
**Story:** Inspired by Philip Van Horn Weems's know-how, Charles
Lindbergh put forward a design for a timepiece that would serve as an
aerial navigation instrument, and he entrusted its creation to
Longines. It was first produced in 1931.

Its turning bezel and rotating centre dial allowed a navigator to
read off the hour angle of a celestial object at Greenwich. The
Smithsonian's National Air and Space Museum says the Hour Angle watch
sped up computations for determining celestial lines of position, and
eliminated a simple but troublesome calculation.

That is one step in celestial navigation, not the whole fix. The
watch speeds that step up. It does not fix a position on its own.
**Facts:** First produced 1931.
**Source:** Longines: Charles Lindbergh (Pioneer spirits)
<https://www.longines.com/en-us/magazine/pioneer-spirits/charles-lindbergh>
and Smithsonian National Air and Space Museum: Longines Lindbergh
Hour Angle Watch
<https://timeandnavigation.si.edu/multimedia-asset/longines-lindbergh-hour-angle-watch-0>
**Related:** Back to the Harrison H4 entry above, the longitude
problem this watch helped navigators work on

### 10.7 Omega Speedmaster

**Heading:** Omega Speedmaster (1965 and 1969)
**dateLabel:** 1965 and 1969
**Standfirst:** The only watch to pass NASA's tests, it was qualified
for all manned missions in 1965 and worn on the lunar surface in July
1969.
**Story:** NASA invited 4 watch brands to submit timepieces for
qualification. The chronographs were subjected to challenges intended
almost to test them to destruction. Only one watch survived. The
Omega Speedmaster was then qualified on 1 March 1965 for all manned
space missions and extravehicular activity.

On Apollo 11 in July 1969, Buzz Aldrin wore his Speedmaster on the
lunar surface. In the crew's later recollection, recorded in NASA's
Apollo 11 EVA transcript, Armstrong left his Speedmaster inside the
Lunar Module as a backup to the mission timer. Aldrin's was the only
watch out on the surface.

Omega records that after the Apollo 11 landing, the Speedmaster
became known as the Moonwatch.
**Facts:** Qualified 1 March 1965. Apollo 11, July 1969.
**Source:** Omega: NASA tests and qualifies the Speedmaster
<https://www.omegawatches.com/chronicle/1965-nasa-tests-and-qualifies-the-speedmaster>
and NASA: Apollo 11 EVA preparations transcript
<https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.evaprep.html>
**Related:** In the simulator's world: Hands (`hands`)

### 10.8 Seiko Quartz Astron 35SQ

**Heading:** Seiko Quartz Astron 35SQ (25 December 1969)
**dateLabel:** 25 December 1969
**Standfirst:** Seiko launched the Quartz Astron 35SQ on 25 December
1969, specified at plus or minus 0.2 seconds a day.
**Story:** A quartz timepiece uses a quartz crystal's property of
oscillating at a precise frequency when a voltage is applied to it,
instead of a balance wheel.

On 25 December 1969 Seiko launched the world's first quartz
wristwatch, the Seiko Quartz Astron 35SQ. The Seiko Museum gives its
accuracy as plus or minus 0.2 seconds a day and plus or minus
5 seconds a month, at a time when anywhere from a few seconds to a
few dozen seconds a day was considered normal for a high precision
mechanical wristwatch.

That is where this page's mechanical story ends. This site's
simulator is mechanical, and quartz changed the industry the other
seven entries belong to.
**Facts:** Launched 25 December 1969. Plus or minus 0.2 seconds a day.
**Source:** The Seiko Museum Ginza: The birth of the quartz timepiece
<https://museum.seiko.co.jp/en/knowledge/Quartz01>
**Related:** None. This entry closes the page with the coda sentence
at the end of its story instead.

**Ledger notes (document notes, not page copy):**
- Every factual sentence above was checked against the live source
  page listed for its entry on 2026-12-27, not a search excerpt.
- H4: the £10,000 recommendation of February 1765 and the conditional
  second £10,000 follow Royal Museums Greenwich. The page never says
  H4 won or was simply awarded £20,000.
- Tourbillon: 1801 is the patent date only. Commercialisation in 1805
  follows Breguet's house history.
- Santos: "first modern watch designed to be worn on the wrist" is
  Cartier's own wording and is attributed to Cartier in the story.
- Oyster: the "completely waterproof and dustproof" claim is
  attributed to Rolex's own history. The Channel swim is dated only
  to 1927, the year Rolex's history page gives. An October month
  appears on Rolex's later Oyster story pages and was narrowed out.
- Reverso: design credit is shared as the source gives it. De Trey
  brought the challenge, LeCoultre partnered to produce it, and
  Chauvot designed the case and filed the patent.
- Hour Angle: Longines' page says the watch could calculate
  longitude and exact geographical position. That claim was narrowed
  out. The story uses the Smithsonian's narrower wording instead.
- Speedmaster: the story never puts Armstrong's watch on the
  surface. Armstrong's own later recollection in the NASA transcript was
  tentative ("I couldn't remember"), while Aldrin recalled leaving
  Armstrong's watch inside clearly. The story therefore frames the
  detail as the crew's later recollection. July 1969 is given without
  a day.
- Astron: the accuracy context follows the Seiko Museum's own words
  (a few seconds to a few dozen seconds a day), narrowed from the
  shorter form in the plan ledger.
- No source in the ledger could not be opened. Rolex's and the
  Smithsonian's pages were read as live pages after direct fetches
  were refused, which changed nothing in the wording.

## 12. Watch brands (added 2026-12-27)

Top-level section at `/brands/`, linked from the header nav between
Learn and Simulation. One content file per brand in
`src/content/brands/`, collected by the `brands` collection. Facts are
sourced per brand below; where a claim is the brand's own wording, the
copy attributes it rather than stating it as settled fact.

**Index (`/brands/`):** Title "Watch brands". Lead: "Twelve watch
brands, with their founding, home and histories." Grid cards link to
each brand page.

**Brand page fields:** name, founded year + label, location, summary
(one or two sentences), known for (one sentence), movements made
in-house (level: yes, partly or no, plus one sentence), sources (list
of labelled links), logo image with credit.

**Logo treatment:** self-hosted files in `public/assets/brands/`,
shown black on a light token tile (`--text` background) inside the dark
card, grayscale-filtered, fixed height, `object-fit: contain`, so every
brand reads as one consistent set. Credits recorded per brand below.

### 12.1 Rolex
- **Founded:** 1905, London, by Hans Wilsdorf (Wilsdorf & Davis). HQ in
  Geneva since 1919 (registered 1920).
- **Location:** Geneva, Switzerland.
- **Known for:** The Oyster, the first waterproof wristwatch (1926), and
  the Perpetual self-winding rotor (1931), plus precision chronometers.
- **In-house:** Yes. Integrated manufacture: the majority of watch
  components are designed and produced in-house; movements are made at
  Bienne.
- **Sources:** https://www.rolex.com/en-us/about-rolex/history/1905-1919 ·
  https://www.rolex.com/en-gb/watchmaking/a-unique-approach/bienne ·
  https://www.rolex.com/about-rolex
- **Logo:** Wikimedia Commons `Logo_da_Rolex.png`, public domain.

### 12.2 Omega
- **Founded:** 1848, La Chaux-de-Fonds, by Louis Brandt. Moved to
  Biel/Bienne in 1880.
- **Location:** Biel/Bienne, Switzerland.
- **Known for:** Precision chronometers and sports timing; the
  Speedmaster chronograph range.
- **In-house:** Yes. Own calibres are developed in-house and assembled
  at Bienne and Villeret, including the Co-Axial escapement developed
  with George Daniels.
- **Sources:** https://www.omegawatches.com/chronicle/1848-the-first-workshop ·
  https://www.omegawatches.com/chronicle/1880-a-new-home
- **Logo:** Wikimedia Commons `Omega Logo.svg` (Ω symbol over the
  wordmark, sourced from omegawatches.com), public domain.

### 12.3 Patek Philippe
- **Founded:** 1839, Geneva, as Patek, Czapek & Cie by Antoine Norbert
  de Patek and Francois Czapek; Jean Adrien Philippe joined in 1845.
- **Location:** Geneva, Switzerland (manufacture at Plan-les-Ouates).
- **Known for:** Complicated watches (perpetual calendars, minute
  repeaters) and independence: family-owned since 1932, the brand says
  it is the oldest independent family-owned Genevan manufacture.
- **In-house:** Yes. Independent, vertically integrated manufacture:
  movements and external components created and produced in-house.
- **Sources:** https://www.patek.com/en/manufacture/a-story-of-independence/the-founders ·
  https://www.patek.com/en/manufacture/a-story-of-independence/anchored-in-geneva-and-switzerland ·
  https://www.patek.com/en/collection/movements
- **Logo:** Official site header mark (inline SVG from patek.com),
  trademark of Patek Philippe, shown for identification.

### 12.4 Audemars Piguet
- **Founded:** 1875, Le Brassus, by Jules Louis Audemars and Edward
  Auguste Piguet.
- **Location:** Le Brassus, Vallée de Joux, Switzerland.
- **Known for:** The Royal Oak (1972) and complicated movements; still
  family-owned, the brand says it is the oldest manufacturer still in
  the hands of its founding families.
- **In-house:** Yes. An integrated manufacture today: its first
  in-house calibre was made in 1999, and movements, cases and dials are
  now produced in-house.
- **Sources:** https://www.audemarspiguet.com/en/about/origins ·
  https://apchronicles.audemarspiguet.com/en/article/lepopee-ap
- **Logo:** Official site header mark (inline SVG from
  audemarspiguet.com), trademark of Audemars Piguet, shown for
  identification.

### 12.5 Cartier
- **Founded:** 1847, Paris, when Louis-François Cartier took over the
  Paris workshop of Adolphe Picard.
- **Location:** Paris, France; watch manufacture in La
  Chaux-de-Fonds, Switzerland.
- **Known for:** Shaped watches, above all the Santos (1904) and the
  Tank (1917).
- **In-house:** Partly. A manufacture in La Chaux-de-Fonds has developed
  and produced Cartier movements since 2000/2001 (first in-house
  automatic calibre, the 1904 MC, in 2010); the wider range also uses
  sourced movements.
- **Sources:** https://www.richemont.com/en/home/our-maisons/cartier ·
  https://www.cartier.com/en-us/movements.html ·
  https://www.europastar.com/the-watch-files/richemont/1004091906-cartier-jeweller-of-kings-to-luxury-watchmaker.html
- **Logo:** Wikimedia Commons `Cartier logo.svg`, public domain.

### 12.6 Seiko
- **Founded:** 1881, Tokyo, when Kintaro Hattori established
  K. Hattori & Co. in Ginza; the Seikosha factory followed in 1892.
- **Location:** Tokyo, Japan.
- **Known for:** Japan's first wristwatch (the Laurel, 1913) and a
  vertically integrated manufacture that made almost every part
  in-house, including hairsprings by 1910.
- **In-house:** Yes. Integrated production from parts design and
  manufacture to assembly, a model Seiko dates to Seikosha.
- **Sources:** https://www.seiko.co.jp/en/group/history ·
  https://museum.seiko.co.jp/en/knowledge/relation_08
- **Logo:** Official site header logo (`header_logo.png` from
  seiko.co.jp, the SEIKO wordmark), trademark of Seiko Group, shown
  for identification.

### 12.7 Citizen
- **Founded:** 1918, Tokyo, as the Shokosha Watch Research Institute;
  Citizen Watch Co. was established in 1930.
- **Location:** Tokyo, Japan.
- **Known for:** Eco-Drive light-powered watches (the first solar-powered
  analogue watch in 1976) and satellite-synchronised watches.
- **In-house:** Yes. Citizen describes itself as a manufacture doing
  all its manufacturing in-house, from components to final assembly,
  with movement plants at Miyota (Japan) and La Joux-Perret
  (Switzerland).
- **Sources:** https://www.citizen.co.jp/global/aboutus/history.html ·
  https://www.citizenwatch-global.com/about/history.html
- **Logo:** Official site black wordmark (`logo_bk.svg` from
  citizen.co.jp), trademark of Citizen Watch, shown for
  identification.

### 12.8 Longines
- **Founded:** 1832, Saint-Imier, when Auguste Agassiz joined a watch
  trading office there; Ernest Francillon built the Longines factory
  in 1867.
- **Location:** Saint-Imier, Switzerland.
- **Known for:** The winged hourglass trademark (the brand presents it
  as the oldest registered trademark still in use in watchmaking) and
  a long history of sports timing.
- **In-house:** No. Longines stopped manufacturing movements in-house
  in 1988; its movements are made for it by ETA in the Swatch Group,
  including calibres exclusive to Longines.
- **Sources:** https://www.longines.com/en-us/universe/history ·
  https://www.europastar.com/the-watch-files/swatch-group/1004090021-giving-the-orders-walter-von-kanel-ceo-of.html
- **Logo:** Wikimedia Commons `Longines wordmark logo.svg`, public domain.

### 12.9 TAG Heuer
- **Founded:** 1860, Saint-Imier, by Édouard Heuer (aged 20); the
  company settled in Bienne in 1867.
- **Location:** Switzerland (founded in Saint-Imier; movement
  manufacture at Chevenez).
- **Known for:** Chronographs, from the oscillating pinion patent of
  1887 to the Carrera and Monaco of the motor-racing era.
- **In-house:** Partly. The Heuer 02 family of chronograph movements
  (2017, evolving into the TH20) is made in-house at Chevenez; not
  every model uses it.
- **Sources:** https://www.tagheuer.com/int/en/history/history.html ·
  https://magazine.tagheuer.com/en/2023/03/27/a-new-era-for-an-iconic-calibre-the-heuer-02-movement-evolves
- **Logo:** Wikimedia Commons `TAG Heuer Logo.svg`, public domain.

### 12.10 Jaeger-LeCoultre
- **Founded:** 1833, Le Sentier, Vallée de Joux, when Antoine LeCoultre
  turned the family forge into a watchmaking atelier.
- **Location:** Le Sentier, Vallée de Joux, Switzerland.
- **Known for:** The Reverso (1931), complicated and ultra-thin
  movements, and supplying movements to other great houses (the
  "Watchmaker of Watchmakers").
- **In-house:** Yes. One of the few manufactures that creates,
  develops, decorates and produces all its timepieces within its own
  workshops; all crafts were brought under one roof in 1866.
- **Sources:** https://www.jaeger-lecoultre.com/us-en/our-maison/manufacture-since-1833/history-of-jaeger-lecoultre ·
  https://www.jaeger-lecoultre.com/us-en/our-maison/our-identity/190-years
- **Logo:** Official site header mark (inline SVG from
  jaeger-lecoultre.com), trademark of Jaeger-LeCoultre, shown for
  identification.

### 12.11 Vacheron Constantin
- **Founded:** 1755, Geneva, when Jean-Marc Vacheron opened his
  workshop and signed his first apprentice.
- **Location:** Geneva, Switzerland (manufacture at Plan-les-Ouates).
- **Known for:** Continuous operation since 1755 (the brand's claim to
  be the oldest watch manufacture), complications, and the Métiers
  d'Art decorative crafts.
- **In-house:** Yes. The manufacture produces its movements,
  escapements and hairsprings in-house in Geneva; some cases and dials
  come from group suppliers.
- **Sources:** https://www.vacheron-constantin.com/ww/en/maison/manufacture.html ·
  https://www.vacheron-constantin.com/ww/en/maison/timeline.html
- **Logo:** Official site header mark (inline SVG from
  vacheron-constantin.com), trademark of Vacheron Constantin, shown
  for identification.

### 12.12 Breguet
- **Founded:** 1775, Paris, when Abraham-Louis Breguet opened his
  workshop on the Île de la Cité.
- **Location:** Switzerland (manufacture at L'Orient and Le Crêt-du-Locle
  in the Vallée de Joux and Neuchâtel mountains; founded in Paris).
- **Known for:** The tourbillon (patented 1801) and the overcoil
  hairspring (1795), among Abraham-Louis Breguet's inventions.
- **In-house:** Yes. Its Vallée de Joux manufactures carry out every
  step from designing movements to crafting cases in-house.
- **Sources:** https://www.breguet.com/en/breguet-house ·
  https://www.breguet.com/en/maison/breguet-manufactures
- **Logo:** Wikimedia Commons `Breguet logo.png`, public domain.

## 13. Watch models (skeleton, added 2026-12-28)

One content file per watch model in `src/content/models/` (flat, or
nested one folder per brand), collected by the `models` collection.
Research drafts live in
`docs/research/watch-models/<brand-slug>/<model-slug>.md` and are
normalised to these fields before publication. Every fact carries a
source; where a claim is the maker's own wording, the copy attributes
it rather than stating it as settled fact, as in section 12. No model
copy is written yet; this section fixes fields and page headings only.

**Learn hub row (added at encyclopedia integration):** in Ways to
learn, after Supporting guides: **Watch models** — Famous models from
the twelve brands, with their movements and cases. (Link:
`/watches/`) Timeline entries for the same event as a timepiece with a
model entry also link the model by its name field in the entry refs.

**Collection fields:** slug, brandSlug (must resolve to a brands entry),
name, yearIntroduced (number) + dateLabel, categories (dive, gmt,
chronograph, pilot-field, reversible, dress, integrated-sports, shaped,
complicated, quartz, electronic), summary (max 60 words), intendedUse,
whyExists, innovations (list), references (current list;
notableDiscontinued list of ref + label), status (in-production,
discontinued or heritage-only) + statusNote, movement (calibre, type:
automatic, manual or quartz; jewels and powerReserveHours as numbers +
powerReserveLabel; frequency; origin: in-house, partly, sourced or
unknown, plus originText),
case (material, diameterMm as a number + diameterLabel,
waterResistanceM as a number + waterResistanceLabel,
signatureElements list), variants (list of name, reference, yearLabel,
note), image (src under `/assets/models/`, alt, credit, licence,
licenceUrl, sourceUrl, optional caption), sources (at least two labelled
https links with kind: official, press or museum), relatedTimepieceSlug.

**Model page template (headings and labels only):**

- Title: name. Standfirst slot: summary.
- "Introduced" + dateLabel. "Status" + statusNote.
- "Categories" label list.
- Heading "What it is for": intendedUse.
- Heading "Why it exists": whyExists.
- Heading "Firsts and innovations": innovations list.
- Heading "Movement": calibre, type, jewels, frequency,
  powerReserveLabel, originText rows.
- Heading "Case": material, diameterLabel, waterResistanceLabel,
  signatureElements list rows.
- Heading "References": current references; "Notable discontinued":
  ref + label list.
- Heading "Variants": variant name, reference, yearLabel and note rows.
- Photo with alt, caption when present, and credit + licence line.
- "Sources" list: label links grouped or listed in source order.
- Link onward to the related timepiece and brand pages when present.

## 14. Supporting guides (added 2026-12-28)

Short worked guides that sit alongside the guided path, the parts
reference, the timeline, the types, the timepieces and the standards.
They answer one question each, in plain language, with worked numbers.
A guide is not a part page: part pages stay the home of the per-part
numbers, and a guide links to them rather than restating a number it
cannot source itself.

**Routes:** hub at `/learn/guides/`, one page per guide at
`/learn/guides/<slug>/`. The Learn index carries one row in Ways to
learn, and the header Learn menu carries one entry. Both read:

- **Title:** Supporting guides
- **Body:** Short worked guides that sit beside the part pages. Start
  with gear ratios, how tooth counts turn one slow turn into thousands
  of beats.

**Hub heading:** Supporting guides

**Hub intro paragraph 1:** The part pages explain each part on its own.
These guides follow one idea across several parts, with the counting
shown step by step.

**Hub intro paragraph 2:** Read a guide when a number on a part page
raises a question, or when you want to check a train of your own
against the arithmetic.

**Hub list:** one card per guide, in `order` sequence. Each card shows
the guide title above its summary (at most 60 words).

**Guide template:**

- Eyebrow back to `/learn/guides/`.
- Title, then the summary as the lead paragraph.
- Body in markdown. Headings are questions a reader would ask, in
  sentence case. Worked examples sit in tables with tabular numerals.
  Every factual claim group traces to the sources list at the foot of
  the page or to a linked part page. No em dashes. No exclamation
  marks.
- A Try it panel deep-linking the simulator example train where the
  guide has a worked chain to check.
- A Sources panel: one labelled link per source, with its kind.
- A Where to read next list linking the part pages the guide leans on.

**Guide fields:** slug, title, summary (at most 60 words), order,
sources (label, url, kind; at least two, all https, at least one
primary), seeAlso part slugs. The filename must match the slug.

### 14.1 Gear ratios — `gear-ratios`

**Title:** Gear ratios: how tooth counts set the speed of every wheel

**Summary:** A wheel driving a pinion multiplies speed by its teeth
divided by the pinion leaves. This guide works the canonical train
from barrel to escape wheel, shows why four stages share the
multiplication, and how to check a train in the simulator.

**Outline (question-led headings):**

- What does one pair of gears do to the speed? Ratio equals teeth of
  the wheel divided by leaves of the pinion. Worked example from the
  barrel great wheel (84 teeth) driving the centre pinion (12 leaves):
  the centre arbor turns seven times per barrel turn. Same module
  teeth mesh; centre distance follows from tooth size and counts.
- Why do watch trains look like 84/12, 80/10, 60/8 and 120/10? The
  barrel turns once in about seven hours and the escape wheel turns
  once in five seconds, a factor of 5,040. No single pair spans that,
  so four stages share it. Table of the canonical stages with periods:
  barrel 7 hours, centre 1 hour, third 7.5 minutes, fourth 60 seconds,
  escape 5 seconds. Each row links its part page. A ratio need not be
  a whole number: 60 divided by 8 is 7.5.
- What happens to the direction at each mesh? Each external mesh
  reverses the sense of rotation. Four meshes bring the escape wheel
  back to the barrel sense. An idler between two gears reverses the
  output sense again and leaves the ratio size unchanged.
- What does multiplying the speed cost? Ideal torque divides by the
  same ratio, because power is torque times speed and is conserved
  except for friction. By the escape wheel there is almost no torque
  left, which is enough only to keep the balance going.
- How do you calculate a whole train? Start from a known arbor (the
  centre wheel, one turn per hour), multiply stage by stage, then
  count beats: the escape wheel advances half a tooth per beat, so
  15 teeth give 30 beats per turn. 720 turns per hour times 30 is
  21,600 beats per hour. The fourth wheel at 60 turns per hour is the
  standing check.
- How do you check a train in the simulator? Load the example train,
  read each implied period against the canonical one, then swap a
  wheel for a spare with a different tooth count and watch the
  periods move.
- Which shortcuts mislead? A bigger wheel does not give more power:
  it gives more speed and less torque. More teeth is not always
  slower: teeth on the driving wheel speed the pinion up, teeth on
  the driven gear slow it down. Both follow from the same division.

**Sources:**

- A practical course in horology (horology textbook): turns of a
  pinion from teeth divided by leaves, and counting the beats of a
  train. https://myretrowatches.co.uk/wp-content/uploads/2025/03/A-practical-course-in-horology-.pdf
- Décalibre, The gear train (horology course): wheel, pinion and arbor;
  direction reversal at each mesh; speed gained against torque lost.
  https://decalibre.com/mouvement/train-engrenages?lang=en
- Décalibre, Gear ratios and frequency (horology course): calculating
  turns per hour from the centre wheel; beats per hour from escape
  wheel turns; the fourth wheel check at 60 turns per hour.
  https://decalibre.com/labo/rapports-engrenages?lang=en
- University of California San Diego, MAE 3 gear ratios (engineering
  reference): power conserved except for losses, so torque and speed
  trade against each other. https://mae3.eng.ucsd.edu/machine-design/gear-ratios
- BBC Bitesize, How gears transmit motion (engineering reference):
  an idler gear changes direction without changing the ratio.
  https://www.bbc.co.uk/bitesize/topics/znsks82/articles/zqgdywx

**Numbers provenance:** every tooth count above is the canonical
train in `src/data/parts.ts` and the linked part pages (barrel great
wheel 84, centre pinion 12 and wheel 80, third pinion 10 and wheel 60,
fourth pinion 8 and wheel 120, escape pinion 10 and wheel 15). No
count is taken from an outside example train.

## 15. Sandbox rename (added 2026-12-28, simulator refactor plan Phase 2)

The standalone simulator page is renamed **Sandbox**: it is the free
play surface (place parts, mesh, run), distinct from the embedded
working models inside learning pages. Strings changed in code, under
this amendment (copy first, code second):

- Header nav item: **Sandbox** (was Simulation), link `/sandbox`.
- Sandbox page: title **Sandbox | Clockwork**, H1 **Sandbox**. Meta
  description unchanged: "Place the parts, mesh the gears, and watch
  the escapement tick. Learn how a watch movement works."
- Landing primary CTA: **Enter the sandbox** (was "Enter the
  simulator"), link `/sandbox`. Secondary example-train CTA unchanged
  except link `/sandbox?train=example`.
- 404 link: **Sandbox**, link `/sandbox`.
- Search index: entry title **Sandbox**, href `/sandbox`, snippet
  "Build a watch, piece by piece, in the interactive movement
  sandbox." Home entry snippet ends "and the sandbox."
- Sandbox noscript line: "The sandbox needs JavaScript. The Learn
  pages do not."
- Route: `/sandbox` is canonical; `/simulator` remains an alias
  serving the identical page so every existing deep link (including
  `?train=example`, `?part=`, `?speed=`, `?focus=`) keeps working.
  The sitemap emits `/sandbox` only.

Unchanged in this phase: app-internal runtime copy in the sandbox
(captions, help overlay, WebGL fallback and loading lines in §5/§7),
all part-page "In the simulator" sections and TRY_IT labels (those
are amended with the tutorial-coverage phase of the same plan, when
embedded models land on the part pages themselves).

## 16. Sandbox tutorial coverage (added 2026-12-28, simulator refactor plan Phase 3)

The sandbox loses its proactive teaching tips (onboarding beats,
tier-1 placement captions, milestone narration) once the mechanics
below are taught in the learning content. At-action diagnostic
captions (locked loop, missing link, coupling broken, plate full,
tab hidden) and the `?` help overlay stay in the sandbox: they are
feedback at the moment of action, not a tutorial. Strings:

**Guided overview panel — "Building in the sandbox":**

- Paragraph 1: "The sandbox opens on an empty plate. Add parts from
  the tray: drag one onto the plate, or select it and press Enter. A
  wheel meshes with a pinion when the teeth are the same size and the
  pitch circles meet at the right distance. The escape wheel, pallet
  fork and balance couple when both escapement distances are right:
  each reach ring turns green when its distance is within tolerance.
  Press Play to run the train. Study speed runs ten times slower
  than real time, Slow three times slower, and Real time keeps watch
  pace. Fit view shows the whole plate, and Ctrl+Z undoes the last
  change."
- Paragraph 2: "If the train will not run, the sandbox names the
  first missing link in power order, from barrel to escape pinion,
  then fork and balance. A loop of gears that asks for two speeds at
  once locks: remove one link in the red loop to free it. Removing
  the balance while the fork is engaged leaves the train locked at
  the pallets. The plate holds 64 parts, and two shafts cannot sit
  in one place."
- Paragraph 3: "Green and brighter means a distance is in tolerance.
  A lit path means power is flowing. Your build lives in this tab:
  refresh and it clears, and Learn pages open in a new tab so the
  build survives. Hiding the tab pauses the movement, and it does
  not resume on its own. Press ? in the sandbox for the keyboard
  shortcuts: Space plays or pauses, the arrow keys nudge the
  selected part, Delete sends it back to the tray, F fits the plate,
  and Esc deselects."

**Panel closing link:** "Open the sandbox" (link `/sandbox`).

**Part page "In the simulator" additions:**

- Going train: "Close a loop of gears and it locks itself: remove
  one link in the red loop to free it."
- Balance wheel: "Take the balance away while the fork is engaged
  and the train locks at the pallets."

**Try-it labels:** "Open the {part} in the sandbox" (was "…in the
simulator"), including the "Open bridges and cocks…" variant. The
going-train label is unchanged ("Load the example train and watch it
count"). Sandbox-bound links are otherwise unchanged in Phase 3;
embedded models on the part pages arrive in Phase 4.

## 17. Embedded working models (added 2026-12-28, simulator refactor plan Phase 4)

Learning pages gain an embedded, view-only working model of the
movement (the sandbox module in isolated configuration: example-train
placements framed on the page's part, minimal transport, no sound, no
tray/inspector/captions). It lazy-loads when scrolled near, pauses
offscreen, and never autoplays sound or motion under reduced motion.
Strings:

- Section heading on part/guided/guide/type pages: **Working model**.
- Embed region label: **Working model**.
- Placeholder line (shown before load, and without JavaScript):
  "A working model of this part loads here when you scroll to it."
- Load button (reduced-motion or manual load): **Load the working
  model**.
- The sandbox-bound Try-it links stay as amended in §16; the embed
  sits directly above the Try-it panel on part and guided pages.

### 17.1 Prediction exercises (added 2026-12-29, checked understanding plan Stage 2)

Selected embeds gain one optional prediction prompt attached to the
working model. The prompt pattern is fixed:

- **Eyebrow:** "Prediction"
- **Question:** one plain sentence, shown as the group legend, naming
  the wheel or count the model is about to show.
- **Choices:** exactly two, as real radio inputs in a fieldset. The
  first choice is the common first guess; the second is the other
  plausible answer. Choice labels are short noun phrases ("Once",
  "Seven times", "30 beats").
- **Helper line:** "Choose an answer, then run the model. You can skip
  this and run the model straight away." Choosing is never required:
  the model stays paused until Play is pressed, and Play works with
  no choice made.
- **Outcome line (chosen answer was the other one):** "Most people
  guess {first choice, lower case} first. Look at the {part}: {fact}."
  The miss is treated as information, never as failure. Correct-choice
  outcomes state the same fact without the first sentence. There is no
  score, streak or failure wording anywhere.
- **Reveal:** the outcome line appears only after a choice has been
  made and the model has been run. With no choice it never appears.
  The standalone Sandbox has no prediction prompts.

Every number below comes from `src/data/parts.ts`, the part pages or
the gear ratios guide. No new facts are introduced.

**Gear ratios guide (`gear-ratios`, whole-train embed):**
- **Question:** The barrel turns once. How many times does the escape
  wheel turn in the same time?
- **Choices:** Once / 5,040 times
- **Outcome (5,040 times):** 5,040 times. The four stages multiply
  together: 7 × 8 × 7.5 × 12 = 5,040.
- **Outcome (Once):** Most people guess once first. Look at the escape
  wheel: 5,040 turns. The four stages multiply together:
  7 × 8 × 7.5 × 12 = 5,040.

**Guided step `centre-wheel`:**
- **Question:** The barrel turns once. How many times does the centre
  wheel turn?
- **Choices:** Once / Seven times
- **Outcome (Seven times):** Seven times. The great wheel has 84 teeth
  and the centre pinion has 12 leaves: 84 ÷ 12 = 7.
- **Outcome (Once):** Most people guess once first. Look at the centre
  wheel: seven turns. The great wheel has 84 teeth and the pinion has
  12 leaves: 84 ÷ 12 = 7.

**Guided step `third-wheel`:**
- **Question:** The centre wheel turns once. How many times does the
  third wheel turn?
- **Choices:** Once / Eight times
- **Outcome (Eight times):** Eight times. The centre wheel has 80
  teeth and the third pinion has 10 leaves: 80 ÷ 10 = 8.
- **Outcome (Once):** Most people guess once first. Look at the third
  wheel: eight turns. The centre wheel has 80 teeth and the third
  pinion has 10 leaves: 80 ÷ 10 = 8.

**Guided step `fourth-wheel`:**
- **Question:** The centre wheel turns once an hour. How many times
  does the fourth wheel turn in that hour?
- **Choices:** Once / 60 times
- **Outcome (60 times):** 60 times. Centre to third multiplies by 8,
  and third to fourth by 7.5: 8 × 7.5 = 60. That is one turn a minute.
- **Outcome (Once):** Most people guess once first. Look at the fourth
  wheel: 60 turns in the hour. Centre to third multiplies by 8, and
  third to fourth by 7.5: 8 × 7.5 = 60.

**Guided step `escape-wheel`:**
- **Question:** The escape wheel has 15 teeth and advances half a
  tooth per beat. How many beats make one full turn?
- **Choices:** 15 beats / 30 beats
- **Outcome (30 beats):** 30 beats. Each tooth accounts for two beats,
  so one turn is 15 × 2 = 30 beats.
- **Outcome (15 beats):** Most people guess 15 first. Look at the
  escape wheel stepping: 30 beats. Each tooth accounts for two beats,
  so one turn is 15 × 2 = 30 beats.

**Guided step `balance-wheel`:**
- **Question:** The balance makes 3 oscillations a second. How many
  beats is that each second?
- **Choices:** 3 beats / 6 beats
- **Outcome (6 beats):** 6 beats. This page's numbers give 21,600
  beats an hour, and 21,600 ÷ 3,600 = 6 beats a second.
- **Outcome (3 beats):** Most people guess 3 first. Look at the
  balance and the escape wheel together: 6 beats a second. 21,600
  beats an hour is 21,600 ÷ 3,600 = 6 beats a second.

*End of copy document. Audit: `2026-12-25-timepiece-copy-audit.md` (find-skills: ux-writing + antislop-copywriting via `skills use`).*
## 18. Standards and certifications page (pinned 2026-12-28)

Transcribed verbatim as shipped before the overhaul (`src/pages/learn/standards.astro` page text and `STANDARD_ENTRIES`/`STANDARD_GROUPS` in `src/data/learn.ts`). The overhaul (§5.2 of the plan) migrates this text: the dive panel becomes a short normative summary linking to §19, entries gain related links, and the closing panel gains a fifth question. Wording below is the pinned source for that migration.

**Page title:** Standards and certifications: what the markings mean
**Meta description:** What ISO 6425, ISO 22810, COSC, Swiss Made and the Geneva Seal actually require, what each one judges, and why a dive watch style is not yet a divers' watch.

**Eyebrow:** Learn  
**H1:** Standards and certifications

**Lead paragraph 1:** A standard is a written specification. A certification is an independent check that one watch or movement met it. A law, such as the Swiss rules for the words Swiss Made, governs a marking by origin. The three are different things, and a marketing label is none of them.

**Lead paragraph 2 (trimmed to one sentence in the overhaul):** Each entry below says what it applies to and what it requires.

### Dive panel as shipped (moves to §19; short pointer stays)

**Heading:** What makes a watch a dive watch

A round case, a rotating bezel and a large metres figure do not make a divers' watch. Under ISO 6425:2018, a watch qualifies only if it was designed for diving to at least 100 m, can be read in total darkness, gives the diver a secured way to time the dive, and passes the standard's tests for water pressure, temperature shock, salt spray, shock and magnetism. Every watch in production is pressure tested at 125% of its rated depth.

- **A 200 m figure alone is not enough.** ISO 22810 covers the water resistance marking on ordinary watches. It does not test dive timing, legibility in darkness, salt spray or strap strength.
- **Look for the marking.** A watch built to ISO 6425 is marked DIVER'S WATCH followed by its depth in metres, or DIVER'S followed by the depth.
- **Ask what was tested, and by whom.** Some makers state ISO 6425 compliance for a model without independent certification. That is a claim about the design, not a certificate for your watch.

Source: ISO 6425:2018 catalogue page, https://www.iso.org/standard/66517.html

### Entries as shipped

#### iso-6425 (Standard)

- **Name:** ISO 6425:2018, divers' watches
- **Applies to:** A whole watch sold for diving with breathing apparatus.
- **Summary:** This is the standard behind the words divers' watch. Water resistance is only one part of it. The watch must also let a diver read elapsed dive time and the time itself in total darkness, and keep working after cold, salt water, knocks and magnetic fields.
- **Source:** ISO 6425:2018 catalogue page, https://www.iso.org/standard/66517.html
- **Requirements:**
  - Designed for diving to at least 100 m.
  - A secured diving time indicator, protected against accidental rotation or handling. A rotating bezel must show a scale to 60 minutes with clear markings every 5 minutes.
  - Luminous elements on the elements needed to read the time, and a running indication visible in total darkness.
  - Every watch is pressure tested in production at 125% of its rated depth. Other checks, such as magnetism, temperature cycling, shock and salt spray, are type tests on the design.
  - Resistance to magnetism under ISO 764, to thermal shock, to a salt spray test, and to shock under ISO 1413. The strap or bracelet attachment is strength tested.
  - Marking follows the form DIVER\
  - S followed by the depth.

#### iso-22810 (Standard)

- **Name:** ISO 22810:2010, water-resistant watches
- **Applies to:** The water resistance marking on any watch that is not a divers' watch under ISO 6425.
- **Summary:** ISO 22810 replaced ISO 2281:1990 in 2010. It sets the requirements and test methods for verifying water resistance, and the marking a maker may apply. It leaves production testing to the maker, within their own expertise, and specifies the tests to use if a claim is disputed. So a metres figure on a case is a laboratory pressure figure for a new, stationary watch, not a promise about a depth you can swim to.
- **Source:** ISO 22810:2010 catalogue page, https://www.iso.org/standard/45334.html
- **Requirements:**
  - Pass criterion: no condensation on the inside of the crystal after the specified tests.
  - Water overpressure test to at least 2 bar held for 10 minutes when no higher figure is marked. A higher marked figure means a higher test pressure.
  - Further tests cover immersion, thermal shock and air overpressure, with methods for a dispute.
  - The maker states which activities a given watch is suitable for. The standard itself does not assign uses to figures such as 30 m or 50 m.

#### iso-3159 (Standard)

- **Name:** ISO 3159:2009, wrist chronometers
- **Applies to:** The definition of the word chronometer for a wristwatch with a spring balance.
- **Summary:** ISO 3159 defines what a wrist chronometer is, its categories, its test programme and its minimum requirements. On its own it certifies nothing. Certification bodies, COSC in Switzerland, test against it.
- **Source:** ISO 3159:2009 catalogue page, https://www.iso.org/standard/54804.html
- **Requirements:**
  - Rate limits, positions and temperatures for the acceptance test are set by the standard.
  - The current edition is the second edition, published in 2009. It replaced the 1976 edition.

#### cosc (Certification)

- **Name:** COSC Chronometer Certified
- **Applies to:** Usually a bare movement, before it is cased up. A finished watch can behave differently.
- **Summary:** The Contrôle officiel suisse des chronomètres has certified movements against ISO 3159 since 1976. Each certified movement carries a number and a certificate. COSC also offers a newer Excellence level, tested on the finished watch in conditions closer to wear.
- **Source:** COSC certifications page, https://www.cosc.swiss/cosc-certifications
- **Requirements:**
  - Chronometer Certified: average rate between −4 and +6 seconds a day.
  - Tested in 5 positions and at 3 temperatures: 8°C, 23°C and 38°C, over about two weeks of measurements.
  - Excellence Chronometer Certified: between −2 and +4 seconds a day on the finished watch, in 6 semi-dynamic positions, with magnetic resistance tested at 200 gauss and the stated power reserve checked.

#### iso-764 (Standard)

- **Name:** ISO 764:2002, magnetic-resistant watches
- **Applies to:** The whole watch, exposed to a defined magnetic field.
- **Summary:** ISO 764 sets the minimum requirement for a watch to be called magnetic resistant. It is a modest field by modern standards. Watches that pass a far stronger field usually say so separately, with their own figure.
- **Source:** ISO 764:2002 catalogue page, https://www.iso.org/standard/23033.html
- **Requirements:**
  - Exposed three times to a direct current magnetic field of 4,800 A/m, about 60 gauss.
  - The rate after exposure must stay within ±30 seconds a day of the rate before it.

#### iso-1413 (Standard)

- **Name:** ISO 1413:2016, shock-resistant wrist watches
- **Applies to:** The whole watch, struck and dropped under set conditions.
- **Summary:** ISO 1413:2016 specifies the minimum requirements and the test method for a watch to be called shock resistant. ISO 6425 relies on it for the shock part of a divers' watch test.
- **Source:** ISO 1413:2016 catalogue page, https://www.iso.org/standard/62753.html
- **Requirements:**
  - Set impacts to the case side and to the crystal, delivered by a swinging hammer of set mass and speed.
  - A free fall test onto a hard horizontal surface.
  - The watch must keep time within the limits the standard sets after these shocks.

#### swiss-made (Law)

- **Name:** Swiss Made
- **Applies to:** A claim of origin, judged on the watch as a whole. It is not a precision test.
- **Summary:** The words Swiss or Switzerland on a watch are governed by a Swiss federal ordinance, first issued in 1971 and tightened with effect from 2017. It sets where development, casing up and final inspection happen, and where the money is spent.
- **Source:** Swiss federal ordinance SR 232.119 (Fedlex), https://www.fedlex.admin.ch/eli/cc/1971/1908_1915_1915/en
- **Requirements:**
  - Technical development of the watch as a whole is carried out in Switzerland.
  - Its movement is Swiss, it is cased up in Switzerland, and the manufacturer inspects the finished watch in Switzerland.
  - At least 60% of manufacturing costs are incurred in Switzerland.
  - A Swiss movement must also be assembled and inspected in Switzerland, meet the 60% cost rule, and have Swiss-made constituent parts worth at least 50% of the value of all its parts, assembly excluded.

#### geneva-seal (Certification)

- **Name:** Poinçon de Genève (Geneva Seal)
- **Applies to:** A finished watch whose movement was made, assembled and regulated in the canton of Geneva. The hallmark dates to 1886.
- **Summary:** A voluntary, cantonal certification. It covers where the watch was finished, how the movement is finished, and how the finished watch performs. Precision is tested on the cased watch, not on a bare movement.
- **Source:** Poinçon de Genève, performance criteria, https://www.poincondegeneve.ch/en/performance
- **Requirements:**
  - Assembled, adjusted, cased up and inspected in the canton of Geneva, with strict finishing criteria for every movement component, visible or hidden.
  - Accuracy: tested for seven days under simulated wearing conditions. Total rate deviation must not exceed one minute over that period, or the maker\
  - ,
      

#### metas (Certification)

- **Name:** METAS Master Chronometer
- **Applies to:** A finished watch and its movement, tested separately and together.
- **Summary:** Introduced by Omega with the Swiss Federal Institute of Metrology (METAS) in 2015, and used by Omega for most of its mechanical watches. It goes beyond a COSC movement test by testing the cased watch, including resistance to strong magnetic fields.
- **Source:** Omega, the Master Chronometer certification, https://www.omegawatches.com/en-us/world-of-omega/watchmaking/the-master-chronometer-certification/
- **Requirements:**
  - Eight tests over 10 days, covering accuracy, water resistance, power reserve and temperature fluctuation.
  - Magnetic resistance tested to 15,000 gauss, about 250 times the field in ISO 764.
  - Accuracy criteria tighter than the COSC movement limits, applied to the watch as worn.

### Groups as shipped

- **In the water:** Two different standards. One is about a pressure figure. The other is about a tool for diving. (iso-22810, iso-6425)
- **Keeping time:** A standard defines the word chronometer. A certification body checks one movement, or one watch, against it. (iso-3159, cosc, metas)
- **Knocks and magnets:** Small standards with narrow jobs. Each one says what field or what blow a watch survived, and what still had to hold afterwards. (iso-764, iso-1413)
- **Where it was made, and how well it was finished:** Origin is a matter of law in Switzerland. Finishing and provenance can also be certified, voluntarily. (swiss-made, geneva-seal)

### Closing panel as shipped

**Heading:** Reading a claim, in four questions (five in the overhaul)

1. **Is it a standard, a certification or a law?** ISO 6425 and ISO 22810 are standards. COSC, the Geneva Seal and METAS are certifications. Swiss Made is a legal marking. Only a certification means an outside body tested this watch or movement.
2. **What was judged?** A bare movement, a finished watch, or where the watch was made. A movement that gained 4 seconds a day on the test bench can behave differently on a wrist.
3. **Who ran the test?** ISO 22810 leaves production testing to the maker. ISO 6425 requires every divers' watch to be pressure tested in production, and type tests the design. COSC testing is independent.
4. **Which edition, and what figure?** Standards are revised. ISO 22810 replaced ISO 2281 in 2010, and ISO 1413 is in its 2016 edition. A metres figure is a laboratory pressure for a new watch, not a depth of water over your wrist.
5. **Is it a type, or a style?** A round case and a rotating bezel on a watch that is not built to ISO 6425 is a style. Types of watch by function (§19) explains what each type was designed to do.

**CTA row as shipped:** Read the timeline (/learn/timeline/), Back to Learn (/learn/).

**CTA row in the overhaul:** What makes a watch a dive watch (/learn/watch-types/dive-watches/), Read the timeline (/learn/timeline/), Back to Learn (/learn/).

### Category subpages (added 2026-12-29)

The four groups above become categories. The headings, intros and entry
order are the shipped groups verbatim; no entry is reworded and no new
factual claim is added. Each category gets a slug and a one-line scope for
its hub card. Scopes are labels built from the entry names and the shipped
intros only.

| Heading (verbatim) | Slug | Route | Card scope (one line) | Entries (in order) |
|---|---|---|---|---|
| In the water | `in-the-water` | `/learn/standards/in-the-water/` | Water-resistance markings, and the standard for a divers' watch. | iso-22810, iso-6425 |
| Keeping time | `keeping-time` | `/learn/standards/keeping-time/` | The chronometer definition, and the certifications that test against it. | iso-3159, cosc, metas |
| Knocks and magnets | `knocks-and-magnets` | `/learn/standards/knocks-and-magnets/` | Shock resistance and magnetic resistance. | iso-764, iso-1413 |
| Where it was made, and how well it was finished | `where-it-was-made` | `/learn/standards/where-it-was-made/` | Swiss Made by law, and the Geneva Seal as a voluntary certification. | swiss-made, geneva-seal |

Keep these four and do not split "In the water" into water resistance and
diving watches: each half would hold one entry, and the shipped intro
already teaches the contrast between the two.

**Hub (`/learn/standards/`), in order:**

- Eyebrow: Learn. H1: Standards and certifications. Title and meta
  description unchanged from above.
- Lead paragraph 1: verbatim above.
- Lead paragraph 2, adjusted only for the moved entries: "Each entry says
  what it applies to, what it requires, and carries its source."
- Dive panel: verbatim as shipped on the hub (short form, linking to
  `/learn/watch-types/#dive-watches`).
- Category cards, one per category in the table order: heading, card scope,
  and entry count ("2 entries", "3 entries"). The whole card is one link to
  the category route; its accessible name is the heading plus scope.
- Reading-a-claim panel: verbatim above (five questions).
- CTA row: verbatim overhaul row above.

**Category page, in order:**

- Eyebrow link: "Standards and certifications" → `/learn/standards/`.
- H1: the category heading verbatim. Its `id` is `group-<slugified
  heading>`, the id the hub index chips used before the split, so
  `/learn/standards/in-the-water/#group-in-the-water` style links resolve.
- Lead: the shipped group intro verbatim.
- Entries: each entry rendered as before (kind label, name, applies-to,
  summary, requirements, source, related links), with the entry name as
  `h2` and its `id` unchanged (`entry-<id>`).
- CTA row: "Standards and certifications" (`/learn/standards/`),
  "Back to Learn" (`/learn/`).
- Title pattern: `<Heading> | Standards and certifications | Clockwork`.
  Meta description: the shipped intro verbatim.

**Link migration (old hub anchor → new location):**

- `iso-6425`, `iso-22810` → `/learn/standards/in-the-water/#entry-<id>`
- `iso-3159`, `cosc`, `metas` → `/learn/standards/keeping-time/#entry-<id>`
- `iso-764`, `iso-1413` → `/learn/standards/knocks-and-magnets/#entry-<id>`
- `swiss-made`, `geneva-seal` → `/learn/standards/where-it-was-made/#entry-<id>`

Every internal emitter is updated to the new form: the search index,
`STANDARD_ENTRIES` related links (same-page links stay `#entry-<id>`;
cross-category links use the full category URL), the watch-types dive
entry (§19), and this spec. For links already shared outside the site, the
hub carries a small script generated from the same data: if the fragment
is a known `entry-<id>` or `group-<slugified heading>`, the hub replaces
itself with the category URL plus the same fragment. Unknown fragments
stay on the hub.

**Search index:** hub entry unchanged. Each standard entry keeps group
"Standards and certifications" (the existing pattern) and points at its
new category URL above.

**Extensibility (data only):** adding a category is one `STANDARD_GROUPS`
row (`slug`, `heading`, `scope`, `intro`, `ids`); hub cards, the category
route, sitemap paths, search hrefs and the hub redirect are all generated
from `STANDARD_GROUPS` and `STANDARD_ENTRIES`. Adding an entry is one
`STANDARD_ENTRIES` row plus its id in a group.

## 19. Types of watch by function (added 2026-12-28)

The new page at `/learn/watch-types/`, organised by what a watch was
designed to do. This section is distinct from section 10 (types of
timekeeping device, organised by regulator at `/learn/types/`).

**Sub-pages (added 2026-12-29):** the hub at `/learn/watch-types/` is an
icon-tile grid (existing lead and closing note above; each tile shows the
type name and its standfirst's first sentence as the one-line essence, and
keeps `id="<slug>"` so legacy `/learn/watch-types/#<slug>` links land on
the tile). Each type has its own page at `/learn/watch-types/<slug>/`
carrying sections 19.1-19.5 verbatim, with prev/next links in the
index-chip order below. Internal links to a type point at its sub-page,
not the hub fragment. Adding a type is one content file (plus an optional
`icon` glyph name); hub grid, sitemap, search index and prev/next derive
from `WATCH_TYPES_ORDER` and the `watchTypes` collection.

**Page title:** Types of watch by function | Clockwork
**Meta description:** What makes a dive watch a dive watch, what a GMT watch is for, and why the Reverso flips: five watch types by function.
**Eyebrow:** Learn
**H1:** Watch types, by function

**Lead:** These pages are organised by what a watch was designed to do: dive, show a second time zone, time an interval, be read at a glance in a cockpit or a trench, or flip its case over to protect the glass. For timekeeping devices organised by the regulator that keeps count, from sundials to atomic clocks, see Types of timekeeping device (/learn/types/).

This sentence is mirrored on the types hub: For watches organised by what they do, dive, GMT, chronograph, see Types of watch by function (/learn/watch-types/).

**Learn hub row (Ways to learn, after Timeline, before Types of timekeeping device):**
- **Title:** Types of watch by function
- **Body:** What makes a dive watch a dive watch, what a GMT is for, and why the Reverso flips.
- **Link:** Types of watch by function

**Learn dropdown entry (after Notable timepieces, before Standards and certifications):**
- **Label:** Types of watch by function
- **Sub:** Dive, GMT, chronograph, pilot and field, reversible

**Index-chip order:** Dive watches, GMT and dual-time watches, Chronographs, Pilot and field watches, Reversible watches (the Reverso).

**Closing note:** Where a claim is a maker's own, the entry says so. Image credits appear under each photograph.

### 19.1 Dive watches (`dive-watches`)

**Standfirst:** A tool for diving with breathing apparatus: readable in total darkness, with a secured way to time the dive, and tested far beyond a water-resistance figure.

**Defining characteristics:**
- Designed for diving to at least 100 m with breathing apparatus, under ISO 6425:2018. See Standards and certifications (/learn/standards/in-the-water/#entry-iso-6425) for the test programme.
- A secured elapsed-time indicator, usually a rotating bezel with a scale to 60 minutes and clear markings every 5 minutes, protected against accidental rotation or handling.
- The time, and a running indication, legible in total darkness.
- Every watch pressure tested in production at 125% of its rated depth. Magnetism (ISO 764), thermal shock, salt spray and shock (ISO 1413) are type tests on the design, and the strap attachment is strength tested.
- Marked DIVER'S WATCH followed by the rated depth in metres, or DIVER'S followed by the depth.

Water resistance alone does not make a dive watch. ISO 22810 covers the water-resistance marking on ordinary watches, and leaves production testing to the maker.

**Why it was designed:** After the Second World War, self-contained underwater breathing apparatus made timed dives common, and bottom time became a safety question a pocket watch could not answer underwater. Naval combat-diver units specified a wrist instrument that could be read in dark water and could time a dive without being knocked into reading less time than had passed.

**Common examples:**
- Blancpain Fifty Fathoms (1953). Blancpain presents it as the first modern diver's watch.
- Rolex Submariner (1953). Rolex presents it as the first divers' watch waterproof to 100 m.
- Omega Seamaster 300 (1957). Omega records that in 1957 it introduced its Professional line with the Speedmaster, the Seamaster 300 and the Railmaster.

The word "first" carries a qualifier in both 1953 claims, and earlier military frogman watches exist, so neither claim is stated here as fact.

**Facts:** ISO 6425:2018 is the governing standard. A depth figure alone is not enough.

**Sources:** ISO 6425:2018 catalogue page (official, https://www.iso.org/standard/66517.html) · ISO 22810:2010 catalogue page (official, https://www.iso.org/standard/45334.html) · Blancpain, Fifty Fathoms (official, https://landing.blancpain.com/there-is-eternity-in-every-blancpain/fifty-fathoms) · Omega Chronicle, 1957: three legends are born (official, https://www.omegawatches.com/chronicle/1957-three-legends-are-born) · Rolex history 1953 to 1967 (official, https://www.rolex.com/en-us/about-rolex/history/1953-1967)

**Image:** A Submariner reference 14060M from the mid 2000s, without a date window, showing the type. It is not a 1953 original. Photograph: Clyde94, CC BY-SA 4.0. The plan's first candidate (File:Rolex Submariner diving watch.jpg, CC BY 2.0) was rejected on visual check: a stock-site watermark is burned into the frame.

**Related:** ISO 6425:2018, divers' watches (/learn/standards/in-the-water/#entry-iso-6425) · Watch model: Submariner (/watches/rolex/submariner/) · Brand: Rolex (/brands/rolex/)

### 19.2 GMT and dual-time watches (`gmt`)

**Standfirst:** Two time zones at once: the local time on the main hands, and a second zone for home, or for the place you are flying from.

**Defining characteristics:**
- Simultaneous display of two time zones. Local time rides on the main hands, and a second zone is shown by a 24-hour hand against a 24-hour bezel, by a subdial, or by an aperture.
- Often a day and night cue for the second zone.
- A 24-hour hand is common but not required. The defining feature is the second zone, not the shape of the hand.
- "GMT" is the legacy name, from Greenwich Mean Time. Since 1972 the civil reference has been UTC, and watchmakers have kept the word GMT.

**Why it was designed:** Standardised time zones followed the railways and the telegraph: United States and Canadian railways adopted standard zones in 1883, and the International Meridian Conference of 1884 divided the day into 24 zones from Greenwich. Long-haul aviation then needed one shared reference time for flight plans, and aircrew crossing zones needed home time and local time at a glance.

**Common examples:**
- Rolex GMT-Master (launched in the mid-1950s). The Fondation de la Haute Horlogerie dates it to 1954, in partnership with Pan Am. Rolex presents 1955 as the year of Pan Am's watch.
- Heuer Twin-Time (1955), with a 12-hour second hand, according to the FHH encyclopedia.
- Omega Flightmaster (1969), the first chronograph with a GMT hand, according to the FHH encyclopedia.

**Facts:** GMT-Master launch dated 1954 by the FHH and 1955 by Rolex. Both dates are attributed above.

**Sources:** FHH encyclopedia, multiple time zones and GMT (reference, https://www.hautehorlogerie.org/en/watches-and-culture/watchmaking-knowledge/encyclopedia/multiple-time-zones-and-gmt) · Rolex, GMT-Master II, time zone to time zone (official, https://www.rolex.com/en-us/watches/gmt-master-ii/time-zone-to-time-zone)

**Image:** A later GMT-Master II with a black dial and 24-hour bezel, showing the type. It is not a mid-1950s original. Photograph: Håkan Dahlström, CC BY 2.0.

**Related:** Watch model: GMT-Master II (/watches/rolex/gmt-master-ii/) · Brand: Rolex (/brands/rolex/)

### 19.3 Chronographs (`chronographs`)

**Standfirst:** A watch that can time an interval on demand: start the hand, stop it, and send it back to zero.

**Defining characteristics:**
- Time of day, plus a mechanism whose hand can be started, stopped and returned to zero on demand to measure an elapsed duration.
- Usually one or more sub-counters, commonly a 30-minute register and a 12-hour register.
- Strictly, the FHH notes, this mechanism is a chronoscope. Chronograph is the name watches carry.

**Why it was designed:** Short intervals had to be measured on demand. Astronomy came first, with Louis Moinet's compteur de tierces built for astronomical calculation. Horse-racing timing and then industry and sport followed. "First" has three layers here and they are kept separate: the earliest known instrument (Moinet, 1816, a maker-supported claim), the first marketed chronograph (Nicolas Rieussec's patented racing chronograph, from 1821 and 1822), and the first chronograph wristwatch movement (Longines calibre 13.33Z, 1913, an attributed claim).

**Common examples:**
- Longines calibre 13.33Z wristwatch (1913), presented as the first chronograph wristwatch movement. Attributed claim.
- Breitling Navitimer (1952), created for the Aircraft Owners and Pilots Association as a pilot's flight-calculation chronograph. It was for association members only until its public release in late 1955.
- Omega Speedmaster CK 2915 (1957), a racing chronograph with a tachymeter bezel. Its story is told in Notable timepieces (/learn/timepieces/#omega-speedmaster).

**Facts:** Earliest instrument claimed: 1816. First marketed: 1821 and 1822. First wristwatch movement claimed: 1913.

**Sources:** FHH encyclopedia, chronograph (reference, https://www.hautehorlogerie.org/en/watches-and-culture/watchmaking-knowledge/encyclopedia/chronograph) · FHH encyclopedia, chronograph complications (reference, https://www.hautehorlogerie.org/en/watches-and-culture/watchmaking-knowledge/encyclopedia/chronograph-complications) · Louis Moinet, inventor of the chronograph (official, https://louismoinet.com/ateliers/louis-moinet/inventor-of-the-chronograph/) · Breitling, Navitimer (official, https://breitling.com/us-en/about/icons/navitimer) · Omega, Speedmaster iconic since 1957, the 1957 Broad Arrow (official, https://omegawatches.com/speedmaster-iconic-since-1957/watch/1957-broad-arrow)

**Image:** An Apollo-era Omega Speedmaster Professional, reference 145.012-67, showing the type. It is not Aldrin's own watch. Photograph: Shane Lin, CC BY-SA 2.0.

**Related:** Notable timepiece: Omega Speedmaster (/learn/timepieces/#omega-speedmaster) · Watch model: Speedmaster Professional (/watches/omega/speedmaster-professional/)

### 19.4 Pilot and field watches (`pilot-field`)

**Standfirst:** Built to be read at a glance: in a cockpit, in a trench, or with gloves on. There is no ISO definition. This is a type defined by use.

**Defining characteristics:**
- Legibility at a glance: a high-contrast dial with large luminous markers or numerals.
- Robustness, and a secure strap.
- Readable while wearing gloves.
- Two specification traditions share that core. The pilot or observer tradition is for navigation: large cases, a triangle marker, and later GMT, chronograph and flyback variants. The field or general-issue tradition is smaller, with hacking seconds for synchronisation, under specifications such as the United States "Watch, Wristlet, Waterproof" (W.W.W.) spec.

**Why it was designed:** In the First World War a pocket watch was impractical in a trench or a cockpit, where hands were on controls or on artillery timing. The wristlet watch answered that, and the Second World War standardised it: the United States Type A-11 navigation specification, and the German Beobachtungsuhr (B-Uhr) observer watches issued to aircrew.

**Common examples:**
- IWC Special Watch for Pilots, the Mark IX (1936). 1936 is the launch year as IWC presents it.
- Waltham Type A-11 (1942), a hacking navigation watch.
- Hamilton military wrist watch (from 1917). Hamilton's Khaki Field line continues it.

**Facts:** No ISO definition exists. The A-11's hacking seconds let several watches be set to the same second.

**Sources:** National WWII Museum, how America's wristwatch industry became a war casualty (museum, https://nationalww2museum.org/war/articles/war-time-how-americas-wristwatch-industry-became-war-casualty) · IWC, an 85-year legacy of pilot watches (official, https://www.iwc.com/us-en/journal/85-year-legacy-pilot-watches) · Hamilton, military heritage (official, https://hamiltonwatch.com/en-us/company/military-heritage)

**Image:** A Waltham Type A-11 Hack Navigational wristwatch, described by the uploader as a 1942 example, a United States military navigational (hack) watch. It does not illustrate the German pilot tradition. Photograph: Waltham International SA, CC BY-SA 3.0.

**Related:** Watch model: Type XX (/watches/breguet/type-xx/)

## 20. Mobile sandbox warning (added 2026-12-28)

Before the sandbox becomes interactive on a small screen, a warning
dialog says the sandbox works best on a larger screen and offers a
remembered way past it. The warning is progressive enhancement: it is
a native dialog opened only by script, the page markup and deep links
work without it, and Escape closes it without saving anything.

**Trigger rule:** the warning shows at load only when both parts hold:
(1) the viewport is narrow, at most 899px wide (the site's mobile
breakpoint; no user-agent sniffing, so a narrow desktop window also
counts), and (2) the arrival is internal, meaning a same-origin
referrer that is not the sandbox page itself, or the same tab session
already saw the warning (so a reload re-asks). A direct mobile visit
by typed URL in a fresh tab shows no warning. Desktop-width visits
never show it.

**Storage:** localStorage key `clockwork:sandbox-mobile-warning`.
Continuing with "Remember my choice" ticked stores `ignored` there
and the warning never shows again. Continuing unticked stores
nothing, so the next internal arrival asks again. Going back, or
pressing Escape, stores nothing either.

**Heading:** The sandbox works best on a larger screen

**Body:** The sandbox needs room for the plate, the part tray and the
controls. On a phone it can feel cramped, and dragging parts is
fiddly. A desktop or laptop gives you a much larger build area, with
room to see the whole movement.

**Checkbox label (ticked by default):** Remember my choice

**Checkbox helper:** If you leave this ticked, we will not show this
warning again on this device.

**Continue button, ticked:** Continue and remember my choice

**Continue button, unticked:** Continue to the sandbox

**Back button:** Back to previous page (returns to the referring
same-origin page, or to /learn/ when there is none)

### 19.5 Reversible watches (the Reverso) (`reversible`)

**Standfirst:** The case slides out of its carrier and flips completely over, dial against the wrist, so the back faces outward and the glass is protected.

**Defining characteristics:**
- A case that slides from its carrier and turns over completely, the dial against the wrist and the back of the case facing outward.
- The outward face is often engraved, or carries a second dial.
- The generic term is a reversible or swivelling case. Reverso is Jaeger-LeCoultre's model name, not a generic type name.

**Why it was designed:** Protection. In 1930, British officers playing polo in India challenged César de Trey to protect a watch glass during matches. Jacques-David LeCoultre partnered de Trey, René-Alfred Chauvot designed the sliding and swivelling case, and a patent was filed on 4 March 1931. The Reverso name was registered in November 1931. The full story is told in Notable timepieces (/learn/timepieces/#jaeger-lecoultre-reverso).

**Common examples:**
- Jaeger-LeCoultre Reverso (1931).
- Later Duoface variants (1990s onwards), with a second dial on the reverse.

**Facts:** Patent application filed 4 March 1931. Name registered November 1931.

**Sources:** Jaeger-LeCoultre press, the genesis of Reverso (official, https://press.jaeger-lecoultre.com/the-genesis-of-reverso) · Jaeger-LeCoultre, Reverso history (official, https://www.jaeger-lecoultre.com/us-en/jaeger-lecoultre-reverso-history)

**Image:** A later 2000s Jaeger-LeCoultre Reverso, not a 1931 original, showing the reversible rectangular case. Photograph: Clyde94, CC BY-SA 4.0.

**Related:** Notable timepiece: Jaeger-LeCoultre Reverso (/learn/timepieces/#jaeger-lecoultre-reverso) · Watch model: Reverso (/watches/jaeger-lecoultre/reverso/) · Brand: Jaeger-LeCoultre (/brands/jaeger-lecoultre/)

## 20. Part introduction pages (added 2026-12-28)

Route: `/learn/intro/<slug>/`, one page per slug in `READING_ORDER` (all 13 parts, including `going-train`). This sits beside `/learn/guided/<slug>/` (the guided steps) and does not collide with the part reference pages at `/learn/parts/<slug>/`, which stay the full reference. An introduction is read before the guided step for that part.

Each introduction carries two fields, pinned below. `overview` is one plain paragraph that restates only what the part content file (`src/content/parts/<slug>.md`) and the guided step already source. No new factual claim is added. `whyBeforeGuided` is one framing sentence that says why the introduction helps before the guided step, without adding facts. Sentence case, British English, no em dashes.

Page furniture, pinned for every introduction:

- Eyebrow: `Introduction · Step N of 13` (Silkscreen renders it caps-like; the text itself stays sentence case).
- H1: the part name, as on its reference page.
- Lead: the part `tier1` line.
- Sections, in order: `overview` under the heading `What it is`; `whyBeforeGuided` under the heading `Why read this first`; then `Where it sits`, derived from `READING_ORDER` neighbours, with links to the previous and next introductions where they exist.
- Primary action: a filled brass link to the guided step, labelled `Continue to step N: {guided title}`.
- Secondary action: a boxed link to the full reference page, labelled `Read the {part name} reference`.
- Breadcrumb: `Learn / Guided path / {part name} introduction`.

Discoverability, pinned:

- Guided step pages carry one restrained line above the article: `New to this part? Read its introduction`, linking to `/learn/intro/<slug>/`.
- Guided index cards carry a second, separate link under each step card: `Introduction to the {part name}`.
- Part reference pages carry, beside the guided step link: `Read the introduction to this part`.

### 20.1 Mainspring barrel (`mainspring-barrel`)

**Overview:** Inside the barrel is a long ribbon of spring steel, wound tight. As it slowly unwinds, it pushes the barrel around, about one turn in seven hours in this movement. The teeth on the outside of the barrel drive the small pinion of the centre wheel. Nothing drives the barrel in return.

**Why read this first:** The guided step starts by placing the barrel and meshing its great wheel with the centre pinion, so it helps to know first that the barrel only pushes and never gets pushed in return.

### 20.2 Centre wheel (`centre-wheel`)

**Overview:** The centre wheel is the first compound part. Its small pinion is driven by the barrel, and its large wheel sits on the same shaft, riveted together so they turn as one. Because the barrel has 84 teeth and the pinion has 12 leaves, the centre arbor turns seven times for each barrel turn. The minute hand sits on this shaft in a finished watch.

**Why read this first:** The guided step relies on the idea that a pinion and a wheel on one shaft turn together, and that pattern repeats at every later stage of the train.

### 20.3 Third wheel (`third-wheel`)

**Overview:** The third wheel does the same job as the centre wheel, one stage further on. Its pinion is driven by the centre wheel, and its own wheel drives the pinion of the fourth wheel. Nothing touches the dial from this shaft.

**Why read this first:** The guided step is short if the centre wheel stage is already clear, because the third wheel only repeats that job one stage further on.

### 20.4 Fourth wheel (`fourth-wheel`)

**Overview:** The fourth wheel turns exactly once a minute and carries the seconds hand in most movements. Its pinion is driven by the third wheel, and its large wheel drives the pinion of the escape wheel. This is the last multiplication before the escapement.

**Why read this first:** The guided step turns on the one-minute rate, so it helps to meet the wheel first as the last multiplication before the escapement takes over.

### 20.5 Going train (`going-train`)

**Overview:** The going train is the chain from barrel to escape wheel. Each stage multiplies speed by the ratio of a wheel and the next pinion, and the stages multiply together. A wristwatch needs a factor of roughly five thousand between the barrel and the escape wheel, and no single pair of gears can span that, so the work is shared across the stages.

**Why read this first:** The guided step for the going train is the one place that steps back and looks at the whole chain, so the four stages help to be named before their combined effect is worked through.

### 20.6 Escape wheel (`escape-wheel`)

**Overview:** The escape wheel is the last wheel in the train. It has fifteen hooked teeth and does not turn smoothly. It advances half a tooth per beat, rests locked against a pallet stone, then slips free. Its pinion is driven by the fourth wheel, and its teeth engage only the pallet fork.

**Why read this first:** The guided escapement steps assume it is already known that this wheel steps rather than turns smoothly, and locks between beats.

### 20.7 Pallet fork (`pallet-fork`)

**Overview:** The pallet fork is a small rocking lever with two ruby stones at one end and a forked slot at the other. The stones take turns catching and releasing the escape wheel teeth, and the slot receives a jewel on the balance staff. Banking pins limit its swing to about ten degrees in total.

**Why read this first:** The guided step follows the fork between the escape wheel and the balance, so it helps to know first that one stone holds the wheel while the other waits.

### 20.8 Balance wheel (`balance-wheel`)

**Overview:** The balance is a small wheel that swings back and forth, its period set by its own inertia against the hairspring stiffness. It is detached, so the escapement touches it only near the centre of each swing, for about a tenth of the time. The rest of the swing is free.

**Why read this first:** The guided step assumes the fork only touches the balance near the centre of each swing, and that free part of the swing is why the rate stays steady.

### 20.9 Hairspring (`hairspring`)

**Overview:** The hairspring is a fine flat spiral of spring steel. As the balance turns, its coils wind tighter in one direction and open in the other, which watchmakers call breathing. Its stiffness against the balance inertia is what fixes the beat rate. Its inner end is pinned to the balance staff and its outer end to a stud on the balance cock.

**Why read this first:** The guided step adds the hairspring to a balance that already swings, so it helps to know first that the spring is what sets the pace of that swing.

### 20.10 Bridges and cocks (`bridges-and-cocks`)

**Overview:** Bridges are plates that span the movement, each bearing a polished jewel hole over a pivot end. The arbors spin in those jewels. The balance cock is the bridge over the balance, carrying its top jewel and the hairspring stud. Nothing gears with a bridge.

**Why read this first:** The guided step looks at the frame from above, so it helps to know first that the bridges hold pivot ends in place and drive nothing themselves.

### 20.11 Mainplate and jewels (`mainplate-and-jewels`)

**Overview:** The mainplate is the foundation of the movement, a thick plate with wells and jewel bearings for the lower pivots. The gear train sits in it, bridges cap it from above, and every arbor lower pivot runs in its jewels. The plate itself never moves.

**Why read this first:** The guided step stands back at the foundation, so it helps to know first that every lower pivot runs in the mainplate while the plate itself never moves.

### 20.12 Dial (`dial`)

**Overview:** The dial hides the movement and presents the result, with twelve hours around its edge and the hands turning above it. It sits above the gear train, and it drives nothing. Almost everything in a watch exists to move the hands at the right rates.

**Why read this first:** The guided step reads the result on the dial, so it helps to know first that the dial shows the arithmetic of the train and contributes no power to it.

### 20.13 Hands (`hands`)

**Overview:** Hands are pushed onto tapered arbors. The minute hand sits on the centre wheel arbor and turns once an hour, and the seconds hand sits on the fourth wheel arbor and turns once a minute. Where a hand sits decides its rate.

**Why read this first:** The guided step puts each hand on its arbor, so it helps to know first that the rate comes from the arbor, not from the hand itself.

