# Test Suite, CI Pipeline and Project Docs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take the project from 164 headless/build-output tests and a one-job CI to a full regression safety net (unit/property, E2E browser, visual, accessibility, perf smoke, security/config gates) running in a multi-job CI pipeline, with MIT licence and complete contributor documentation.

**Architecture:** Keep Vitest headless core as the fast inner loop. Add Playwright for browser-level flows against `astro preview`, Playwright screenshots for visual regression with reviewed baselines, and axe-core for accessibility checks. CI splits into parallel jobs (verify-with-coverage, e2e, audit) sharing an npm cache; Dependabot keeps Actions/npm current. Docs (MIT, README, CONTRIBUTING) land in this pass; the heavier test tasks execute next under this plan.

**Tech Stack:** Vitest + @vitest/coverage-v8, Playwright (@playwright/test, pinned), axe-core, GitHub Actions, npm audit (informational until transitive domutils advisories clear), Vercel previews remain the screenshot acceptance environment per spec.

**Spec:** `docs/superpowers/specs/2026-12-25-timepiece-simulator-design.md` (Verification + governance sections); existing baseline: 16 test files / 164 tests green, `docs/qa/launch-checklist.md`, `docs/qa/user-test-protocol.md`, `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (canonical copy — E2E/a11y assertions use its exact strings).

**Status of this plan's scope:** Task 1 (docs + CI baseline) is executed in the same pass as writing this plan. Tasks 2–7 are the full test-suite build-out, executed next.

## Global Constraints

- Existing suites stay green throughout: `npm run validate:content`, `npm test`, `npm run build`, `npx astro check` — CI runs all four on every PR.
- Copy assertions use exact strings from the copy doc (sentence case; no ALL-CAPS app copy — the content gate already enforces this).
- No test may depend on a GPU: perf gates that need reference hardware stay manual (`docs/qa/launch-checklist.md`); CI perf checks are budget assertions on geometry/draw-call counts only.
- Visual baselines are Linux-rendered in CI; a baseline update is a reviewed PR change, never an auto-commit from CI.
- Coverage thresholds ratchet only upward; start from measured baseline, never set a threshold the current tree fails.
- Dependencies pinned via lockfile (`npm ci` everywhere); Playwright browsers installed in CI with cache keyed on lockfile+version.
- `npm audit` is informational (`continue-on-error`) until the domutils/astro transitive advisories clear without a breaking downgrade — recorded risk, revisited monthly via Dependabot PRs.
- MIT licence: `LICENSE` at repo root, holder "Timepiece Simulator contributors", year of first publication 2026. Third-party font (Silkscreen OFL) licence file stays in `public/fonts/OFL.txt` and is not covered by MIT (OFL governs the font).
- CI permissions: `contents: read` default; no job gets write permissions in v1 (no auto-merge, no auto-release).

## Review Focus

1. **Solver edge graphs** (self-mesh, dense cycles, huge tooth counts) produce NaN/division blowups instead of locked states — fuzz invariants in Task 2, a user would see frozen or exploding wheels.
2. **A snapped mesh that the solver then rejects** (magnet tolerance vs solver tolerance drift) — E2E drag test in Task 3 exercises the seam end-to-end.
3. **Pixelation regressions shipped blind** — visual baselines in Task 4; a user sees mush where pallet stones were.
4. **Keyboard/AT users stranded** (tray placement path, aria-live captions) — Task 5 axe + keyboard E2E; a mouse-only user never notices.
5. **CI green but production broken** (headers/404/preview semantics only verifiable deployed) — Task 6 config tests + Task 7 preview smoke URL recorded in launch checklist.

## File Structure

```
LICENSE                                  MIT text (this pass)
README.md                                Expanded: architecture, testing, CI, docs map (this pass)
CONTRIBUTING.md                          Dev loop, gates, copy-tone rule, commit style (this pass)
SECURITY.md                              Static-site threat note + reporting (this pass)
.github/workflows/ci.yml                 Multi-job pipeline (this pass)
.github/dependabot.yml                   npm + actions weekly (this pass)
.github/pull_request_template.md         Exists — extend with test-evidence checklist (Task 8)
vitest.config.ts                         Coverage config (Task 2)
tests/e2e/*.spec.ts                    Playwright flows (Task 3)
tests/visual/*.spec.ts + baselines/    Screenshot regression (Task 4)
tests/a11y/*.spec.ts                   axe checks (Task 5)
src/sim/__tests__/solver-fuzz.test.ts  Property/fuzz invariants (Task 2... see Task numbering below)
docs/qa/test-strategy.md               Suite map, how to run/update baselines (Task 8)
```

---

### Task 1: Licence, README, CONTRIBUTING, SECURITY, CI baseline (this pass)

**Files:** Create `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`, `.github/dependabot.yml`; Modify `README.md`, `.github/workflows/ci.yml`
**Interfaces:** Consumes existing scripts (`validate:content`, `test`, `build`, `check`). Produces CI jobs `verify` (check+validate+test+build+artifact) and `audit` (informational), concurrency cancel-in-progress, `permissions: contents: read`.

- [ ] **Step 1:** Add MIT `LICENSE` (holder above).
- [ ] **Step 2:** Expand README: architecture map, test-suite summary, CI jobs, docs index, licence note (font OFL separate).
- [ ] **Step 3:** Add CONTRIBUTING (dev loop, gates, tone rule pointer to copy doc, commit style from git history) and SECURITY (static surface, no accounts/data; report privately to maintainer once remote exists).
- [ ] **Step 4:** Upgrade CI: triggers `push: branches [main]`, `pull_request`; concurrency per-ref cancel; `verify` job (checkout v4, setup-node 22 cache npm, `npm ci`, validate, check, test, build, upload `dist` artifact 7d); informational `audit` job (`npm audit --audit-level=high`, `continue-on-error: true` with comment citing domutils advisories).
- [ ] **Step 5:** Dependabot weekly for npm + github-actions, grouped minor/patch.
- [ ] **Step 6:** Validate YAML parses; run `npm test` locally green; commit `add mit licence, docs, full ci pipeline`.

### Task 2: Coverage baseline + solver property/fuzz suite

**Files:** Create `vitest.config.ts`, `src/sim/__tests__/solver-fuzz.test.ts`; Modify `package.json` (+@vitest/coverage-v8 pinned), CI `verify` job (`--coverage` + artifact)
**Interfaces:** Consumes `solveTrain` (Task 5 core). Produces coverage thresholds per directory (`src/sim/**` lines ≥90%, `src/ui/**` ≥70%, `src/render/**` ≥60% — adjusted to measured baseline ±0, recorded in test-strategy doc) and seeded-PRNG fuzz invariants.

- [ ] **Step 1:** Write failing fuzz test: seeded generator builds random instance graphs (≤12 shafts, random teeth/module/positions from registry values); assert for every run: no NaN/Infinity in any shaft/period, every reported cycle product check exact-rational consistent or locked, two runs identical (determinism), solver terminates <1s. Include named edges: self-mesh, two pinions one wheel, 999-tooth spare.
- [ ] **Step 2:** Run, verify failures (if any) pinpointed; fix solver defects found, never weaken invariants to fit bugs.
- [ ] **Step 3:** Add coverage config + thresholds from today's measured baseline; wire CI artifact upload, thresholds fail the job.
- [ ] **Step 4:** Run full suite + coverage locally and in CI; commit `add solver fuzz suite and coverage gates`.

### Task 3: Playwright E2E — critical user flows

**Files:** Create `playwright.config.ts`, `tests/e2e/flows.spec.ts`, `tests/e2e/deep-links.spec.ts`; Modify `package.json` (+@playwright/test pinned), CI (new `e2e` job: install chromium, `npx playwright install --with-deps chromium` cached)
**Interfaces:** Consumes built site via `astro preview` on a fixed port (config `webServer`). Produces flows using exact copy-doc strings.

- [ ] **Step 1:** Write failing specs first: (a) landing → simulator → load example → Play at Study → caption "It's ticking" appears, pause mid-beat freezes phase label; (b) drag barrel→centre (synthetic pointer at computed canvas coords from debug readout) ⇒ magnet snap + "Power is waiting" caption; (c) `?part=pallet-fork` on empty plate highlights tray, on non-empty never clears; `?train=example` on non-empty shows Replace/Keep mine; (d) Learn part page Try-it CTA lands in simulator with part highlighted; (e) 404 page + links; (f) rim-flick sets amplitude readout >0.
- [ ] **Step 2:** Run E2E, verify failures are real app gaps (fix app, not assertions, unless copy doc says otherwise).
- [ ] **Step 3:** Green locally headless; wire CI e2e job (separate job, artifacts on failure: trace+screenshots).
- [ ] **Step 4:** Commit `add playwright e2e critical flows`.

### Task 4: Visual regression baselines

**Files:** Create `tests/visual/simulator.spec.ts`, `tests/visual/__snapshots__/*.png` (reviewed baselines)
**Interfaces:** Consumes Task 3 harness. Produces baseline set: example train at default framing (1440×900), escapement max-zoom, landing desktop, Learn part page; tolerance: pixel diff ≤0.1% + antialiasing allowance via Playwright `toHaveScreenshot({maxDiffPixelRatio: 0.001})`.

- [ ] **Step 1:** Capture candidate baselines locally; inspect each PNG by eye (coordinator review) — reject mush/implausible renders before committing baselines.
- [ ] **Step 2:** Run suite twice (idempotent green); document update procedure (`npx playwright test tests/visual --update-snapshots` + human review) in test-strategy doc.
- [ ] **Step 3:** CI runs visual job; failures upload diff artifacts. Commit `add visual regression baselines`.

### Task 5: Accessibility automation

**Files:** Create `tests/a11y/axe.spec.ts` (+ axe-core devDep), keyboard-flow cases inside `tests/e2e/keyboard.spec.ts`
**Interfaces:** Consumes Playwright pages from Task 3. Produces: zero serious/critical axe violations on `/`, `/learn`, one part page, `/simulator` (empty + example-loaded states); keyboard E2E: Tab to tray item → Enter places at centre → arrows nudge → Space plays; captions region `aria-live` present; focus-visible assertion on transport buttons.

- [ ] **Step 1:** Write failing axe/keyboard specs; fix app violations (labels, landmarks, focus) — copy fixes must come from the copy doc, not invented strings.
- [ ] **Step 2:** Green locally + CI job segment; record any accepted-risk findings in test-strategy doc with rationale.
- [ ] **Step 3:** Commit `add accessibility automation`.

### Task 6: Perf smoke gates that CI can actually run

**Files:** Create `src/render/__tests__/budgets.test.ts`; Modify `docs/qa/launch-checklist.md` (reference-hardware protocol link)
**Interfaces:** Consumes renderer geometry cache keys (Task 9). Produces budget assertions: distinct geometries per `(type,teeth,module)` ≤ variants used; draw-call estimate per part ≤ stated cap; no shadow-map usage (grep/source assert); overlay is single 2D layer (DOM count assert).

- [ ] **Step 1:** Write failing budget tests against current renderer stats hooks (add a `rendererStats()` test-only export if absent).
- [ ] **Step 2:** Green; document that p95 frame-time gate remains manual on reference hardware per spec (CI runners are not representative) — checklist unchanged.
- [ ] **Step 3:** Commit `add render budget smoke gates`.

### Task 7: Security/config gate expansion

**Files:** Modify `tests/vercel.test.ts` (or new `tests/security-config.test.ts`)
**Interfaces:** Consumes `vercel.json`, `dist/` output. Produces assertions: CSP header value exact, immutable HTML-excluded cache rules, no `innerHTML` sinks in `src/` (source grep), all external links `rel="noopener"`, no secrets/env files tracked (`git ls-files` guard), `?debug=1` markers absent from production build output.

- [ ] **Step 1:** Write failing assertions for any currently-missing items; fix app/config, not tests.
- [ ] **Step 2:** Green in CI verify job. Commit `expand security and config gates`.

### Task 8: Test-strategy doc, PR template, launch checklist refresh

**Files:** Create `docs/qa/test-strategy.md`; Modify `.github/pull_request_template.md`, `docs/qa/launch-checklist.md`, `README.md` (suite map links)
**Interfaces:** Consumes Tasks 2–7 outputs. Produces: suite map (what runs where, runtimes), baseline-update procedure, coverage-threshold rationale, manual gates still required (reference-hardware perf, user test), PR template evidence checklist (tests run, screenshots, copy-doc conformance).

- [ ] **Step 1:** Write test-strategy doc from measured CI runtimes.
- [ ] **Step 2:** Update PR template + launch checklist cross-links; README suite summary matches reality.
- [ ] **Step 3:** Full local mirror of CI green; commit `document test strategy and pr evidence checklist`.

## Self-review

1. **Coverage of the ask:** full test suite planned (Tasks 2–7: fuzz/property, E2E, visual, a11y, perf-smoke, security) + CI pipeline (Tasks 1, 3–7 jobs) + MIT/README/CONTRIBUTING/SECURITY (Task 1, executed this pass). No spec section unmapped: Verification → Tasks 2–8; governance B11 → Tasks 1, 7; launch checklist/manual gates preserved, not automated away (explicitly: GPU perf, user test).
2. **Step scan:** each step is one checkable action with exact files/commands; algorithms the tests don't determine (fuzz generator shape, baseline tolerances) are pinned in Interfaces/Constraints, bodies left to implementer.
3. **Type consistency:** script names (`validate:content`, `test`, `build`, `check`) reused verbatim from package.json; new scripts named once (`test:e2e`, `test:visual`, `test:a11y` via playwright config projects — implementer wires in Task 3 and later tasks consume those names).
4. **Review Focus:** each of the 5 lines has a owning task test (T2 fuzz, T3 drag-seam E2E, T4 visual, T5 a11y/keyboard, T7 preview-safe config gates + checklist).
5. **Proportion:** plan is shorter than the test code it will produce (signatures + assertions, no bodies); Task 1 executed immediately because licence/docs/CI-baseline are unambiguous.
