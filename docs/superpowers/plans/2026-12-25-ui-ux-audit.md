# UI/UX Two-Cycle Audit and Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Run two complete audit → fix → verify cycles over Clockwork's full UI using UI UX Pro Max and Impeccable, polish freely within the existing pixel/demo aesthetic, and leave every gate green.

**Architecture:** Install both skills globally, capture a baseline (tests + screenshots), then per cycle: audit every surface against both skills' checklists, record scored findings in a report file, fix them in the existing Astro/CSS/TS files, and re-verify with the project's own suites plus fresh screenshots. Cycle 2 audits the Cycle-1 result, not the original.

**Tech Stack:** Astro 7.5.3, TypeScript, Three.js 0.188.0, Playwright (e2e/visual/a11y), Vitest, axe-core; skills: `ui-ux-pro-max`, `impeccable`.

**Spec:** `docs/superpowers/specs/2026-12-25-ui-ux-audit-design.md`

## Global Constraints

- Skills installed globally only (`npx skills add -g ...`); no skill files committed to this repo.
- No `src/sim/**` behaviour changes; no copy rewrites beyond what a UX fix strictly requires (copy source: `docs/superpowers/specs/2026-12-25-timepiece-copy.md`).
- No new pages, frameworks, or dependencies.
- Gates green or deliberately updated: `npm test`, `npm run check`, `npm run validate:content`, `npm run test:e2e`, `npm run test:visual`, `npm run test:a11y`. Visual baselines updated only for intended changes.
- Impeccable: read `reference/craft-floor.md` immediately before any UI edit; verify rendered pages at shipped sizes (`impeccable shot` or Playwright screenshots).
- UI UX Pro Max: apply rule categories in priority order 1→10 (accessibility, touch/interaction, performance, style, layout/responsive, typography/color, animation, forms/feedback, navigation, charts); query `<skill>/scripts/search.py` per observable outcome, retry once narrower, never persist unverified output.

## Review Focus

- Keyboard-only user tabbing through the simulator (tray → canvas → inspector → transport): expects a visible focus ring, logical order, and a working path to every control.
- Touch/small-viewport user on `/simulator`: expects ≥44px targets, no horizontal scroll, and tray/inspector reachable without overlap.
- Reduced-motion user: expects no non-essential animation and the escapement still readable.
- Low-vision user on landing/Learn: expects body text ≥4.5:1 contrast and no meaning carried by colour alone (e.g. meshed/unmeshed state).
- Returning user with an existing build in the tab: expects cycle fixes to change presentation only, never session state.

---

### Task 1: Install skills and capture baseline

**Files:**
- Create: `docs/qa/ui-ux-audit/baseline/` (screenshots only; not committed unless repo convention says so)

**Interfaces:**
- Consumes: nothing.
- Produces: installed `ui-ux-pro-max` + `impeccable` skills; baseline screenshots + test results that Tasks 2, 6 compare against.

- [ ] **Step 1: Install both skills globally**

```bash
npx skills add -g nextlevelbuilder/ui-ux-pro-max-skill@ui-ux-pro-max
npx skills add -g pbakaus/impeccable@impeccable
```
Expected: both present under the global skills dir; `git status` in repo clean.

- [ ] **Step 2: Run Impeccable context once**

```bash
<impeccable-skill-base>/scripts/impeccable context   # cwd = repo root
```
If the launcher refuses/fails, send "Context loading did not run; I'll read the existing project context directly." then read `PRODUCT.md`/`DESIGN.md` if present (absent = proceed on incumbent code, offer `init` at the end).

- [ ] **Step 3: Baseline gates**

Run: `npm run validate:content && npm run check && npm test`
Expected: all pass. Record any pre-existing failure verbatim in the cycle-1 report; do not fix unrelated failures silently.

- [ ] **Step 4: Baseline screenshots**

Build + preview, screenshot at 1440×900 and 390×844: `/`, `/learn`, one part page, `/learn/timeline`, `/simulator` (initial state and one meshed state), `/404`.
Expected: PNGs saved under `docs/qa/ui-ux-audit/baseline/`, named `<route>-<viewport>.png`.

- [ ] **Step 5: Commit**

```bash
git add docs/superpowers/specs/2026-12-25-ui-ux-audit-design.md docs/superpowers/plans/2026-12-25-ui-ux-audit.md
git commit -m "docs: plan two-cycle UI/UX audit"
```
(Only if screenshots dir is gitignored or excluded, leave it uncommitted.)

### Task 2: Cycle 1 audit

**Files:**
- Create: `docs/qa/ui-ux-audit/cycle-1-findings.md`

**Interfaces:**
- Consumes: baseline screenshots (Task 1), both installed skills.
- Produces: findings list — each item: id (`C1-01`…), surface, severity (critical/high/medium/low), evidence (screenshot/code/test), skill + rule cited, proposed fix. Tasks 3 consumes this list verbatim.

- [ ] **Step 1: Impeccable audit + critique per surface**

Run the `audit` playbook (accessibility, performance, responsive) and `critique` (heuristic score) for: landing, Learn index + part page, timeline, simulator chrome (`src/ui/simulator.css`, tray/inspector/transport/help/onboarding/captions), 404. Verify rendered pages at shipped sizes via `impeccable shot` or Playwright.
Expected: scored findings with evidence.

- [ ] **Step 2: UI UX Pro Max sweep in priority order**

For categories 1–10 in order, run targeted searches, e.g. `python3 <skill>/scripts/search.py "focus visible keyboard" --domain ux`, `"icon button accessible label" --domain icons`; check each must-have against the surfaces above. Also read `references/pro-rules.md` pre-delivery checklist.
Expected: every category either yields findings or an explicit "checked, clean" line.

- [ ] **Step 3: Write findings file**

One section per surface; every finding carries severity, evidence, cited rule (skill + category/playbook), and a concrete proposed fix naming the file to edit.
Expected: `cycle-1-findings.md` complete; counts by severity in a summary header.

- [ ] **Step 4: Commit**

```bash
git add docs/qa/ui-ux-audit/cycle-1-findings.md
git commit -m "docs: cycle 1 UI/UX audit findings"
```

### Task 3: Cycle 1 fixes

**Files:**
- Modify: per findings (expected: `src/layouts/BaseLayout.astro`, `src/pages/*.astro`, `src/ui/simulator.css`, simulator UI modules under `src/ui/` as needed)

**Interfaces:**
- Consumes: `cycle-1-findings.md` (Task 2).
- Produces: fixed UI; each finding marked fixed / wont-fix-with-reason in the findings file.

- [ ] **Step 1: Read `craft-floor.md`, then fix critical and high findings**

Smallest edit per finding; batch related CSS/token changes. After each surface: rebuild and screenshot it at both viewports, compare to baseline.
Expected: no critical/high finding remains unaddressed.

- [ ] **Step 2: Fix medium findings; polish pass on low findings where risk is low**

Apply Impeccable `polish`/`layout`/`typeset`/`adapt` guidance only where it doesn't fight the pixel aesthetic (brief wins). Record any deliberate skip with reason in findings file.
Expected: findings file fully dispositioned.

- [ ] **Step 3: Update tests/baselines only where the change is intended**

Run `npm run test:visual` — inspect every diff; update baselines (`--update-snapshots`) only for diffs traceable to a finding ID.
Expected: visual suite green; no unexplained baseline churn.

- [ ] **Step 4: Commit per surface or per finding group**

```bash
git commit -m "fix(ui): cycle 1 — <surface> (<finding ids>)"
```

### Task 4: Cycle 1 verify

**Files:**
- Modify: `docs/qa/ui-ux-audit/cycle-1-findings.md` (verification column)

**Interfaces:**
- Consumes: Cycle-1 fixes (Task 3).
- Produces: verified Cycle-1 state; gate results that Task 5 re-audits against.

- [ ] **Step 1: Full gates**

Run: `npm run validate:content && npm run check && npm test && npm run test:e2e && npm run test:a11y && npm run test:visual`
Expected: all pass. Any failure traced to a fix → back to Task 3.

- [ ] **Step 2: Screenshot pass**

Re-shoot Task 1's exact routes/viewports into `docs/qa/ui-ux-audit/cycle-1/`. Manually check Review Focus items: keyboard tab order + focus visibility, 390px simulator usability, contrast, colour-not-alone state cues.
Expected: look-and-feel verified in rendered pixels, not just code.

- [ ] **Step 3: Commit**

```bash
git add docs/qa/ui-ux-audit/cycle-1-findings.md
git commit -m "docs: cycle 1 verification results"
```

### Task 5: Cycle 2 audit

**Files:**
- Create: `docs/qa/ui-ux-audit/cycle-2-findings.md`

**Interfaces:**
- Consumes: Cycle-1 verified state (Task 4) — audit the *fixed* UI.
- Produces: findings `C2-01`…, same format as Task 2. Task 6 consumes it.

- [ ] **Step 1: Repeat Task 2 against Cycle-1 screenshots and code**

Impeccable `audit` + `critique` again (score must be ≥ Cycle 1 or the delta explained); Pro Max categories 1–10 again, with extra attention to regressions: new focus traps, target-size changes, contrast on changed tokens, motion introduced in Cycle 1.
Expected: findings file; explicitly list "Cycle-1 fixes verified good" vs regressions vs carry-over.

- [ ] **Step 2: Commit**

```bash
git add docs/qa/ui-ux-audit/cycle-2-findings.md
git commit -m "docs: cycle 2 UI/UX audit findings"
```

### Task 6: Cycle 2 fixes

**Files:**
- Modify: per Cycle-2 findings (same surface files as Task 3)

**Interfaces:**
- Consumes: `cycle-2-findings.md` (Task 5).
- Produces: fixed UI; findings dispositioned fixed / wont-fix-with-reason.

- [ ] **Step 1: Fix critical/high, then medium; low-risk polish**

Same rules as Task 3 (craft-floor first, per-surface screenshots, baselines only for intended diffs).
Expected: all findings dispositioned.

- [ ] **Step 2: Commit per surface or finding group**

```bash
git commit -m "fix(ui): cycle 2 — <surface> (<finding ids>)"
```

### Task 7: Cycle 2 verify and final report

**Files:**
- Create: `docs/qa/ui-ux-audit/report.md`

**Interfaces:**
- Consumes: Cycle-2 fixes (Task 6).
- Produces: final report + green gates; closes the spec.

- [ ] **Step 1: Full gates + screenshot pass**

Run: `npm run validate:content && npm run check && npm test && npm run test:e2e && npm run test:a11y && npm run test:visual`
Re-shoot into `docs/qa/ui-ux-audit/cycle-2/`; re-check all five Review Focus items.
Expected: all pass; final critique score recorded.

- [ ] **Step 2: Write final report**

`report.md`: per-surface before/after scores, findings fixed by cycle, deliberate wont-fixes, remaining known issues, gate results.
Expected: report answers "what was wrong, what changed, what's left" in one file.

- [ ] **Step 3: Commit**

```bash
git add docs/qa/ui-ux-audit/report.md docs/qa/ui-ux-audit/cycle-2-findings.md
git commit -m "docs: cycle 2 verification and final UI/UX audit report"
```

## Self-Review

- Spec coverage: two cycles ✓ (Tasks 2–4, 5–7), both skills ✓ (Tasks 1–2, 5), polish freely ✓ (Tasks 3, 6), non-goals honoured via Global Constraints (no sim/copy/dep changes without a UX-finding justification), verification per cycle ✓ (Tasks 4, 7). Global install ✓ (Task 1 Step 1).
- Review Focus items map to checks: keyboard/focus → Tasks 2/5 audits + 4/7 screenshot pass; touch targets → Pro Max category 2 + 390px shots; reduced motion → category 7 + manual check; contrast/colour-alone → category 1 + shots; session-state preservation → diff constraint in Tasks 3/6 (presentation-only edits; any `src/ui` logic edit must be called out in findings).
- No unresolved placeholders: finding IDs, files, and commands are concrete; unknown findings are legitimately produced by Task 2/5 interfaces rather than guessed here.
