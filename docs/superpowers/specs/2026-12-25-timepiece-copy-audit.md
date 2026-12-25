# Timepiece Simulator — Copy Audit (UX Writing + Anti-Slop)

Date: 2026-12-25
Target audited: `2026-12-25-timepiece-copy.md` (695 lines; line refs below are to that file)
References: design doc `2026-12-25-timepiece-simulator-design.md`; Audit 1 (horology);
Audit 3 §6.5 timeline.
Method: Skills applied via `npx skills use` criteria as briefed (ux-writing:
purposeful / concise / conversational / clear; antislop-copywriting: no invented
facts, no empty AI vocabulary or significance inflation, no weasel claims).
Nothing installed.

## Verdict: AD-FIX — do not ship this copy as-is

The voice is close and mostly human, and the canonical train arithmetic checks out.
But seven Tier-1 lines break the project's own ≤7-word gate, the timeline title
misstates its own span, the seconds hand is described both as sweeping and (in the
audits) stepping, two finishing features are presented as present that the design
defers, and the jewel count is unsupported and miscounted. Fix the BLOCKING list
below first; the POLISH list can ship in the same pass.

---

## Per-skill findings

### Skill 1 — UX writing

Passes: sentence case is held almost everywhere in app strings; no exclamation-led
state/error copy (the only `!` hits, L23–28, are the labelled *don't* examples);
digits are used for counts more often than not; the chunk-load error (L652–654) is
a model [what][why][do]; most buttons are imperative verb + object.

Fails: conciseness in captions (see P1 — four of five free-play prompts and most
Tier-2/3 and §6.4 state lines exceed 60 characters); the §9 claim that *all* error/state copy
follows [what][why][do] is false for most §6.4 lines (B12); several labels are not
imperative at all ("Home", "Help", "Sound off/on", L526–530); "Click a part" (L540)
contradicts the mouse/touch/keyboard promise two lines before it (L545).

### Skill 2 — Antislop copywriting

Passes: a full-text scan finds **none** of the banned empty vocabulary
(unlock-as-metaphor aside, B13) — no *elevate, delve, seamless, journey,
game-changer, cutting-edge, leverage* and no signposting openers ("Let's dive in",
"Honestly?") or chatbot closers. Specificity almost always comes from the audits.
It does not sound sterilised: "go round" (L251), "spared that worry" (L155) and
"That's rather the point of it" (L310) read human.

Residual AI-tells are cadence, not vocabulary: aphoristic fragment punches built on
an em dash ("Not the push — the landing", L313–314; "just counting", L249–250;
"That's how you'll know", L464–465), the slogan "The balance never lies; the wheels
just count wrong" reused verbatim three times (L204, L464, L629), filler intensifiers
("truly meet" L66, "really for" L424, "actually" L51/L116/L375), and one empty
evaluative claim ("work beautifully here", L88). Significance inflation appears
once, in the timeline title (B2), and once as an unsourced interpretive claim
("its arithmetic … is the invention", L245–247).

### Cross-cutting checks (brief questions 2, 3, 5, 6)

- **British English:** *centre, neighbours, off-centre* are consistently British and
  no US spellings were found. But the claimed evidence is hollow: *behaviour* and
  *labelled* occur only in the voice guide itself (L17, L692), never in any app
  string, and *organise* is listed then immediately disowned (L17) — see B14.
- **Tone/theme:** calm register, warm verbs and sentence case hold; no shouty caps
  in app copy. Exceptions are label/title-case creep (B15) and "fuel tank" (P9).
- **Terminology:** *arbor / shaft / staff* are used interchangeably for the same
  object (L449–450 in one breath); *meshed* is described both as teeth meeting
  (L66) and as a distance state; *locked* names four different mechanisms
  (L603, L613, L626, L631). See B11.
- **Numbers:** canonical arithmetic is correct throughout (84/12 = 7; 80/10 = 8;
  60/8 = 7.5; 120/10 = 12; 7 × 8 × 7.5 × 12 = 5,040; centre→escape 720:1 — all
  verified against Audit 1 §2.1). Style is not: ≈ spacing, spelled-vs-digit counts
  and range forms vary (P10, P11).
- **Facts:** timeline dates match Audit 3 §6.5 almost everywhere; exceptions are
  B2–B10 below.

---

## BLOCKING issues (wrong, off-theme, or untrue) — Before → After

### B1. Seven Tier-1 lines break the ≤7-word gate the doc itself mandates (L637–638; design §Captions)

Word counts: Centre 9 (L159), Going train 8 (L229), Escape wheel 8 (L256),
Pallet fork 9 (L283), Balance 8 (L318), Bridges 9 (L373), Hands 8 (L445).
The build gate fails on these as written.

- L159 Before: "One turn an hour — it carries the minute hand."
  After: "One turn an hour. Carries the minute hand."
- L229 Before: "Multiplies speed, barrel to escape, about five thousandfold."
  After: "Multiplies speed five-thousandfold, barrel to escape."
- L256 Before: "Fifteen club teeth — half a tooth a beat."
  After: "Fifteen club teeth. Half a tooth per beat."
- L283 Before: "Swings barely ten degrees — it cuts power into beats."
  After: "Barely ten degrees. Cuts power into beats."
- L318 Before: "Free for most of its swing — the heartbeat."
  After: "Free most of its swing — the heartbeat."
- L373 Before: "Hold the pivots in jewels — the frame's upper half."
  After: "Hold pivots in jewels. The frame's upper half."
- L445 Before: "Driven only when they sit on their arbor."
  After: "Driven when they sit on their arbor."

### B2. Timeline title misstates its span (L78, L471)

"Five hundred years" / "eleven dates": the eleven entries run from the late 13th
century (L476) to 2006 (L504) — roughly 730 years, and several entries are
centuries, not dates. Unsupported number; also contradicts the doc's own
"never invent facts" rule (L41).

- Before: "Five hundred years in eleven dates" / Title: "Timeline — five hundred years of keeping time"
  After: "Seven hundred years in eleven entries" / "Timeline — seven hundred years of keeping time"

### B3. Seconds hand: copy says "sweep", Audit 1 §2.2/C6 and Audit 3 §6.3 say it steps

L216 "watch it sweep", L457 "continuous sweep on their arbors". Audit 1: at
21,600 vph the seconds hand steps in ⅙ s jumps (a rigid coaxial hand cannot
sweep). The design chose a sweep for the sim, so copy must say which world it
means — currently it implies a real watch sweeps.

- L215–216 Before: "Put the seconds hand on this shaft and watch it sweep at whatever rate your ratios imply."
  After: "Put the seconds hand on this shaft. In a real watch it steps six times a second; here it sweeps, so give it a few seconds to show the rate."
- L456–457 Before: "Minute 1 rev/hour · seconds 1 rev/minute (canonical train, continuous sweep on their arbors)."
  After: "Minute 1 rev/hour · seconds 1 rev/minute (canonical train; here both sweep continuously — a real seconds hand at this beat rate steps)."

### B4. Finishing presented as shipped that the design defers

L403–404 presents perlage on the mainplate as present, and L303–305 the Incabloc
lyre spring "visible on this simulator's balance cock". Design Art direction
defers Côtes de Genève, perlage and the Incabloc-style spring to post-launch,
and L385 of this doc itself says "Finishing (post-launch)". Pick one truth.

- L403–404 Before: "On its surface, perlage — rows of overlapping polished circles — is both decoration and a finishing tell."
  After: "Its surface is finished with perlage in fine work — rows of overlapping polished circles (post-launch texture here)."
- L303–305 Before: "1934 — Incabloc patents its lyre-spring shock protection, visible on this simulator's balance cock (visual only here — no shocks are simulated)."
  After: "1934 — Incabloc patents its lyre-spring shock protection. You will not see it here: no shocks are simulated, and the spring itself is post-launch."

### B5. Bridges Tier-3 is false for a freely placed bridge (L395–396)

"Every jewel here sits exactly over a pivot below." True only for the example
train; the player can place a bridge anywhere. Also repeats the significance
cadence "Alignment is the whole craft."

- Before: "Every jewel here sits exactly over a pivot below. Alignment is the whole craft."
  After: "In a real movement every jewel sits over a pivot. Here, place it where it belongs — nothing stops you placing it wrong."

### B6. Jewel count is unsupported and miscounts categories (L410–411, L419–420)

"17 in a typical movement of this size" appears in neither audit. "17" counts
14 pivot bearings + 2 pallet stones + 1 impulse jewel, but L410 calls all 17
"jewel bearings at every pivot", and L419–420's "one per pivot, plus the
escapement's" cannot produce 17 as written.

- L410–411 Before: "None geared. Jewel bearings at every pivot (17 in a typical movement of this size — ours is illustrative)."
  After: "None geared. A jewel bearing at every pivot — ours is illustrative, not a count."
- L419–420 Before: "Seventeen jewels isn't a round number picked for luck — it's one per pivot, plus the escapement's."
  After: "Count the pivots and you count the jewel bearings. The pallet stones and impulse jewel are jewels too, but they are not bearings."

### B7. Help §5 contradicts the layer rule (L552–554)

"If a part lands on another layer, we'll move the tab for you." Design B6: parts
always land on their home layer; the tab auto-switches. A part never lands on
another layer. Also 178 characters as one help block.

- Before: "Parts live on one layer each and drop onto it. Switching layers only changes what you see — the watch keeps running. If a part lands on another layer, we'll move the tab for you."
  After: "Each part drops onto its own layer, and the tab follows it there. Switching layers changes only what you see — the watch keeps running."

### B8. Going-train mesh rule omits sub-plane overlap (L239–242)

"Any wheel may mesh any pinion of the same module at the right distance" drops
Audit 1 C1/C5's third condition (Y-overlap). As written it licenses meshes the
sim correctly refuses.

- Before: "Any wheel may mesh any pinion of the same module at the right distance — build the canonical chain, branch it, or close a loop and lock it."
  After: "A wheel meshes a pinion of the same module, at the right distance and height — build the canonical chain, branch it, or close a loop and lock it."

### B9. Two overgeneralised swap claims (L192–195, L203–204)

A different-tooth-count spare does not guarantee "everything still meshes and
runs" (module/distance/sub-plane may fail, periods may not move). "the fourth
wheel's minute drift" is ungrammatical for a non-watchmaker.

- L192–195 Before: "Swapping this wheel for a spare with a different tooth count is the easiest way to feel the train's arithmetic: everything still meshes and runs, but every shaft's period drifts."
  After: "Swap this wheel for a spare of the same module and size, with a different tooth count: it still meshes and runs, but the periods move. The inspector shows by how much."
- L203–204 Before: "Swap me for a spare and watch the fourth wheel's minute drift — the balance never lies; the wheels just count wrong."
  After: "Swap me for a spare. The train still runs, but the fourth wheel's minute hand will gain or lose."

### B10. Mobile variant contradicts the design's specified copy (L87–89 vs design §Constraints/§Website S13)

Design fixes the <900px CTA as "Best on desktop — Learn works anywhere".
This doc invents different copy and a different primary CTA.

- Before: "Best experienced on a desktop. The Learn pages work beautifully here, though — start there. Primary CTA becomes: Start with Learn"
  After: "Best on desktop — Learn works anywhere. Primary CTA becomes: Start with Learn"

### B11. Arbor / shaft / staff used interchangeably (e.g. L209–210, L449–450, L535)

Same object, three words, sometimes in one sentence ("centre shaft … this shaft"
vs "arbor" L447–451). The voice guide (L36–37) defines neither. A learner cannot
tell whether arbor and shaft differ.

- L449–450 Before: "Minute hand → centre arbor (one turn an hour). Seconds hand → fourth arbor (one turn a minute)."
  After (and apply the same choice — pick "arbor" in Learn, "shaft" only in inspector — throughout §3.4, §3.13, §5): "Minute hand → centre-wheel arbor (one turn an hour). Seconds hand → fourth-wheel arbor (one turn a minute)."
- Add to §0 Names: "Arbor means the shaft a wheel turns on. Staff means an arbor that carries a roller or hairspring. Use one word per part."

### B12. §9's error-pattern claim is false for most state copy (L690–691 vs §6.4)

"All error/state copy follows: [what happened]. [why]. [what to do]." Most §6.4
lines have no action ("Locked — the balance is missing; nothing is counting",
L603–604; "No barrel — nothing is pushing…", L607–608). Either fix the lines or
narrow the claim. Fixing the two highest-traffic lines:

- L603–604 Before: "Locked — the balance is missing; nothing is counting."
  After: "Locked at the pallets. The balance is missing, so nothing counts. Add the balance, or flick one into place."
- L607–608 Before: "No barrel — nothing is pushing. A balance on its own can't drive the train."
  After: "No barrel, so nothing is pushing. A balance on its own cannot drive the train. Drag in the barrel, or load the example train."

### B13. "Unlocked" milestone is the banned metaphor use (L574–575)

Mechanical *unlocking* (L266, L631) is exact horology and stays. The milestone
label is game-progression metaphor — the antislop sense of the word.

- Before: "Unlocked. Loops have to agree on one speed."
  After: "Free. Loops have to agree on one speed."

### B14. British-English claim cites words the app never uses (L17, L692)

*Behaviour* and *labelled* appear nowhere in app strings; *organise* is listed
then retracted in the same parenthesis. The claim as written is unfalsifiable
marketing inside a voice guide.

- L17 Before: "British English (*behaviour, labelled, organise* — actually used: *behaviour, labelled*)."
  After: "British English throughout — *centre, neighbours, off-centre* as used below."
- L692 Before: "British spelling throughout ("behaviour" in help if needed, "labelled");"
  After: "British spelling throughout (centre, neighbours, off-centre);"

### B15. "Load a running train" loads a paused train (L59, L60–61)

The CTA name promises motion; the microcopy immediately corrects it ("starts
paused"). The in-sim button already has the honest name (L529).

- L59 Before: "Secondary CTA: Load a running train"
  After: "Secondary CTA: Load the example train"

---

## POLISH issues — Before → After

### P1. Captions over 60 characters (UX-writing conciseness; UI lines only, not Learn longform)

Measured lengths: four of the five free-play prompts (61–72; L582 is 58 and passes),
Tier-2 L178 (85), L340 (72), Tier-3 L154 (102), L180 (121), L203 (116), L224 (108),
L249 (103), L251 (123), L276 (66), L278 (128), L313 (73), L342 (110), L368 (110),
L393 (98), L395 (79, see B5), L419 (98), L440 (105), L464 (83); onboarding L591/L593 (65);
state lines L598 (71), L601 (71), L607 (75, see B12), L611 (69), L613 (102),
L615 (67), L619 (92), L627 (153); empty-selection L540 (80); help L550 (100),
L552 (178, see B7), L557 (75); errors L648 (127), L652 (68), L656 (119), L660 (63).
44 quoted strings in total exceed 60 characters (incl. the duplicated L24/L568 line
and the OG alt at L675). Shorten the caption-class ones; help/error lines may run
longer but should still front-load.

- L579 Before: "Try this: waste a spare wheel — branch the train and see both sides run."
  After: "Try this: branch the train with a spare wheel."
- L580 Before: "Try this: slow right down and watch one tooth enter a pinion."
  After: "Try this: slow down. Watch one tooth enter a pinion."
- L581 Before: "Try this: flick the balance on its own, and watch it come to rest."
  After: "Try this: flick the balance. Watch it come to rest."
- L583 Before: "Try this: put the seconds hand on, then swap a wheel and watch it drift."
  After: "Try this: fit the seconds hand, swap a wheel, watch it drift."
- L627–629 Before: "The train runs, but your ratios are wrong: the centre wheel takes {implied} a turn, not {canonical}. The balance never lies; the wheels just count wrong."
  After: "It runs, but the ratios are wrong: centre wheel {implied} a turn, not {canonical}."

### P2. Slogan triplication and aphorism cadence (antislop)

Keep the sourced line once (L629, shortened above); vary the other two.

- L203–204: see B9 replacement (slogan removed).
- L464 Before: "Wrong ratios still run — the hands just lie about the time. That's how you'll know."
  After: "Wrong ratios still run. The hands show the wrong time — that is the tell."
- L313–314 Before: "The tooth landing after the drop is the tick. Not the push — the landing."
  After: "The tick is the tooth landing after the drop."
- L249–250 Before: "Each stage trades torque for speed. By the escape wheel, there's almost no torque left — just counting."
  After: "Each stage trades torque for speed. By the escape wheel there is almost none left."

### P3. Filler intensifiers and empty evaluation (antislop)

- L66 Before: "When teeth truly meet, they snap together and the power can cross."
  After: "When teeth meet at the right distance, they snap together."
- L88: see B10 replacement (removes "beautifully").
- L424 Before: "The face the train is really for."
  After: "The face the train is for." (Tier-1 count unchanged at 7→6 words; fine.)

### P4. Buttons/links that are not imperative verb + object (L526–530, L540, L651, L654)

- L529 Before: "Mute/Unmute ("Sound off"/"Sound on")"
  After: "Turn sound off / Turn sound on" (one button, label = next action; drop the Mute/Unmute alias)
- L530 Before: "· Fit view · Help · Load example train · Home."
  After: "· Fit view · Open help · Load example train · Go home."
- L540 Before: "Nothing selected. Click a part to see its numbers, or drag one in from the tray."
  After: "Nothing selected. Select a part to see its numbers, or drag one in from the tray."
- L654 Before: Button: "Try loading it again".
  After: Button: "Try again" — no, keep verb+object and name it: "Reload the movement".

### P5. Tray/tooltip jargon (clear for a non-watchmaker) (L516–524)

- L517–518 Before: "The train is still running underneath. Solo a layer to peek."
  After: "The train is still running underneath. Show only one layer to peek."
- L522–524 Before: ""{wheel}T wheel · {leaves} leaves pinion" — e.g. "80T wheel · 12 leaves pinion"; structural items show their layer: "Lives on Bridges"."
  After: ""{teeth}-tooth wheel · {leaves}-leaf pinion" — e.g. "80-tooth wheel · 12-leaf pinion"; structural items name their layer: "On the Bridges layer"." (Also fixes the reversed word order vs inspector L533.)

### P6. Errors: pattern gaps and duplicated remedy (L648–658)

WebGL body (L648–650) passes the pattern but its remedy ("start with the
barrel…") is copied from the Learn index and treats no cause. 404 body (L656–658)
duplicates its own link list in prose. Unknown-part caption (L655) has no action.

- L649–650 Before: "Your browser couldn't start the 3D view. The Learn pages work fine, though — start with the barrel, and follow the power along."
  After: "Your browser could not start the 3D view, so the movement cannot run here. The Learn pages still work — start there."
- L656–658 Before: "There's nothing here — perhaps it was never wound. Try the home page, the Learn index, or go straight to the simulator."
  After: "There's nothing at this address. Use the links below." (Links: Home · Learn · Simulator — unchanged.)
- L655 Before: caption "Unknown part — here's the tray."
  After: caption "Unknown part. Drag a part in from the tray."

### P7. History phrasing: overclaims and inconsistent retellings

- L271–272 Before: "The verge escapement, ancestor of all of these, appears in Europe's first mechanical clocks."
  After: "The verge escapement appears in Europe — the oldest known mechanical escapement."
- L245–247 Before: "its arithmetic — not any single wheel — is the invention."
  After: "no single wheel is the invention; the multiplying chain is." (Or delete the clause; Audit 3 dates no train invention.)
- L198–200 Before: "the third wheel is part of the multiplicative going train that develops with spring-driven watches from the 15th century on."
  After: "the third wheel belongs to the multiplicative going train. Historians do not date the train's layout, so we do not either."
- L459–461 Before: "(Daniel Quare is credited with a repeating watch patent in 1680)"
  After: "(Daniel Quare, who patented a repeating watch in 1680, is credited with bringing it to pocket watches)"
- L337–338 Before: "immune to magnetism, untouched by corrosion"
  After: "resistant to magnetism and corrosion" (matches Audit 3 §6.5; L504–505 "unbothered by corrosion" → same wording)
- L363–365 guard-pin present tense reads as sim behaviour; Before: "If the watch is knocked while the jewel is out of the slot, the roller's solid rim stops the pin"
  After: "In a real watch, if it is knocked while the jewel is out of the slot, the roller's solid rim stops the pin"

### P8. Unglossed or misleading plain-language metaphors for learners

- L153 Before: "That's the whole fuel tank — one turn every seven hours."
  After: "One turn every seven hours — the slowest turn here."
- L418 Before: "Everything pivots in this. The grid is your eye's shortcut."
  After: "Everything pivots in this. The grid helps you place parts."
- L566 Before: "On the plate. Now make it talk to the barrel."
  After: "On the plate. Now mesh it with the barrel." (Also removes "talk" anthropomorphism repeated at L567/L590; keep one "talking" line, the meshed milestone.)
- L104 Before: "A watch movement is a chain of small decisions."
  After: "A watch movement passes power along a chain." (Loses the flourish, gains a provable claim; optional — see Keep list note.)

### P9. Consistency: names, units, number style

- Speed labels: preset "Study" vs badge "Study speed" and "Real" vs "Real time" (L527–528) — pick one label per preset and use it in both places: Before: "**Study** (badge "Study speed · 10× slower") · **Slow** ("Slow · 3× slower") · **Real** ("Real time")" After: "**Study speed** · **Slow** · **Real time** (badges show the same name with its multiplier)".
- "Solo" as a verb (L518) — see P5. "rev" unglossed (L456) — After: "1 turn/hour · 1 turn/minute".
- ≈ spacing: L145 "≈ 7 hours", L299 "≈12°", L332 "≈ 290°", L688 "≈{value}°". Standardise no space: "≈7 hours", "≈290°".
- Date ranges: L273/L493 "1754–56" vs full forms elsewhere — standardise "1754–1756".
- Spelled counts in captions vs digits rule (L30–31): "seven hours" (L153), "five to six turns" (L154), "Seventeen jewels" (L419), "five hundred years" (B2). Keep digits in captions: "7 hours", "5 to 6 turns".
- SEO pattern (L669) capitalises brand mid-title and L670 has no length guard; Tier-1 + first sentence can exceed 160 chars (e.g. pallet fork). After: "{Part} — what it does | timepiece simulator" and add: "(truncate at 155 characters at a word boundary)".

### P10. Tone: sentence-case and caps creep in labels

Voice guide L13 says sentence case "everywhere" but L36–37 then capitalises
labels ("Pallet fork", "Centre wheel 2", layer tabs "Gear train"). These are
single-initial-cap labels and pass sentence case; the guide should say so rather
than contradict itself.

- L13 Before: "Sentence case everywhere."
  After: "Sentence case everywhere, including labels (Gear train, Pallet fork, Centre wheel 2)."
- L36–37 Before: "parts lower-case in prose ("the pallet fork"), capitalised only as headings/labels ("Pallet fork")."
  After: "parts lower-case in prose ("the pallet fork"), initial-capital only as a heading or label ("Pallet fork")."

### P11. OG alt asserts unshipped scene (L675–677)

"above a workbench" — design art is a dark starfield, workbench is bookend-only.

- Before: ""A pixelated watch movement, exploded into its parts above a workbench.""
  After: ""A pixelated watch movement, exploded into its parts.""

### P12. Missing-link slot examples can name the wrong part (L683–685)

Consequence set includes "the escape wheel drives nothing", which is the
escape-island case (B8), not a missing-link case; mixing them in one slot risks
a wrong caption. Split the set by state rather than by slot.

- Before: "consequence ∈ {"nothing is counting", "the train has no power to give", "the escape wheel drives nothing"}"
  After: "missing-link consequence ∈ {"nothing is counting", "the train has no power to give"}; escape-island has its own line (§6.4)."

---

## Keep verbatim (pass both skills)

- L53 "Build a watch, piece by piece." — sentence case, concrete, no inflated claim.
- L58 "Enter the simulator" / L75 "Browse the parts" / L539 "Flick balance" / L152-pattern
  "Open the mainspring barrel in the simulator" — imperative verb + named object.
- L132 "Stores the power — the slowest turn here." — 7 words, digit-free role line.
- L208 "One turn a minute — the seconds wheel." / L347 "A breathing spring — it sets the pace."
  / L400 "The bed everything pivots in." — ≤7 words, plain, specific.
- L567 "Meshed — the teeth are talking now." (keep this one occurrence only) — 35 chars, human.
- L571 "It's ticking — this is where time is cut." — warm, specific, no exclamation.
- L621 "Plate full — remove a part to make room." / L622 "Two shafts, one hole — move one." —
  [state]. [action], under 45 chars.
- L647 "Loading the movement…" — calm, no caps, ellipsis not shouting.
- L652–654 chunk-load error ("The movement didn't load." / "Something interrupted the
  download…" / "Try loading it again"→ P4 label fix aside) — textbook pattern.
- L363–365 hairspring overcoil entry incl. the 1801-tourbillon correction — factual,
  sourced, and the parenthetical prevents a real learner error.
- L83–84 footer honesty line (with L557) — specific, no upload claim beyond design fact.
- L104–106 Learn intro first two sentences — accurate causal chain, sourced ratios.

---

## Summary of counts

- BLOCKING: 15 items (B1–B15), of which factual/design conflicts: B2–B10; gate and
  pattern claims: B1, B12, B14; consistency: B11, B13, B15.
- POLISH: 12 items (P1–P12). Quoted strings over 60 chars: 44 measured
  (incl. duplicates, Tier-2/3, state, onboarding, help and error lines).
- Banned AI vocabulary found: only literal mechanical *unlock/unlocking*
  (correct horology, keep) and the metaphorical milestone *Unlocked* (B13).
- Canonical train arithmetic: verified correct at every occurrence checked.
