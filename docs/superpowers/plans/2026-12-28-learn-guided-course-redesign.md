# Learn Guided Course Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle `/learn/guided/` as a course home page: remove the barrel-to-balance strip at the top, give learners one obvious Start/Continue action, group the individual steps so they can be browsed or jumped into directly, and show which steps they have visited in this browser tab.

**Architecture:** Static Astro pages stay the source of truth. `src/pages/learn/guided/index.astro` gains a continue panel above a grouped step list derived from the existing `GUIDED_STEPS` and `LEARN_GROUPS` data in `src/data/learn.ts`; no step, slug, or route changes. A small plain script in `public/scripts/guided-progress.js` (the same pattern as `learn-menu.js`, required because the production CSP forbids inline scripts) records visited guided slugs in `sessionStorage` on step pages and reflects them on the index. `PowerFlowStrip` is removed from both guided templates and then deleted, since those are its only usages.

**Tech Stack:** Astro 7.5.3, TypeScript 6, plain deferred public JavaScript, Playwright 1.66 e2e/a11y/visual, Vitest 5.

**Spec:** `docs/superpowers/plans/2026-12-27-learn-two-paths.md` (goal, constraints lines 15-20, Decision 4 line 387), `docs/superpowers/specs/2026-12-25-timepiece-copy.md` §2.1 (guided path row) and §3.14 (guided lessons), `DESIGN.md` (tokens, widths, motion, focus rules), `CONTRIBUTING.md` (copy-doc-first rule).

## Global Constraints

- Preserve every existing route and link: `/learn/guided/`, `/learn/guided/<slug>/` for every `GUIDED_STEPS` slug including `overview`, `/learn/parts/<slug>/` cross-links, prev/next step navigation, try-it simulator deep links (`/simulator?part=<slug>`, `?train=example`), and the `/learn` hub choice. This plan is additive and presentational only.
- Copy first: every new string is written into the copy doc (§3.14 amendment) before code. Sentence case, British English, full stops, no em dashes, digits for counts. No new horology facts, dates, or numbers; the step count is generated from `READING_ORDER.length`, never typed.
- Visual system unchanged: `var(--*)` tokens only, brass (`--brass`) sole accent, Silkscreen headings, 44rem read measure (`read` prop stays), 44px targets, 2px brass `:focus-visible`, no shadows, state never conveyed by colour alone (visited gets a check glyph plus the word "Visited").
- No accounts, no backend, no new dependencies. JavaScript must not be required to read or navigate any step: without the script, the index shows the plain Start action and the full step list.
- Persistence boundary (see Open assumption): `sessionStorage` only, following Decision 4 of the 2026-12-27 plan ("The documented upgrade path, if ever wanted, is `sessionStorage` visited-step ticks scoped to the tab session"). No `localStorage`, matching the settled no-persistence-beyond-the-tab rule in `SECURITY.md` and the simulator spec.

## Open assumption (needs confirmation before Task 2)

The request says learners should "keep track of progress" but does not say across reloads or devices. **Assumption recorded here: progress is session-scoped.** A learner who visits steps and reloads within the same tab sees their visited ticks and a Continue action; closing the tab, opening a new tab, or switching device starts again. This is the only scope the current architecture and plans permit without reversing a settled decision: `localStorage` or accounts would contradict the 2026-12-27 plan line 20, its Decision 4, and `SECURITY.md` ("no persistence beyond the browser tab"). If cross-reload or cross-device progress is wanted instead, it needs its own spec amending those decisions first; do not fold it into this redesign.

"Progress" here also means **visited a step page**, not answered its recall prompt. The recall prompt is a native `<details>` with no scoring (2026-12-27 plan Decision 1); tracking answers would be a quiz feature, which is out of scope.

## Approaches considered

- **A. Course home page (recommended).** Remove the strip. Top of the page becomes a continue panel: lead copy, one filled-brass primary action ("Start with the barrel" before any visit, "Continue with <next step title>" after), step count, and (only after script runs) visited count plus a Reset action. Below it, "All steps" lists every step grouped by the existing `LEARN_GROUPS` job headings, each row keeping its number, lesson title, and intro. Overview is presented as a short unnumbered entry above the groups, not as step 1. Trade-off: needs the small progress script; without JavaScript the primary action is plain Start.
- **B. Restyle the strip as a progress mini-map.** Rejected: the user dislikes the top sequence itself, and the strip only shows 7 of the 13 steps (it omits hairspring, bridges, mainplate, dial, hands), so as a map it misleads. Its orientation job is fully covered by the step kicker text ("Step N of 13") already on every step page.
- **C. Single-page accordion course (all lessons on one page).** Rejected: it breaks the preserved routes, part-page cross-links, prev/next navigation, and the static no-JavaScript reading requirement for no benefit the grouped list does not already give.

## Current state (what owns the layout today)

| Area | File | Current behaviour |
|---|---|---|
| Course index | `src/pages/learn/guided/index.astro` | H1, lead, `<PowerFlowStrip />`, then one flat `<ol>` of all 14 `GUIDED_STEPS` rows. No primary action, no grouping, no progress. |
| Step page | `src/pages/learn/guided/[step].astro` | Breadcrumb, step kicker, `PartArticle`, strip inside the article slot (overview variant too), recall `<details>`, try-it panel, prev/next nav. |
| The disliked strip | `src/components/PowerFlowStrip.astro` | 7-node barrel to balance chip row, `aria-hidden`, pulse animation on current node. Used only by the two files above. |
| Data | `src/data/learn.ts` | `GUIDED_STEPS` (overview + 13 steps in `READING_ORDER`), `LEARN_GROUPS` (6 job groups with slugs), `guidedIndexForSlug`, `guidedStepForSlug`. No change needed. |
| Layout/tokens | `src/layouts/BaseLayout.astro` | `:root` tokens, `read` 44rem measure, global focus rules, loads `/scripts/learn-menu.js` defer. No change needed. |
| Article body | `src/components/PartArticle.astro` | Shared by guided steps and part pages. Untouched. |
| Tests | `tests/e2e/learn-paths.spec.ts` | Hub choice to barrel and centre, recall by keyboard, try-it deep link, reference anchors and part-to-guided link. |

## Review Focus

- Storage throws or is unavailable (private mode, blocked cookies/storage): page must degrade to the plain static list with Start, never a script error or blank progress panel.
- A fresh tab or new browser context must show Start, not a stale Continue: progress is session-scoped by design, and the e2e test pins both halves.
- Visited state must not be colour alone: check glyph plus visible "Visited" text on the row, and the count is text ("3 of 13 steps visited").
- Removing the strip must not strand orientation: step pages keep the "Step N of 13 in the guided path" kicker, and prev/next keep working from overview to hands.
- At 390px the continue panel and first group heading must be reachable without the panel pushing the step list out of a reasonable scroll; no horizontal overflow from long lesson titles.

---

### Task 1: Copy for the course home page (copy doc first)

**Files:**
- Modify: `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (§3.14 amendment)

**Interfaces:**
- Produces the exact strings Task 3 renders. Proposed additions, sentence case, no em dashes:
  - Section heading: `All steps`
  - Primary action before visits: `Start with the barrel` (already the step 1 title, no new invention)
  - Primary action after visits: `Continue with {step title}` (generated)
  - Progress line: `{visited} of {partStepCount} steps visited` (generated, digits)
  - Panel count line before any visit: `{partStepCount} steps` (generated, digits)
  - Row state word: `Visited`
  - Reset action: `Reset progress`
  - Overview entry label: reuse the existing overview title `Start with the whole movement`; no new lead copy (the §2.1 guided row body stays the page lead).

- [ ] **Step 1:** Add the strings above to §3.14 as a course-home amendment dated 2026-12-28, noting the strip removal and the sessionStorage assumption.
- [ ] **Step 2:** Check no string introduces a fact, date, or count not already in §3.14 or generated from `READING_ORDER.length`.
- [ ] **Step 3: Commit**

```bash
git add docs/superpowers/specs/2026-12-25-timepiece-copy.md
git commit -m "spec guided course home copy and session progress"
```

### Task 2: Progress script

**Files:**
- Create: `public/scripts/guided-progress.js`

**Interfaces:**
- Consumes: (step pages) an element with `data-guided-step="<slug>"`; (index) `[data-guided-progress]` container, `[data-guided-continue]` link, rows `[data-guided-row="<slug>"]`, optional `[data-guided-reset]` button.
- Produces: storage key `clockwork:guided-visited:v1` holding a JSON array of slugs. On a step page it appends the slug if absent. On the index it sets `data-visited` and unhides the visited marker on matching rows, writes the `{visited} of {total} steps visited` line, points the primary link at the first unvisited part step with text `Continue with {title}` (title read from the row's `data-guided-title`), and wires Reset to clear the key and restore Start state. All storage access wrapped in `try/catch`; on failure it exits silently leaving static markup untouched. Follow the plain-file pattern of `public/scripts/learn-menu.js` (no modules, no inline script, CSP `script-src 'self'`).

- [ ] **Step 1: Write the script** with the contract above. `overview` is recorded only if visited, but Continue always targets the first unvisited *part* step (overview has no number and is never counted in `{visited} of 13`).
- [ ] **Step 2: Run `npm run check`** (Astro check passes; the script is static and not type-checked).
- [ ] **Step 3: Commit**

```bash
git add public/scripts/guided-progress.js
git commit -m "add session-scoped guided progress script"
```

### Task 3: Course home page layout

**Files:**
- Modify: `src/pages/learn/guided/index.astro`

**Interfaces:**
- Consumes: `GUIDED_STEPS`, `READING_ORDER`, `LEARN_GROUPS` from `src/data/learn.ts`; script contract from Task 2.
- Produces: `/learn/guided/` with (1) eyebrow, H1, and existing lead unchanged; (2) continue panel: primary link `Start with the barrel` to `/learn/guided/mainspring-barrel/` with `data-guided-continue`, generated count line `{partStepCount} steps`, hidden-until-script progress line and Reset button; (3) overview entry linking `/learn/guided/overview/` using its existing title and intro; (4) `All steps` heading then one group section per `LEARN_GROUPS` entry, each row a link to `/learn/guided/<slug>/` showing step number, lesson title, intro, and a hidden visited marker (`&#10003; Visited`). Rows carry `data-guided-row` and `data-guided-title`. Loads `<script src="/scripts/guided-progress.js" defer>`.

- [ ] **Step 1: Replace the strip and flat list** with the continue panel, overview entry, and grouped list. Step numbers come from position in `GUIDED_STEPS` as today (`Step N of 13` text kept for continuity with the e2e assertions).
- [ ] **Step 2: Restyle within tokens.** Panel uses the established panel language (`--panel`/`--panel-deep`, 1px `--border`, 0.375rem radius, 1.25rem padding); primary link is the one filled-brass action (same treatment as `.step-cta` on step pages); group headings are Silkscreen h2s; rows stay 44px+ with brass focus ring. No new colours, no shadows, no motion beyond existing hover transitions.
- [ ] **Step 3: Verify no-JavaScript rendering** by disabling script in a browser or viewing source: Start link, overview link, and all 13 rows present and navigable.
- [ ] **Step 4: Commit**

```bash
git add src/pages/learn/guided/index.astro
git commit -m "restyle guided index as a course home page with grouped steps"
```

### Task 4: Remove the strip from step pages and delete the component

**Files:**
- Modify: `src/pages/learn/guided/[step].astro`
- Delete: `src/components/PowerFlowStrip.astro`

**Interfaces:**
- Consumes: `data-guided-step={step.slug}` on the page (on a dedicated element the script finds) and the Task 2 script tag on every step page including overview. The script may record `overview`, but counting and Continue always exclude it because it is not a numbered part step.
- Produces: step pages unchanged except: strip import and both usages removed (overview branch and `PartArticle` slot), `.strip-wrap` styles removed, progress script loaded. Breadcrumb, kicker, recall, try-it, reference link, and prev/next all untouched.

- [ ] **Step 1:** Remove the strip from `[step].astro`; confirm `grep -r PowerFlowStrip src/` returns nothing, then delete the component file.
- [ ] **Step 2:** Add `data-guided-step` and the deferred script tag.
- [ ] **Step 3: Commit**

```bash
git add src/pages/learn/guided/[step].astro src/components/PowerFlowStrip.astro
git commit -m "remove power flow strip from guided pages"
```

### Task 5: E2E coverage for start, continue, and session scope

**Files:**
- Modify: `tests/e2e/learn-paths.spec.ts`

**Interfaces:**
- Consumes: rendered pages from Tasks 3-4. Existing tests stay unchanged except the first test still expects the `Start with the barrel` link on the index (now the primary action).

- [ ] **Step 1: Add the progress flow test**

```ts
test('guided index starts at the barrel, then continues after a visit', async ({ page }) => {
  await page.goto('/learn/guided/');
  await expect(page.locator('.power-flow-strip')).toHaveCount(0);
  await page.getByRole('link', { name: 'Start with the barrel' }).click();
  await expect(page).toHaveURL(/\/learn\/guided\/mainspring-barrel\/$/);
  await page.goto('/learn/guided/');
  await expect(page.getByRole('link', { name: 'Continue with Meet the centre wheel' })).toBeVisible();
  await expect(page.locator('[data-guided-progress]')).toContainText('1 of 13 steps visited');
  await expect(page.locator('[data-guided-row="mainspring-barrel"]')).toContainText('Visited');
});
test('guided progress does not leak into a fresh tab', async ({ page, context }) => {
  await page.goto('/learn/guided/centre-wheel/');
  const fresh = await context.browser()!.newContext();
  const freshPage = await fresh.newPage();
  await freshPage.goto('/learn/guided/');
  await expect(freshPage.getByRole('link', { name: 'Start with the barrel' })).toBeVisible();
});
```

- [ ] **Step 2: Add a reset assertion** to the first new test: click `Reset progress`, expect the Start link back and no `Visited` text on the barrel row.
- [ ] **Step 3: Run the verification commands below.** Fix failures in the owning task's files, not by weakening assertions.
- [ ] **Step 4: Commit**

```bash
git add tests/e2e/learn-paths.spec.ts
git commit -m "cover guided start, continue, and session-scoped progress"
```

### Task 6: Visual and a11y baselines

**Files:**
- Modify: `tests/visual/simulator.spec.ts` (guided index baseline), `tests/a11y/axe.spec.ts` (guided index), snapshots under `tests/visual/__snapshots__/`

- [ ] **Step 1:** Screenshot `/learn/guided/` at 1440x900 and 390x844 after eyeballing: primary action visible without scrolling at 390px, group headings scannable, no strip anywhere, no horizontal overflow.
- [ ] **Step 2:** Add the guided index to the a11y sweep (zero serious/critical) and update its visual baseline individually (`-g "<test>" --update-snapshots`), never blanket.
- [ ] **Step 3: Commit**

```bash
git add tests/visual/simulator.spec.ts tests/a11y/axe.spec.ts tests/visual/__snapshots__/
git commit -m "add guided course home visual and a11y coverage"
```

## Verification

Two project commands verify the whole redesign:

1. **`npm run test:e2e`** — builds the site, serves it with `astro preview`, and runs the Playwright e2e project. Covers the hub-to-guided choice, barrel-to-centre walk, Start/Continue/visited/reset flow, fresh-tab session scope, recall prompt by keyboard, try-it simulator deep link, and the reference path plus part-page back-link (`tests/e2e/learn-paths.spec.ts`), along with the rest of the site flows.
2. **`npm test`** — builds the site (`node scripts/build-captions.mjs && astro build`) and runs Vitest. Covers static generation of every guided step route from `GUIDED_STEPS`, sitemap entries, `READING_ORDER` equality with the captions mirror, and the site content assertions that pin headings and links on Learn pages.

`npm run test:a11y` and `npm run test:visual` (Task 6) are the supporting checks for the redesigned index at desktop and mobile widths.

## Out of scope

- Cross-reload or cross-device progress, accounts, or `localStorage` (see Open assumption; needs its own spec reversing settled decisions).
- Scoring or tracking recall answers; simulator changes; new step content or routes.
- Any change to `/learn` hub, part pages, timeline, or `PartArticle` beyond the strip removal on guided step pages.
- Restyling other Learn pages to match; if the course home pattern works, rollout is a separate decision.
