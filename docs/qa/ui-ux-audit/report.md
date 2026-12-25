# Clockwork — UI/UX Audit Final Report (two cycles)

Dates: 2026-12-25. Method: UI UX Pro Max category sweep (1→10) +
Impeccable audit/critique on every surface, baseline → Cycle 1 fixes →
independent verification → Cycle 2 audit → fixes → independent final
verification (Task 7). Scoring was single-context (degraded mode,
declared in both findings files): numbers below are the recorded
audit scores at each cycle's audit point, not a post-fix re-score.

## Scores (before → after)

| Scoring pass | Baseline (Cycle 1 audit) | Cycle 2 audit (after Cycle-1 fixes) |
|---|---:|---:|
| Impeccable audit health (/20) | 10 (Acceptable) | 15 (Good), Δ +5 |
| Impeccable critique heuristics (/40) | 24 (Acceptable) | 30 (Good), Δ +6 |

Audit dimensions, Cycle 1 → Cycle 2: Accessibility 2→3 ·
Performance 3→3 · Theming 2→3 · Responsive 1→3 · Implementation
Integrity 2→3. No dimension reaches 4: each is held by a named
residual (e.g. hard-coded gold hexes in `simulator.css` for Theming;
the marginal 4.57:1 sim-button pair for Accessibility).

Critique heuristics, Cycle 1 → Cycle 2: Visibility of status 2→3 ·
Real-world match 3→3 · User control 2→3 · Consistency 2→3 · Error
prevention 3→3 · Recognition 2→3 · Flexibility 2→3 ·
Aesthetic/minimalist 3→3 · Error recovery 3→3 · Help 2→3.

All five Cycle-2 findings were then fixed and independently verified
(Task 7: 5/5 VERIFIED), so the closing state is at least 15/20 and
30/40; a precise post-fix integer was not re-scored (see Method).

### Per-surface findings (before → after)

| Surface | Cycle 1 findings | Cycle 2 residual findings |
|---|---:|---:|
| Build gate | 1 (critical: `npm run check` red) | 0 |
| Landing + global chrome | 5 (C1-01…C1-05) | 1 (C2-04, skip-link landing cue — fixed) |
| Learn index + part page | 3 (C1-06…C1-08) | 0 |
| Timeline | 1 + shared C1-07 | 0 |
| Simulator chrome | 13 (C1-10…C1-22) | 4 (C2-01, C2-02, C2-03, C2-05 — all fixed) |
| 404 | 1 (C1-23) | 0 |
| **Total** | **24** (1 critical · 7 high · 10 medium · 6 low) | **5** (0 critical/high · 1 medium · 4 low) |

Cycle-1 slices invisible to axe were the story: 16px nav targets,
21px sim buttons, tray/transport horizontal overflow at 390px,
caption covering layer tabs, tap-doesn't-place, help-dialog focus
leak, unlabelled canvas, auto-dismissing captions. All fixed and
verified in Task 4 (24/24).

## What changed, by cycle

**Cycle 1 (24 findings fixed).** Global chrome: 44px nav targets,
global gold link token, mobile example-train CTA, working skip link,
`aria-current`. Learn/timeline/404: slugified section ids, descriptive
Source labels, button-styled Try-it links, timeline date index, 404
Timeline link. Simulator: caption moved inside stage, mobile tray as
2-column grid, wrapping transport, 44px buttons with gaps, tap-to-place
with `:active` feedback, help focus trap + restore, DOM/tab order =
visual order, `role="img"` stage with live text label, unclipped mobile
inspector, shape cues (mesh tick; dashed conflict loop) independent of
colour, persistent captions + polite phase/preset announcements,
safe-default confirm, "Dismiss tips" label + `aria-live="off"`
onboarding region. Build gate C1-00 (`style.remove()` compile error)
fixed — `npm run check` green from then on.

**Cycle 2 (5 findings fixed).** C2-01 onboarding "Dismiss tips" button
actually renders on the shipped queue path (visible text "Dismiss
tips"; tip text stays only in the caption slot). C2-02 help legend no
longer promises a conflict (red loop) state that shipped parts
provably cannot reach (single-chain gear algebra; caption-conflict
cue code retained). C2-03 paused preset changes announce
("Paused · Real time"). C2-04 skip-link landing shows a visible gold
outline on `main`, and the skip link no longer grows on focus. C2-05
default/Fit camera frames radii-expanded bounds, so large wheels are
not clipped at the stage edge. Two visual baselines regenerated for
C2-05 (+C2-01), traceably.

## Krillion adaptation — adopted / rejected

Direction (inspiration only, no assets/branding): deep navy depth,
one accent, pixel display type, terse lowercase status, single focal
artifact with negative space, receding chrome.

- **Adopted — gold as the sole accent.** Clockwork's existing gold
  `#d9b26a` (9.20:1 on bg) was tokenised globally (C1-02) and kept as
  the single warm accent for links, headings, active states, and
  focus/mesh moments. No second accent was introduced.
- **Adopted selectively — navy depth.** The pre-existing renderer
  plate navy `#17142b` was retained (contrast-verified: gold 8.99:1,
  off-white 15.37:1 on it) as quiet depth behind the mechanism. No
  new Krillion navy hexes were added.
- **Adopted — terse status voice + focal artifact.** Sentence-case
  captions ("Power is waiting…") and the landing's single gear-trio
  focal point already matched this register; fixes strengthened their
  persistence/announcement rather than restyling them.
- **Rejected — cyan `#4de3ff` and pink `#ff5d8f`.** Would have created
  competing accent systems; the ruling was one accent. Patch audit
  confirms neither hex (nor Krillion navies) appears in fix commits.
- **Rejected — uppercase eyebrows / CSS-uppercase.** Conflicts with
  the content gate's no-ALL-CAPS rule and the copy voice; grep-clean.
- **Rejected — VT323 / new dependencies.** Silkscreen already provides
  the pixel-display voice; no dependencies added in either cycle.

## Deliberate wont-fixes and non-changes

- **Sim-button text 4.57:1** (off-white on UA grey `#6b6b6b`, 13.3px):
  passes WCAG AA (≥4.5:1) with minimal headroom; unchanged in both
  cycles because the defect was target size (fixed), not colour.
  Recorded, not churned. Every other text pair recomputes ≥8.47:1.
- **Unreachable conflict cue retained.** Shipped parts cannot produce
  a solver conflict (proven by enumeration/algebra in Cycle 2), but
  the dashed-loop + × drawing and caption path stay as correct code
  for future part sets; only the help-legend promise was softened
  (via copy doc §5). The meshed check-tick half is live-verified.
- **No new pages, frameworks, fonts, or dependencies; no `src/sim/**`
  behaviour changes** in either cycle (diff-audited).

## Carried minors / known follow-ups (verified still true at close)

1. **Dismiss button below the fold** at both shipped sizes (1440×900:
   y≈1186; 390×844: y≈1459; onboarding row placement is pre-existing).
   The control now exists and works (C2-01); moving it above the fold
   is a follow-up.
2. **Copy-doc precedence invisible in history**: copy doc and
   `help.ts` changed in one commit (`f829a4c`); wording matches the
   live UI, but git history cannot show the copy doc led.
3. **`simulator-app.test.ts` default-centre test partly circular**
   (derives expected centre from `boundsOfParts` itself); the adjacent
   ±15mm expansion test is independent. Test-quality follow-up.
4. **Visible "Dismiss tips" text not in the copy doc** (string lives
   in `src/ui/onboarding.ts`; aria-label pre-existing). Doc follow-up.
5. At 390×844 the example train's topmost escapement sits partly
   behind the in-stage caption box (pre-existing caption placement);
   Fit view / scrolling recovers it. Noted during C2-05 verification.
6. Playwright preview daemon must be stopped (`astro preview stop`)
   between a11y/visual suites — pre-existing harness quirk.

## Gate results (final, Task 7)

- `npm run validate:content` — PASS (13 content files)
- `npm run check` — PASS (71 files: 0 errors, 0 warnings, 22 hints)
- `npm test` — PASS (20 files, 200 tests)
- `npm run test:e2e` — PASS (16/16)
- `npm run test:a11y` — PASS (5/5, zero axe violations, all impacts)
- `npm run test:visual` — PASS (4/4; baselines traceable to C2 fixes)

Review Focus at close: keyboard path + skip-link landing + help trap
PASS · 390px targets/no-overflow PASS · reduced-motion PASS ·
contrast numeric (gold pairs AAA; colour-not-alone via tick +
inspector words + stage label) PASS · presentation-only diff
(`b842053..HEAD`: no `src/sim/**`, no `package.json`/lockfile) PASS.

## Screenshot inventory

Uncommitted per baseline rule (hashes recorded in the findings files
to survive `git clean`): baseline/ (14, pre-audit), cycle-1/ (14,
post-Cycle-1), cycle-2/ (14, final — home, learn, part-escape-wheel,
timeline, simulator, simulator-meshed via keyboard flow with
inspector-text assertion, 404; each at 1440×900 and 390×844,
reduced-motion, full-page except 404), plus cycle-2-probes/ (17
Cycle-2 audit probes). All final 14 eyeballed in Task 7.

Detail: `cycle-1-findings.md` (C1-00…C1-23 + Task-4 verification) and
`cycle-2-findings.md` (C2-01…C2-05 + Task-7 verification).
