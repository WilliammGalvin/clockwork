# User test protocol

Task 13 of `docs/superpowers/plans/2026-12-25-timepiece-simulator-implementation.md`,
from the design spec's Verification section. This protocol checks whether a
first-time visitor can make the first mesh using only what the simulator
itself says.

## Pass condition

- 3 of 4 first-time testers mesh the barrel to the centre wheel within
  3 minutes.
- The test is unmoderated and remote. The tester works alone, using only
  in-app captions for guidance.
- Failure is a spec iteration note, not tester blame: if fewer than 3 of 4
  succeed, the onboarding and captions are revised and the protocol is run
  again. Do not coach the tester, and do not count a coached attempt.

## Setup

- Give the tester a fresh browser profile or a private window, so no earlier
  session state carries over. The build lives in the tab, so a cold visit
  starts with an empty plate.
- Send the tester the preview or production simulator link and nothing else.
  Do not send Learn pages or instructions with the link.
- Start the 3 minutes when the simulator finishes loading the movement.
  Stop the clock when the barrel and the centre wheel mesh, or at
  3 minutes, whichever comes first.

## Task wording for the tester

Use these words, and no others:

> Please put the mainspring barrel on the plate and mesh it with the centre
> wheel. You have 3 minutes. Use only the words inside the simulator to work
> out what to do next.

## What to record

For each tester, record:

- Tester number (1 to 4), date, and the commit or deployment tested.
- Whether the barrel-to-centre mesh happened within 3 minutes.
- The time taken, in seconds, rounded to the nearest second.
- The captions the tester saw, and any point where the tester stopped,
  waited, or guessed.
- Whether any help outside the in-app captions was used. If it was, the
  attempt does not count toward the 3 of 4.

## Reading the result

- 3 of 4 within 3 minutes using only in-app captions: pass. Keep the
  onboarding and captions as they are.
- Fewer than 3 of 4: write a spec iteration note naming the caption or
  onboarding step where testers got stuck, revise it, and run the protocol
  again with fresh testers. The failure belongs to the spec, not to the
  testers.

## Results log

| Date | Deployment tested | Tester | Meshed within 3 minutes | Time | Notes |
|---|---|---|---|---|---|
| | | 1 | | | |
| | | 2 | | | |
| | | 3 | | | |
| | | 4 | | | |

## Checked-understanding tasks

The tasks below extend the protocol above for
`docs/superpowers/plans/2026-12-29-checked-understanding-plan.md`. Task A
(the simulator mesh task) is the section above, unchanged. Tasks B to E and
the Stage 0 protocol check the stages of that plan: Stage 1 checked recall,
Stage 2 prediction in simulator embeds, and Stage 3 return-and-resume and
lookup trails.

General rules for Tasks B to E, and for Stage 0 where it applies:

- A pass is 3 of 4 testers succeeding, uncoached. A failure is a spec,
  content, prompt, caption or trail iteration note, never tester blame.
- Do not coach the tester. If the tester asks what to do, repeat the exact
  task wording for that task, and no more. Do not count a coached attempt.
- Give the tester only the exact wording for the task, and the link or
  starting page named in the setup. Do not add hints before the task.
- Success is observed behaviour only. The site ships no analytics, and
  these tasks must not introduce any: no page-view counts, no time-on-page
  reporting beyond the task timings named below, and no scores.
- For each tester, record the tester number, the date, and the commit or
  deployment tested, as in Task A.

## Task B: delayed recall (Stage 1)

Checks Stage 1 of the plan: after completing a guided step and its
flashcard self-check, can the tester answer that step's recall question
later, without looking back?

### Setup

- Give the tester a fresh browser profile or a private window, so no
  earlier session state carries over.
- Before the session, choose one guided step that has a recall flashcard
  with the self-check. Write down, before the session starts: the exact
  step name, the exact recall question shown on the flashcard, and the
  expected answer in one or two sentences. Do not show this to the tester.
- Send the tester the site link and nothing else.

### Task wording for the tester

Use these words, and no others. Replace the bracketed text with the step
name chosen in the setup:

> Please work through the guided step called "[step name]". Continue
> until you reach the question at the end of the step. Use only the words
> inside the site to work out what to do next.

### Filler and delay

As soon as the tester finishes the step, turn away from that step for a
few minutes of other tasks. A filler task must not revisit the same step
or its recall question. Task A, or browsing unrelated pages, is a suitable
filler. Record what the filler was.

Then use this exact wording, and no others. Replace the bracketed text
with the exact recall question written down in the setup:

> Please do not look back at the step. In your own words, please answer
> this question: "[recall question]"

Where a next-day follow-up is possible, send this exact message the next
day, and no others. Replace the bracketed text as above:

> Yesterday you worked through the guided step called "[step name]".
> Please do not look at the site. In your own words, please answer this
> question: "[recall question]"

### What to record

For each tester, record:

- Tester number (1 to 4), date, and the commit or deployment tested.
- The guided step used, and whether the tester completed it.
- Whether the tester answered the flashcard self-check, and which choice
  they made. Quote the choice as shown on the page (for example "I knew
  that" or "Show me again", if those are the choices in use).
- The time taken to complete the step, in seconds, rounded to the
  nearest second, and what the filler task was.
- The delayed answer, word for word, whether it was given in the same
  session or the next day.
- Whether the delayed answer is correct, judged against the expected
  answer written down in the setup. Mark it correct only if the core
  fact in the expected answer is present in the tester's own words.
- Whether any help outside the site was used. If it was, the attempt
  does not count toward the 3 of 4.

### Pass condition and reading the result

- Pass: 3 of 4 testers who completed the step answer the recall question
  correctly after the same-session delay. Judged this way, a tester who
  cannot be reached the next day is not counted as a failure for the
  next-day follow-up: report the next-day answers separately, with the
  number of testers who replied.
- Also note whether each tester's recall result matches their self-check
  choice. A mismatch is a note about the step or the flashcard, not
  about the tester.
- Fewer than 3 of 4 correct, or a pattern of confident wrong answers
  after a choice that claims knowledge: write a spec iteration note
  naming the step, the recall question, and where the step may have
  misled the tester. Revise and run the task again with fresh testers.

### Results log: Task B

| Date | Deployment tested | Step | Tester | Completed step | Self-check choice | Delayed recall correct | Time to complete step | Notes |
|---|---|---|---|---|---|---|---|---|
| | | | 1 | | | | | |
| | | | 2 | | | | | |
| | | | 3 | | | | | |
| | | | 4 | | | | | |

Add a second set of rows, or a short note under the table, for next-day
follow-up answers, with the number who replied out of the number asked.

## Task C: prediction in a simulator embed (Stage 2)

Checks Stage 2 of the plan: given an embedded simulation with a
prediction prompt, does the tester predict before running it, and can
they explain the result afterwards?

### Setup

- Give the tester a fresh browser profile or a private window, so no
  earlier session state carries over.
- Before the session, choose one page with an embedded simulation that
  has a prediction prompt. Write down, before the session starts: the
  exact page name, the prediction question and its choices as shown on
  the page, and the expected outcome in one sentence. Do not show this
  to the tester.
- Send the tester the site link and nothing else. Do not name the
  prediction prompt in anything you send.

### Task wording for the tester

Use these words, and no others. Replace the bracketed text with the page
name chosen in the setup:

> Please open "[page name]" and continue until you reach the simulation.
> Use only the words inside the site to work out what to do next.

After the tester has run the simulation, use this exact wording, and no
others:

> In your own words, what changed when you ran it, and why did it change
> that way?

Then, for free exploration, use this exact wording, and no others:

> Please explore the Sandbox freely for 3 minutes. Use it however you
> like.

Do not use the word "predict", or any synonym for it, in anything you say
to the tester during this task. A prediction counts as unprompted only if
the prompt came from inside the site and the tester acted on it before
you said anything about predicting.

### What to record

For each tester, record:

- Tester number (1 to 4), date, and the commit or deployment tested.
- Whether the tester made a prediction before running the simulation,
  and whether it was unprompted in the sense above. If you had to point
  at the prompt, or say any word about predicting, record it as prompted.
- The prediction made, word for word or choice for choice, if any.
- What the tester did when running the simulation: whether they ran it
  once or more than once, and any point where they stopped, waited, or
  guessed.
- The post-run explanation, word for word, and whether it correctly says
  what changed and why, judged against the expected outcome written
  down in the setup.
- During the free Sandbox exploration, any spontaneous prediction
  language, word for word (for example words to the effect of "I thought
  this would happen, but actually..."), or none if there was none. Do
  not prompt for it.
- Whether any help outside the site was used. If it was, the attempt
  does not count toward the 3 of 4.

### Pass condition and reading the result

- Pass: 3 of 4 testers make a prediction unprompted, run the simulation,
  and correctly say what changed and why.
- Also record how many testers used spontaneous prediction language in
  the Sandbox. The plan expects at least one tester per group of four. If
  none did, write an iteration note about the Sandbox captions or the
  embed prompt, even if the main pass condition was met.
- Fewer than 3 of 4: write a spec iteration note naming the prompt, the
  page, or the embed where testers got stuck or were misled. Revise and
  run the task again with fresh testers. The failure belongs to the spec,
  not to the testers.

### Results log: Task C

| Date | Deployment tested | Page | Tester | Prediction unprompted | Prediction made | Explained result correctly | Spontaneous prediction language | Notes |
|---|---|---|---|---|---|---|---|---|
| | | | 1 | | | | | |
| | | | 2 | | | | | |
| | | | 3 | | | | | |
| | | | 4 | | | | | |

## Task D: return and resume (Stage 3)

Checks Stage 3 of the plan: a returning tester, with a seeded mix of
visited, checked and unchecked steps, must find the step to revisit next
without being told which step that is.

### Setup

- Seed the tester's browser profile before the session so that the
  guided course contains a mix of visited, checked and unchecked steps.
  Write the seeded state down before the session starts, in a table like
  this one, using the real step names in use:

  | Step | Seeded state (not visited / visited / checked) |
  |---|---|
  | | |

- The seeded profile must include at least one checked step, at least
  one visited but unchecked step, and at least one step that has not
  been visited, so that the three states can be told apart.
- Before the session, write down the target step: the first unchecked
  step in course order, counting both visited-but-unchecked and
  not-visited steps as unchecked. Do not show the seeded table or the
  target step to the tester.
- Use whatever seeding method the build in test supports (for example,
  preparing the profile by hand before the session). Record the method
  in the notes for the session, so the same state can be recreated.
- Send the tester the site link and nothing else.

### Task wording for the tester

Use these words, and no others:

> You are returning to the site after a break. Please open the guided
> course and find the step you should revisit next. Open that step. Use
> only the words inside the site to work out what to do next.

Do not name any step, and do not say whether a step the tester opens is
the right one, until the task is finished.

### What to record

For each tester, record:

- Tester number (1 to 4), date, and the commit or deployment tested.
- The seeded state table, and the target step written down in the setup.
- The step the tester opened first, and whether it was the target step.
- Whether the target step was chosen unprompted. If you named a step, or
  pointed at a mark or a link, record it as prompted.
- Clicks: the number of clicks from opening the guided course until the
  target step (or the first step, if it was not the target) was opened.
  Count page and control clicks only. Write down what was clicked, in
  order, so the count can be checked.
- The time taken, in seconds, rounded to the nearest second, from saying
  the task wording until a step was opened.
- Any point where the tester stopped, waited, or guessed. Note in
  particular if the tester opened a re-check offer for a checked step
  instead of an unchecked step: record that as what happened, separate
  from the target result.
- Whether any help outside the site was used. If it was, the attempt
  does not count toward the 3 of 4.

### Pass condition and reading the result

- Pass: 3 of 4 testers open the target step, the weakest unfinished step,
  unprompted.
- Report clicks and time for every tester. The plan expects a returning
  tester to reach a weaker step in under two clicks. If testers reach
  the target unprompted but take longer, or take more clicks, write an
  iteration note about the course index and sidebar wording or marks.
- Fewer than 3 of 4: write a spec iteration note naming the mark,
  wording, or ordering that misled testers, using the seeded table and
  the click paths as evidence. Revise and run the task again with fresh
  testers. The failure belongs to the spec and the seeding, not to the
  testers.

### Results log: Task D

| Date | Deployment tested | Tester | Target step opened unprompted | First step opened | Clicks | Time | Notes |
|---|---|---|---|---|---|---|---|
| | | 1 | | | | | |
| | | 2 | | | | | |
| | | 3 | | | | | |
| | | 4 | | | | | |

## Task E: lookup plus one (Stage 3)

Checks Stage 3 of the plan: the tester arrives with a specific question,
answers it, then answers a follow-up question, using only links and
trails inside the pages they open.

### Setup

- Give the tester a fresh browser profile or a private window, so no
  earlier session state carries over.
- Before the session, choose a starting page and a pair of questions:
  a first question that the starting page answers, and a follow-up
  question that is answered by following a link or trail from the
  starting page or from the page that answers the first question one
  step deeper. Write down, before the session starts: the starting page,
  the first question, the follow-up question, and the expected answer
  to each in one or two sentences. Do not show any of this to the tester
  in advance.
- One worked example: on the fourth wheel part page, the first question
  could be "Why does the fourth wheel turn once a minute?" The
  follow-up question for that page must be written down in the setup
  before the session. Do not improvise a follow-up during the session.
- Send the tester the starting page link and nothing else.

### Task wording for the tester

Use these words, and no others. Replace the bracketed text with the
first question chosen in the setup:

> Please find the answer to this question. Use only the links inside
> the pages you open: "[first question]"

When the tester says they have the answer, use this exact wording, and
no others. Replace the bracketed text with the follow-up question chosen
in the setup:

> Now please find the answer to this follow-up question, in the same
> way: "[follow-up question]"

### What to record

For each tester, record:

- Tester number (1 to 4), date, and the commit or deployment tested.
- The starting page, the first question, and the follow-up question.
- The path taken, in order: every page opened, and the link clicked to
  get there, word for word. Note any page reached by site search,
  navigation menus, or the guided course, as distinct from a trail or
  in-page link.
- Both answers, word for word, and whether each is correct, judged
  against the expected answers written down in the setup.
- Whether the follow-up answer was reached by following a link the
  tester chose themselves, with no suggestion from you.
- The time taken for each question, in seconds, rounded to the nearest
  second.
- Whether any help outside the site was used, including a search engine
  or a direct web address typed by hand. If it was, the attempt does
  not count toward the 3 of 4.

### Pass condition and reading the result

- Pass: 3 of 4 testers answer the follow-up question correctly by
  following in-page links or trails they chose themselves.
- Fewer than 3 of 4: write a spec iteration note naming the page, link,
  or trail that was missing, mislabelled, or misled testers, using the
  recorded paths as evidence. Revise and run the task again with fresh
  testers. The failure belongs to the spec, not to the testers.

### Results log: Task E

| Date | Deployment tested | Tester | First answer correct | Follow-up correct | Followed own trail link | Time (first / follow-up) | Notes |
|---|---|---|---|---|---|---|---|
| | | 1 | | | | | |
| | | 2 | | | | | |
| | | 3 | | | | | |
| | | 4 | | | | | |

## Stage 0: lookup or course (moderated decision protocol)

Stage 0 of the plan runs before the priority order of Stages 1 and 3 is
locked. It is a small set of moderated sessions, recruited in the same
way as the testers above, run observed instead of unmoderated. It
answers one question: when people arrive with no instructions, do they
follow the course or hunt for an answer?

### Recruitment

- Recruit 4 to 6 testers who have not seen the site before, in the same
  way as the testers for Tasks A to E.
- Split the testers evenly between the two arms below: half receive a
  specific question, half receive only the free task. With an odd number
  of testers, put the extra tester in the free arm. Decide the arm for
  each tester before the session, and do not change it afterwards.
- Run the sessions moderated, on a shared screen or with the tester
  thinking aloud, observing without coaching. The tester works alone
  apart from the observation. Do not count a coached attempt.

### Task wording for the testers

For the question arm, use these words, and no others:

> Please find the answer to this question: "How many times does the
> centre wheel turn for each barrel turn?" You have 5 minutes. Use the
> site however you like.

For the free arm, use these words, and no others:

> Please learn how a watch movement works. You have 5 minutes. Use the
> site however you like.

Send each tester the site home page link and nothing else. Do not send
Learn pages, simulator links, or instructions with the link. If a tester
asks what to do, repeat the exact wording for their arm, and no more.

### What to record

For each tester, record:

- Tester number, date, the commit or deployment tested, and the arm
  (question or free).
- The first thing the tester did: search, Learn menu, guided course,
  timeline, simulator, or wandering, in the tester's actions as observed.
  Note the time, in seconds from the start, at which they first entered
  the guided path (the guided course index or a guided step), or that
  they never did.
- Every page opened, in order, and the link or control used to get there.
- For the question arm: whether the tester stopped at the first page
  that answered the question correctly, or followed at least one link
  deeper from that page. Record the answer given, word for word.
- For the free arm: whether the tester entered the guided path within
  the first 3 minutes of the 5-minute session.
- Any point where the tester stopped, waited, or guessed.

### Decision rule, written down in advance

Apply this rule exactly as written, after all Stage 0 sessions are
complete. Do not revise the rule after seeing any results.

- If most question-arm testers stop at the first correct page, and most
  free-arm testers do not enter the guided path within the first
  3 minutes, then lookup is dominant: promote Stage 3 (trails) ahead of
  Stage 1 (checked recall), as the plan describes.
- Otherwise (free-arm testers naturally enter the course, or
  question-arm testers happily follow at least one link deeper), the
  order in the plan stands: Stage 1 first, then Stage 2, then Stage 3.
- "Most" means more than half of the testers in that arm.

If the counts fall exactly on a boundary the rule does not cover (for
example, an even split in an arm), record the counts as they are and
state in the results note that the rule did not decide the order. Do not
reinterpret the rule to force a decision.

### Results note template

Keep the Stage 0 output as a short note, using this template. Append the
completed note to the plan file named at the top of this section, as the
plan describes.

```
Stage 0 results note

Date:
Commit or deployment tested:
Testers: question arm n = , free arm n =

Per-tester record:
| Tester | Arm | First action | Entered guided path at (seconds, or never) | Stopped at first correct page (question arm) | Followed a link deeper (question arm) | Notes |
|---|---|---|---|---|---|---|
| | | | | | | |
| | | | | | | |
| | | | | | | |
| | | | | | | |

Counts:
- Question arm stopping at first correct page: of
- Question arm following at least one link deeper: of
- Free arm entering the guided path within 3 minutes: of
- Free arm not entering the guided path within 3 minutes: of

Decision (by the rule above, unchanged):
- Lookup dominant, Stage 3 promoted ahead of Stage 1, or:
- Order stands (Stage 1, then Stage 2, then Stage 3), or:
- Rule did not decide (state the counts that cause this)

Iteration notes (captions, labels, or links that misled testers):
-
```

### Reading the result

- A result that fires the decision rule is a finding about arrival
  behaviour, not a judgement on testers. Record where testers got stuck
  or were misled as iteration notes, in the same way as Tasks A to E.
- Whatever the outcome, the sessions are evidence gathered with people,
  not dashboards. Do not add analytics to settle the question afterwards.
- If fewer than 3 testers complete an arm, or an arm is lost to coaching
  incidents, run that arm again with fresh testers before applying the
  rule.

### Results log: Stage 0

| Date | Deployment tested | Tester | Arm | Entered guided path within 3 minutes | Stopped at first correct page | Time | Notes |
|---|---|---|---|---|---|---|---|
| | | 1 | | | | | |
| | | 2 | | | | | |
| | | 3 | | | | | |
| | | 4 | | | | | |

