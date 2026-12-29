# Checked understanding: the next major update — implementation plan

Date: 2026-12-29
Status: proposed (for approval before implementation)
Branching: stages land on `develop` feature branches, integrated to `develop` only; no merge to `main` until the coordinator/user says so.

## Why this plan exists

The site has just completed a breadth phase: a full reference library (13 parts + 13 introductions, timeline, timepieces, standards subpages, watch-types subpages, 12 brands, 18 watch models, supporting guides), a sandbox simulator with embedded isolated demos on learning pages, site search, and a guided course with session progress, a floating step sidebar, and opt-in persistent course-mode visited marking.

What the app does not yet do is give learners any feedback about whether they understood. The guided course's recall flashcards ask a question and then reveal the answer to anyone, checked or not. Progress means "opened," never "understood." The simulator embeds demonstrate; they never ask the learner to predict. The next update therefore goes deeper rather than wider: **checked understanding in the guided course, prediction exercises in the simulator embeds, and learning trails that connect lookups to learning** — in that order, and only in that order if the evidence in Stage 0 supports it.

## Assumptions (visible, because the plan depends on them)

1. **Audience:** self-directed hobbyist learners, not course-assessed students. Nobody is graded; being wrong must feel safe and mildly interesting, never punished.
2. **Sessions are short and intermittent**, often on a phone. Every stage must work in two-minute fragments and survive a tab being closed mid-step.
3. **Account-free progress stays.** Progress lives in the browser (`localStorage` for course mode, `sessionStorage` for the tab session). No accounts, no sync, no profiles — progress is per-device by design, and the plan treats that as a feature to communicate, not a limitation to apologise for.
4. **The main unknown:** whether most visitors arrive to *look something up* or to *follow the guided path*. Nothing is instrumented, so this is currently unknowable from data. Stage 0 exists to answer it before the priority order below is locked.

## User scenarios the plan must serve

- **S1 — The evening learner.** Works through guided steps a few at a time, checks recall at the end of each step, closes the tab, and returns days later to find exactly the steps they hadn't yet got — and a prompt to re-check the ones they might have forgotten.
- **S2 — The predictor.** Reads that the centre wheel turns seven times per barrel turn, is asked what happens to the escape wheel if a pinion is swapped, predicts, runs the embedded simulation, sees whether they were right, and continues knowing *why*.
- **S3 — The looker-upper.** Arrives from search (or a timeline link) asking "why does the fourth wheel turn once a minute?" Finds the answer in three short hops without leaving the thread, and is offered — once, calmly — the two related pages that would make it stick.
- **S4 — The returner.** Comes back after a gap on the same device. Their checked steps are still checked, their unchecked ones are where they left them, and "continue" takes them to the weakest unfinished step rather than the next unopened one. On a different device they start fresh, and the site says so plainly instead of pretending otherwise.

## Stage 0 — Evidence first: lookup or learning? (before locking priorities)

A small set of moderated sessions (4–6 people, recruited like the existing protocol testers) answering one question: **when people arrive with no instructions, do they follow the course or hunt for an answer?**

- Give each tester a realistic arrival: half are sent a specific question ("How many times does the centre wheel turn for each barrel turn?"), half are told only "learn how a watch movement works" and given five minutes.
- Observe, without coaching, whether they use search, the Learn dropdown, the guided path, or wander — and whether the question-answerers stop at the first correct page or follow one link deeper.
- **Decision rule written down in advance:** if most question-answerers stop at the first correct page *and* most free arrivals don't enter the guided path within a few minutes, lookup is dominant and Stage 3 (trails) is promoted ahead of Stage 1 (checked recall). If free arrivals naturally enter the course, or question-answerers happily follow one deeper link, the order below stands.

This stage is deliberately cheap: it reuses the existing unmoderated protocol's recruitment and recording habits (`docs/qa/user-test-protocol.md`), run moderated and observed instead. Its output is a one-page note appended to this plan, and the priority order is confirmed or flipped based on it — before Stage 1 copy is written.

## Stage 1 — Checked understanding in the guided course

**Learner problem.** The recall flashcard at the end of each guided step currently reveals its answer to anyone — including someone who never tried to recall. "Visited" ticks (session and course-mode) measure opening, not understanding, so returning learners can't tell what stuck.

**User-facing behaviour.**
- The flashcard keeps its current calm form (question first, answer revealed on demand), but after seeing the answer the learner answers one low-stakes question about themselves: *"Did you know that before you looked?"* with two choices — **"I knew that"** / **"Show me again."**
- "I knew that" records the step as **checked** in the existing course-mode store (a second list alongside visited; device-local, account-free). "Show me again" leaves it unchecked and offers the relevant paragraph or embedded demo again, in place.
- Course-mode marking gains a second, distinct mark: visited stays as it is, checked steps show a different, non-colour-only indicator everywhere visited is shown today (guided index rows, sidebar, part pages). Course progress counts become honest: "5 of 13 checked" replaces visited counts wherever a count is shown.
- The guided sidebar and index surface the first unchecked step as the natural "continue" target. Session (tab) progress is untouched and still distinct: session ticks say *seen this visit*, course ticks say *visited persistently*, checks say *demonstrated*.

**Observable outcomes.** More steps end checked than merely opened; learners who mark "show me again" re-open the linked material in the same session (visible in moderated observation); on return visits, learners go to unchecked steps first without being told to.

**Success measure (protocol-linked).** In moderated sessions after Stage 1 ships, at least 3 of 4 testers who finished a guided step can answer that step's recall question correctly **after a delay** (same-session gap of a few minutes of other tasks, plus a next-day follow-up message where possible) — and can say which steps they are unsure of, matching what they marked un-checked.

## Stage 2 — Prediction exercises in simulator embeds

**Learner problem.** Embedded simulations demonstrate movement; they never ask for a commitment. Watching a wheel turn teaches less than predicting its turn and being wrong.

**User-facing behaviour.**
- Selected embeds (guided steps first, then the gear-ratios guide) gain one optional prediction prompt attached to the existing isolated simulation: a single plain question with two choices, shown *before* the simulation is run — e.g. before running the centre-wheel embed: "The barrel turns once. How many times does the centre wheel turn? Once / Seven times."
- The learner chooses, runs the simulation (existing transport, minimal variant), and only then sees a one-line outcome tying the result back to the step's text. Choosing not to predict is always available and never blocking; there is no score, streak, or failure state anywhere.
- The standalone Sandbox is unchanged free play — predictions live only in learning contexts, where the surrounding text can honour them.
- Prompts are authored content, not simulation changes: a small number (one per guided step maximum, gear-ratios guide first) written in the existing voice, spec-first in the copy document, each tied to a number or behaviour the learner has just read about.

**Observable outcomes.** Learners make a prediction before running (observable in sessions as a pause-and-choose behaviour); after running, they can state the rule in their own words ("more teeth on the wheel than the pinion means faster, by that ratio") instead of only describing what they saw.

**Success measure.** 3 of 4 moderated testers, given an embed with a prediction prompt, choose a prediction unprompted, run the simulation, and correctly say what changed and why — and at least one tester per group spontaneously uses prediction language ("I thought… but actually…") when later exploring the Sandbox.

## Stage 3 — Returning to weaker steps, and lookup trails

**Learner problem.** Two related frictions: returning learners are offered the *next unopened* step rather than the *weakest unfinished* one; and lookup arrivals (from search, cross-links, external links) get their answer but no thread to pull.

**User-facing behaviour.**
- "Continue" on the guided index (and the sidebar's emphasis) points at the first **unchecked** step in course order when course mode is on — the step most likely to have been forgotten — with copy that says so plainly ("Pick up where you left off" only when that's literally true).
- Returning after a gap (detected from the stored checked/visited lists being older than the current tab session), the course panel offers a one-line re-entry: which steps are checked, which are merely visited, and a single action to revisit the oldest checked step ("Re-check the centre wheel") — spaced re-checking without any scheduling machinery or accounts.
- Lookup arrivals get "go deeper" trails: on part pages, model pages, and timeline entries, one restrained footer line linking the two pages that answer the natural next question (e.g. fourth-wheel part page → gear-ratios guide section → guided step 4). Trails are authored per page type, not generated, and capped at one line — the calm character survives.
- Device honesty: because progress is device-local (assumption 3), a fresh device shows an empty course and the copy says progress kept in this browser stays in this browser. No migration prompts, no guilt.

**Observable outcomes.** Returning testers reach a weaker step in under two clicks without instruction; lookup testers follow at least one trail link when the offered next page matches their follow-up question; support-style questions ("why does the fourth wheel turn once a minute?") are answerable by following a trail end-to-end in testing.

**Success measure.** In moderated sessions: 3 of 4 returning testers (profile seeded with a mix of visited/checked/unchecked steps) navigate to an unchecked step unprompted; and 3 of 4 lookup testers answer a follow-up question by following trail links they chose themselves.

## Evaluation plan (no analytics, by design)

Success is assessed with people, not dashboards — the site intentionally ships no analytics, and this plan does not change that.

- **Extend the existing protocol** (`docs/qa/user-test-protocol.md`): it already defines the 3-of-4 first-time-tester pass condition with unmoderated remote sessions. Add three short tasks to its repertoire rather than inventing a new apparatus: (a) delayed recall — answer a guided step's recall question after other tasks and, where possible, the next day; (b) prediction — given an embed, predict, run, explain; (c) return-and-resume — with a seeded profile, find the step you should revisit next; (d) lookup-plus-one — answer a question, then a follow-up, using only in-page links.
- **Pass conditions** mirror the existing style: 3 of 4 testers succeed, uncoached, with the failure recorded as a spec/content iteration note (which prompt, caption, or trail misled them), never as tester blame.
- **Evidence gathered per stage:** Stage 0's lookup-vs-course finding (gates the order); Stage 1: delayed-recall pass rate and self-assessment accuracy; Stage 2: prediction-made-unprompted rate and post-run explanations; Stage 3: time-to-weaker-step and trail-following on follow-up questions. Each stage ships only when its measure is observed, not assumed.
- **What is deliberately not measured:** page-view counts, time-on-page, streaks, scores. If a future decision ever wants aggregate numbers, that is a separate, explicit product decision — not a side effect of this update.

## Edge cases and risks

- **Lookup turns out dominant.** Stage 0's decision rule fires: Stage 3's trails (and search-result deepening) are built first, checked recall second. The stages are ordered by evidence, not by enthusiasm.
- **Returning after gaps.** Session progress dies with the tab (by design); course-mode checked/visited persist on the device. Re-check offers are driven by stored timestamps only as "older than this session," never by reminders, badges, or guilt copy.
- **One-device progress.** Stated in copy where progress appears ("stays in this browser"). A learner switching devices starts again — acceptable for a hobbyist encyclopedia, and explicitly preferable to accounts for this product.
- **Calm character.** The risk is a quiz app wearing an encyclopedia's clothes. Mitigations: at most one check per step, prediction always optional, no scores/streaks/timers anywhere, feedback copy that treats a miss as information, not failure.
- **Self-marking honesty.** "I knew that" is unverifiable by design; that is fine — the measure of success in testing is delayed recall, not the honesty of the tick.
- **Performance and accessibility.** Prediction UI is plain HTML around existing embeds; no new simulation cost. All new controls keep 44px targets, visible focus, reduced-motion behaviour, and work with JavaScript off by degrading to today's reveal-only flashcards.

## Deliberately out of scope

Accounts, profiles, cross-device sync, social sharing, streaks or leaderboards, new simulator part types, a mobile app, and analytics instrumentation. The supporting-guides section grows only as Stage 2/3 content requires (prediction exercises and trails first; standalone new guides only where a guided step demonstrably needs one).

## Open questions preserved for Stage 0 and approval

1. Lookup versus guided learning as the dominant arrival mode — answered by Stage 0, with the Stage 3/Stage 1 swap rule above.
2. Is the audience purely self-directed hobbyists, or are there assessed learners (schools) whose needs would justify cross-device progress later? (Assumed hobbyists; revisit only on evidence.)
3. How much checking is too much checking per step before the calm character breaks? (Assumption: one recall check per step, one prediction per embed — measured in sessions, tuned by evidence.)
4. Should "checked" ever expire or decay on its own? (Assumption: no automatic expiry; the re-check offer on return is invitational, never punitive.)
