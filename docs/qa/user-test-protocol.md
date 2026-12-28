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
