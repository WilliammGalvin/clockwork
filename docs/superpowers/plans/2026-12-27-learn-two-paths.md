# Learn Two Paths Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give visitors a choice at `/learn`: a guided curriculum that walks through a complete watch movement from first principles to a running, readable watch, or the existing grouped reference of individual part pages.

**Architecture:** A curriculum data model in `src/data/learn.ts` derives its order from the existing `READING_ORDER` (power flow) and maps each step to an existing LearnPage content file, so no horology prose is duplicated. New routes `/learn/guided` and `/learn/guided/[step]` reuse the part-page frontmatter (role, connections, in-simulator, key numbers, sourced history) through a shared article component extracted from `src/pages/learn/parts/[slug].astro`. A small `PowerFlowStrip` component shows movement direction and the current step with subtle CSS motion that is fully removed under `prefers-reduced-motion`. Existing routes, slugs, anchors, and deep links are preserved.

**Tech Stack:** Astro 7.5.3, TypeScript 6, Astro content collections, Vitest 5, Playwright 1.66 (e2e/visual/a11y), `scripts/validate-content.mjs` gates.

**Spec:** `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (§0 voice, §2 Learn index, §3 part pages, §4 timeline), `docs/superpowers/specs/2026-12-25-timepiece-simulator-design.md` (Horology learning pages, Audit 3 §6), `CONTRIBUTING.md` (copy rules), `DESIGN.md` (tokens, widths, motion rules).

## Global Constraints

- Copy is specified in `docs/superpowers/specs/2026-12-25-timepiece-copy.md` first, then code (`CONTRIBUTING.md:37-39`). Sentence case, British English, full stops not exclamation marks, no em dashes anywhere in new or edited copy (2026-12-27 amendment), digits for counts, one word per part.
- Every horology fact (date, number, claim) must trace to an existing audited source in the spec docs or a new content-file history item carrying `date` + `text` + `sourceUrl` (`validate-content` gate). No invented numbers. Where the simulator simplifies, the copy says so in the same breath.
- Tier-1 lines stay ≤7 words. New curriculum intros: ≤25 words each, one idea per step, written for a first-time reader who has not met the terms yet (explain *arbor*, *staff*, *pinion* on first use, then reuse).
- Preserve all existing routes and links: `/learn`, `/learn/parts/<slug>`, `/learn/timeline` and its anchors, `?part=`/`?train=example` simulator deep links, timeline `seeAlso` anchors. New routes are additive only.
- Visual system unchanged: `var(--*)` tokens only, brass sole accent, Silkscreen headings, 44rem read measure, 44px targets, 2px brass focus, no shadows for elevation, no second accent. State is never colour alone (`DESIGN.md` Border Is Silent / One Accent rules).
- No persistence (no localStorage progress in v1, matching the simulator's settled no-save rule), no accounts, no new dependencies, no JavaScript required to read or navigate the curriculum (static prerender; `<details>` for recall prompts).

## Research basis

- **Power-flow sequence is the standard teaching order.** Public horology courses and references teach the movement from power source to regulator: mainspring barrel → going train wheels/pinions → escape wheel → pallet fork → balance and hairspring → structure and dial/hands (Smiths Watches, *Watchmaking 101*; Targa Journal, *How a Mechanical Watch Movement Works*; Horopedia, *Watch movement and its components*). The repo's `READING_ORDER` already encodes exactly this order, so the curriculum formalises it rather than inventing a new one. Sources opened for this plan: targa.com/journal/horology/how-a-mechanical-watch-movement-works, thehorologue.com/article/movement-overview.html, horopedia.org/watch-movement/, smiths.watch/pages/watchmaking-101, atlas.watchmuseum.org/academy/how-a-mechanical-watch-works.
- **Novices learn better from guided, worked sequences first.** Instructional-design research consistently finds worked-example and explicit-instruction-first approaches beat unguided problem solving for novices (example–problem pair studies; Kirschner, Sweller & Clark, *Putting Students on the Path to Learning*, American Educator 36(1) 2012). This supports a *guided* path for first contact, with the grouped reference retained for lookup once a schema exists. Sources: sciencedirect.com/science/article/abs/pii/S0361476X1000055X, link.springer.com/article/10.1007/s10212-019-00445-5, files.eric.ed.gov/fulltext/EJ971752.pdf.
- **`teach` skill principles applied (not its file workspace):** short self-contained lessons with one tangible win each; knowledge first, then practice with tight feedback. Mapped to this repo: one curriculum step = one lesson, the "practice with feedback" is the existing simulator try-it deep link per step, and the part pages double as the reference documents (glossary-like key numbers). Retrieval practice is honoured lightly (one recall prompt per step, native `<details>`, no quiz engine) — see Decisions recorded.
- **Existing audit position to supersede explicitly:** the simulator design spec defers a "how a watch works narrative page" and quizzes. This plan is that narrative, delivered as a sequenced path over existing part content rather than a new long-form page. The copy doc amendment (Task 2) records the supersession.

## Review Focus

- A visitor arriving from the landing hero ("Horology" → /learn) must see the choice immediately and understand both options in one screen, at 390px without scrolling past a wall of text. Test: hub screenshot review (Task 8).
- Curriculum step order must match `READING_ORDER` exactly, or prev/next on part pages and curriculum pages will disagree. Test: data test asserting equality (Task 1).
- Any new sentence containing a date, count, or period is a factual claim: it must reuse a number already in `PartDef` or a sourced history item verbatim. Test: code review checklist in Task 2 plus `validate:content`.
- The movement-direction graphic must never be the only carrier of "where am I": current step needs visible text (`Step N of M`), the strip is `aria-hidden`, and a text equivalent states the flow. Test: a11y spec + screenshot (Tasks 4, 8).
- Motion must stop completely under `prefers-reduced-motion` and must not shift layout when it runs (transform/opacity only). Test: reduced-motion screenshot equals static state (Task 8).

---

## File structure

Grounding in the current repo (all paths repo-relative):

| File | Responsibility now | Change in this plan |
|---|---|---|
| `src/data/learn.ts` | `READING_ORDER`, `LEARN_GROUPS`, `TRY_IT_TEXT`, key-number generators | Add `GUIDED_STEPS` (overview + one entry per `READING_ORDER` slug) with lesson title, intro, recall prompt/answer; tests pin order and copy gates |
| `src/content/parts/*.md` | Single source for part prose incl. sourced history (`sourceUrl`) | No new prose duplication; only if a step needs a fact, it reuses these fields. Any genuinely new fact lands here first with `sourceUrl` |
| `src/pages/learn/index.astro` | Grouped reference index (the current `/learn`) | Add two-path choice at top; groups become the "reference" path under `#reference` |
| `src/pages/learn/parts/[slug].astro` | Part template: role, connections, in-sim, key numbers, history, try-it, prev/next in reading order | Extract shared article sections into `src/components/PartArticle.astro`; add "Step N in the guided path" cross-link |
| `src/pages/learn/guided/index.astro` (new) | — | Step list for the guided path, each row linking to its step page |
| `src/pages/learn/guided/[step].astro` (new) | — | Step lesson: intro, purpose strip, part article, recall prompt, try-it, curriculum prev/next |
| `src/components/PowerFlowStrip.astro` (new) | — | Direction graphic: barrel→…→balance nodes, current step marked in text + fill, subtle pulse motion, reduced-motion off |
| `src/pages/learn/timeline.astro` | Sourced timeline entries | Unchanged (curriculum steps link to existing anchors, no new entries) |
| `src/pages/sitemap.xml.ts` | Sitemap generation | Include curriculum index + step paths |
| `scripts/validate-content.mjs`, `scripts/build-captions.mjs` | Content gates; captions JSON | Extend gate: curriculum fields non-empty, ≤25-word intros, no em dash in curriculum strings; keep the `READING_ORDER` mirror test |
| `docs/superpowers/specs/2026-12-25-timepiece-copy.md` | Copy source of truth | New §2.1 (two paths) + §3.x curriculum lesson copy, written before code |
| `tests/site.test.ts`, `tests/e2e/*`, `tests/visual/*`, `tests/a11y/*` | Build-output, flows, baselines, axe | New assertions/flows/baselines per Verification |

## Data & API contracts

- **Curriculum step shape** (in `src/data/learn.ts`, TypeScript only, no build step):
  ```ts
  export interface GuidedStep {
    /** 'overview', or a slug from READING_ORDER. */
    slug: string;
    /** Lesson headline, sentence case, e.g. 'Start with the barrel'. */
    title: string;
    /** 1-2 sentences, ≤25 words. One idea. First-use terms explained. */
    intro: string;
    /** Retrieval prompt shown collapsed; answer revealed in place. */
    recallQuestion: string;
    recallAnswer: string;
  }
  export const GUIDED_STEPS: GuidedStep[] = [ /* overview first, then READING_ORDER verbatim filter */ ];
  ```
  Invariants (tested): `GUIDED_STEPS.map(s => s.slug)` equals `['overview', ...READING_ORDER]`; every slug resolves to a content entry (or `going-train`, which is LearnPage-only per the design spec §Horology learning pages); every `intro` ≤25 words and contains no `—`.
- **Step → part page mapping:** step pages render the mapped part's frontmatter via the shared `PartArticle` component (role, connections, inSimulator, key numbers from `keyNumbersFor`, history with `sourceUrl`s). The `going-train` overview step reuses the existing going-train LearnPage the same way. No copy is forked.
- **Simulator deep links:** each step's try-it uses the existing `TRY_IT_TEXT[slug]` and `/simulator?part=<slug>` (plus `?train=example&part=<slug>` for escapement steps, mirroring `EXAMPLE_TRAIN_PART_SLUGS`). The final hands step links `?train=example` so the learner sees the assembled, running watch.
- **History facts:** curriculum steps surface the part's existing history items and link to existing timeline anchors (`historyAnchor(slug, date)`). No step introduces a date not already carrying a `sourceUrl` in a content file.
- **Sitemap:** `src/pages/sitemap.xml.ts` gains `/learn/guided` and one path per step. Existing part/timeline paths unchanged.

## Graphics: movement direction and purpose

- **Component:** `PowerFlowStrip.astro`, props `{ currentSlug?: string }`. Nodes in power order: Barrel → Centre → Third → Fourth → Escape → Pallet fork → Balance (7 nodes, labels are part names). The strip is `aria-hidden="true"` decoration; the same information exists as text: each step page states "Step N of M: <Part name>" in its heading area and the intro sentence names the direction ("Power flows from the barrel to this wheel…").
- **States are never colour alone:** completed steps get a filled node plus a check glyph (`✓` text), the current step gets a filled brass node, bold label, and a visible "(this step)" suffix for screen readers via the heading text (strip itself hidden from AT).
- **Motion (3 frames, subtle):** a pulse travels the path using opacity only. Frame A: all nodes at base fill. Frame B: completed nodes lit. Frame C: current node pulses (opacity 1 → 0.55 → 1, 1.6s ease-in-out infinite) with a moving highlight via `animation-delay` per node index. Transforms/opacity only, no layout shift. `@media (prefers-reduced-motion: reduce)`: animation `none`, static fills remain. This satisfies "small number of frames" and the repo's existing reduced-motion rule (`DESIGN.md`: disable hero wheel under reduce).
- **Placement:** curriculum index (full strip, no current step), each step page (current marked), and not on part pages (reference path stays graphic-free apart from the existing reference illustration, matching today's restraint).

## Risks & mitigations

| Risk | Mitigation in this plan |
|---|---|
| Unsupported or misleading horology claims in new lesson copy | Copy-doc-first rule (`CONTRIBUTING.md:37-39`); intros may only restate facts already in part frontmatter or `PartDef` numbers; validator requires `sourceUrl` on any history item; Task 2 checklist reviews every new sentence against its source before code |
| Excessive or unclear copy | Hard caps: intro ≤25 words, recall Q/A ≤20 words each, hub cards ≤2 sentences; gate enforced in `validate-content` extension + unit tests; em dash ban enforced by test on built pages |
| Navigation confusion between paths | One hub (`/learn`) with two labelled choices, reference groups keep their existing headings/slugs under `#reference`; breadcrumbs `Learn / Guided / Step N` on step pages; part pages link *into* the guided path ("Step N in the guided path") rather than replacing prev/next; both paths always one click back to `/learn` |
| Motion accessibility | Reduced-motion kills the pulse entirely; strip is `aria-hidden` with a text equivalent; no focusable elements inside the strip; animation is opacity-only (no vestibular transform travel) |
| Visual inconsistency | Tokens only (`--brass` sole accent, `--border` never carries meaning alone per `DESIGN.md`); 44rem read measure; Silkscreen headings; new pages screenshot-reviewed against existing Learn pages before baselines are accepted |
| Order drift between `READING_ORDER` copies (`learn.ts` vs `scripts/build-captions.mjs`) | Curriculum derives from `READING_ORDER`; existing mirror test stays, plus a new test asserting curriculum order equals it |
| Duplicated prose rotting in two templates | Shared `PartArticle.astro` extraction (Task 5) with the existing part-page visual baseline as the regression guard |

---

### Task 1: Curriculum data model

**Files:**
- Modify: `src/data/learn.ts`
- Test: `src/data/__tests__/learn.test.ts` (new; confirm Vitest picks up `src/**/__tests__` — if not, place under `tests/` following `site.test.ts` conventions)

**Interfaces:**
- Consumes: `READING_ORDER` (existing, `src/data/learn.ts:7-21`).
- Produces: `GuidedStep`, `GUIDED_STEPS`, `guidedStepForSlug(slug): GuidedStep | undefined`, `guidedIndexForSlug(slug): number` (0-based over part steps, -1 when absent). Step 0 is `overview`.

- [ ] **Step 1: Write the failing tests**

```ts
test('curriculum order equals reading order after the overview', () => {
  expect(GUIDED_STEPS.map((s) => s.slug)).toEqual(['overview', ...READING_ORDER]);
});
test('every step intro is short, plain, and dash-free', () => {
  for (const step of GUIDED_STEPS) {
    expect(step.intro.split(/\s+/).length).toBeLessThanOrEqual(25);
    expect(step.intro).not.toContain('—');
    expect(step.title).not.toContain('—');
  }
});
test('slug lookup round-trips', () => {
  expect(guidedStepForSlug('escape-wheel')?.slug).toBe('escape-wheel');
  expect(guidedIndexForSlug('hands')).toBe(READING_ORDER.length - 1);
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npx vitest run src/data/__tests__/learn.test.ts`
Expected: FAIL (exports missing).

- [ ] **Step 3: Implement the data**

Overview step teaches the whole-movement purpose in ≤25 words (power in, counted beats, shown on the dial — restating `going-train` tier lines, no new facts). One step per `READING_ORDER` slug: barrel (power store) → centre (first multiplication, hour) → third → fourth (seconds) → going-train overview (ratios multiply) → escape wheel (steps) → pallet fork (locks/unlocks) → balance (oscillates) → hairspring (sets rate) → bridges → mainplate (structure) → dial (shows the result) → hands (driven by arbors). Recall questions ask for the job of the part just read (e.g. escape step: "What does the escape wheel do once per beat?" / "It advances half a tooth and locks."). Draft all copy in the copy doc first (Task 2 runs before this task's copy is finalised).

- [ ] **Step 4: Run tests**

Run: `npx vitest run src/data/__tests__/learn.test.ts && npm run validate:content`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/data/learn.ts src/data/__tests__/learn.test.ts
git commit -m "add curriculum step data derived from reading order"
```

### Task 2: Copy doc first, then gates

**Files:**
- Modify: `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (new §2.1 two-path hub copy, §3 lesson intros/recalls per step, SEO patterns for curriculum routes)
- Modify: `scripts/validate-content.mjs`
- Test: `src/sim/__tests__/content.test.ts` (extend the fixture-dir validator tests already there)

**Interfaces:**
- Consumes: `GUIDED_STEPS` copy from Task 1.
- Produces: validator errors for: empty/over-25-word intro, em dash in any curriculum field, step slug not in `READING_ORDER` ∪ `overview`.

- [ ] **Step 1: Write the copy in the copy doc**

Hub cards: guided path ("Work through a complete movement" + one plain sentence naming the sequence and the simulator practice at each step) and reference path ("Look up an individual part" + one sentence). Step intros/recalls copied verbatim into `learn.ts` in Task 1's data (if Task 1 ran first, move the final wording here and re-sync). Voice rules per §0: sentence case, British English, full stops, no em dashes, no exclamation marks.

- [ ] **Step 2: Extend the validator + failing tests**

Add fixture cases to `content.test.ts`: a curriculum intro with an em dash fails; a 26-word intro fails. Run: `npx vitest run src/sim/__tests__/content.test.ts` — expect FAIL before the gate exists.
Implement the checks in `validateContent` (it already receives part slugs; curriculum data is imported there or passed in — follow the existing `loadContent` pattern in `scripts/build-captions.mjs`).

- [ ] **Step 3: Run gates**

Run: `npm run validate:content && npx vitest run src/sim/__tests__/content.test.ts`
Expected: PASS on real content; new fixture cases fail validation as designed.

- [ ] **Step 4: Commit**

```bash
git add docs/superpowers/specs/2026-12-25-timepiece-copy.md scripts/validate-content.mjs src/sim/__tests__/content.test.ts
git commit -m "spec curriculum copy and gate it in validate-content"
```

### Task 3: PowerFlowStrip component

**Files:**
- Create: `src/components/PowerFlowStrip.astro`
- Modify: `src/layouts/BaseLayout.astro` only if a shared style block is the established pattern for components (otherwise page-scoped `<style>` in the component, Astro convention in this repo)

**Interfaces:**
- Consumes: `READING_ORDER` subset for the 7 powered/regulating nodes (barrel, centre, third, fourth, escape, pallet-fork, balance) — define the node list in the component from slugs, labels via `partDisplayName` equivalents in `src/data/learn.ts` (add a `shortLabel` there if names are too long for mobile).
- Produces: `<PowerFlowStrip currentSlug` (optional) `/>`; markup is a `<div aria-hidden="true">` row of node chips separated by `→` glyphs; current node gets `data-current`, completed (earlier in flow order) get `data-done`.

- [ ] **Step 1: Build the component with styles**

Token-only CSS: chips on `--panel` with `--border`, done chips with brass-tinted fill (`color-mix` at 14% like the simulator's active states), current chip brass border + bold label. Pulse: `@keyframes power-pulse { 0%,100% {opacity:1} 50% {opacity:.55} }` applied only to `[data-current]`, 1.6s ease-in-out infinite. `@media (prefers-reduced-motion: reduce) { animation: none }`. Wrap allowed at 390px (flex-wrap, nodes shrink, labels stay ≥44px tall targets are not needed — non-interactive).

- [ ] **Step 2: Verify by rendering**

Run: `npm run build && npx astro check`
Then screenshot via Task 8's sweep (strip appears on curriculum pages). Expected: no type/template errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/PowerFlowStrip.astro src/data/learn.ts
git commit -m "add power-flow strip showing movement direction and current step"
```

### Task 4: Learn hub — choose your path

**Files:**
- Modify: `src/pages/learn/index.astro`

**Interfaces:**
- Consumes: `GUIDED_STEPS` (step count for the card copy, e.g. "13 steps from barrel to hands" — generated, not typed).
- Produces: above the existing groups, two panels: guided path card linking `/learn/guided/`, reference card linking `#reference`. Existing group sections get `id="reference"` on their wrapper. H1 stays "Learn: the parts of a watch movement" (pinned by tests/a11y heading assertions — update those tests if the hub copy changes any asserted string).

- [ ] **Step 1: Add the choice block**

Plain copy from the copy doc (§2.1): one sentence per path, verb-first link text ("Work through a complete movement", "Look up a part"). No new components beyond a panel reusing `.panel` styles.

- [ ] **Step 2: Verify**

Run: `npm test` (build-output suites assert Learn index content) and update any pinned strings in `tests/site.test.ts` / `tests/a11y/axe.spec.ts` in the same commit.
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/pages/learn/index.astro tests/site.test.ts tests/a11y/axe.spec.ts
git commit -m "add two-path choice to the Learn hub"
```

### Task 5: Extract PartArticle, add curriculum cross-link on part pages

**Files:**
- Create: `src/components/PartArticle.astro`
- Modify: `src/pages/learn/parts/[slug].astro`

**Interfaces:**
- Consumes: one LearnPage entry + its `PartDef` + key numbers (same props the current template computes inline: `part`, `def`, `tryItText`, history anchors).
- Produces: the existing sections 1-6 of the part template (name/tier1, What it does, How it connects, In the simulator, Key numbers, History). `[slug].astro` keeps try-it, see-also, prev/next, and gains: when the slug is in the curriculum, a line `Step N in the guided path` linking to `/learn/guided/<slug>`.

- [ ] **Step 1: Extract without visual change**

Move markup verbatim; `npm run test:visual` must still pass for `learn-part-pallet-fork.png` before proceeding (this is the regression guard).

- [ ] **Step 2: Add the cross-link**

Compute `guidedIndexForSlug(part.slug)`; render only when ≥0. Update `tests/site.test.ts` part-page assertions in the same commit.

- [ ] **Step 3: Verify + commit**

Run: `npm test && npm run test:visual`
```bash
git add src/components/PartArticle.astro src/pages/learn/parts/[slug].astro tests/site.test.ts tests/visual/__snapshots__/
git commit -m "extract shared part article and link part pages into the curriculum"
```

### Task 6: Curriculum index and step pages

**Files:**
- Create: `src/pages/learn/guided/index.astro`
- Create: `src/pages/learn/guided/[step].astro`
- Modify: `src/pages/sitemap.xml.ts`

**Interfaces:**
- Consumes: `GUIDED_STEPS`, `getCollection('parts')`, `PartArticle`, `PowerFlowStrip`, `TRY_IT_TEXT`.
- Produces: `/learn/guided` (ordered step list: number, title, part name, one-line intro, link), `/learn/guided/<slug>` per step plus `/learn/guided/overview`. Step template order: breadcrumb (Learn / Guided), `Step N of M` + lesson title (H1), intro, `PowerFlowStrip currentSlug`, `PartArticle`, recall `<details><summary>` prompt, try-it CTA, prev/next step links, link back to the part reference page ("Reference: <part name>").

- [ ] **Step 1: Index page**

Static from `GUIDED_STEPS`; each row shows its one sourced history date when the mapped part has one (reuse `historyAnchor`), otherwise no date. No new fetches.

- [ ] **Step 2: Step template**

`getStaticPaths` over `GUIDED_STEPS`. Overview step renders its intro + strip + links to step 1 and the going-train part page (no `PartArticle`). Part steps render `PartArticle` for the mapped slug. Prev/next follow curriculum order (overview first, hands last with a closing link to `/simulator?train=example`).

- [ ] **Step 3: Sitemap**

Add `/learn/guided` + every step path from the same data.

- [ ] **Step 4: Verify**

Run: `npm run build && npm test`
Expected: build-output suites pass; sitemap contains curriculum paths (assert in `tests/site.test.ts`).

- [ ] **Step 5: Commit**

```bash
git add src/pages/learn/guided/ src/pages/sitemap.xml.ts tests/site.test.ts
git commit -m "add curriculum index and step pages over existing part content"
```

### Task 7: E2E, a11y, and content-gate coverage for the new paths

**Files:**
- Create/extend: `tests/e2e/` (new `learn-paths.spec.ts`), `tests/a11y/axe.spec.ts`, `tests/visual/simulator.spec.ts` (new Learn visual tests)

**Interfaces:**
- Consumes: routes from Tasks 4 and 6.

- [ ] **Step 1: E2E flows**

```ts
test('hub choice reaches the curriculum and walks barrel to hands', async ({ page }) => {
  await page.goto('/learn');
  await page.getByRole('link', { name: /work through a complete movement/i }).click();
  await expect(page).toHaveURL(/\/learn\/curriculum$/);
  await page.getByRole('link', { name: /start with the barrel/i }).click();
  await expect(page.getByRole('heading', { name: /step 1 of/i })).toBeVisible();
  await page.getByRole('link', { name: /next:/i }).click();
  // …spot-check mid and final steps instead of walking all 14 in e2e;
  // the unit test in Task 1 pins the full order.
});
test('reference path is unchanged', async ({ page }) => {
  await page.goto('/learn');
  await page.getByRole('link', { name: /look up a part/i }).click();
  await expect(page.locator('#reference')).toBeVisible();
  await page.goto('/learn/parts/pallet-fork');
  await expect(page.getByRole('link', { name: /curriculum/i })).toBeVisible();
});
test('step try-it deep-links into the simulator', async ({ page }) => {
  await page.goto('/learn/guided/escape-wheel');
  await page.getByRole('link', { name: /open the escape wheel in the simulator/i }).click();
  await expect(page).toHaveURL(/\/simulator\?part=escape-wheel/);
});
```

- [ ] **Step 2: A11y**

Extend `axe.spec.ts`: curriculum index, a mid step, and the overview at mobile width return zero serious/critical violations; headings are sequential (h1 step title, h2 sections from `PartArticle`); `<details>` recall is keyboard operable natively.

- [ ] **Step 3: Run**

Run: `npm run test:e2e && npm run test:a11y`
Expected: PASS. Fix failures in the owning task's files, not by weakening assertions.

- [ ] **Step 4: Commit**

```bash
git add tests/e2e/learn-paths.spec.ts tests/a11y/axe.spec.ts
git commit -m "cover both Learn paths with e2e and axe flows"
```

### Task 8: Visual baselines and screenshot review (desktop + mobile)

**Files:**
- Modify: `tests/visual/simulator.spec.ts` (add Learn hub, curriculum index, one step page), `tests/visual/__snapshots__/*` (new baselines)
- Create (uncommitted artifacts): `docs/qa/learn-two-paths/*.png`

- [ ] **Step 1: Capture the sweep**

With `astro preview` running (stop any `astro dev` first — port 4321 conflict), screenshot at 1440×900 and 390×844:
`/learn`, `/learn/guided`, `/learn/guided/overview`, `/learn/guided/centre-wheel` (mid-train step), `/learn/guided/hands` (final step), `/learn/parts/pallet-fork` (reference regression check).
Save to `docs/qa/learn-two-paths/` and eyeball every frame: hub choice legible without scrolling at 390px, strip states readable (current step in text, not colour alone), no horizontal overflow, reduced-motion emulation shot shows the static strip.

- [ ] **Step 2: Add visual tests + baselines**

Add desktop baselines for hub, curriculum index, and one step page (same pattern as existing Learn part-page test, `maxDiffPixelRatio: 0.001`). Update baselines individually with `-g "<test>" --update-snapshots` only after eyeballing the actuals; never blanket-update.

- [ ] **Step 3: Run the full gate chain**

```sh
npm run validate:content
npm run check
npm test
npm run test:e2e
npm run test:a11y
npm run test:visual
```
Expected: all green. `npm test` must include the new curriculum data tests and the extended validator fixtures.

- [ ] **Step 4: Commit**

```bash
git add tests/visual/simulator.spec.ts tests/visual/__snapshots__/
git commit -m "add Learn two-path visual baselines after screenshot review"
```

## Decisions recorded (2026-12-27)

1. **Recall prompts: kept, light form.** One native `<details>` recall prompt per step (Tasks 1 and 6 carry the fields and rendering; no scoring, no JS). Rationale: retrieval practice is the `teach` skill's storage-strength mechanism and costs one collapsed prompt per step; the design spec's deferred "quizzes" meant a quiz feature, not a recall line. The copy doc amendment (Task 2) records this supersession explicitly.
2. **Route name: `/learn/guided/<slug>`.** Chosen over `/learn/curriculum/` and `/learn/course/`: "guided" names the contrast with the reference path in the URL itself. All routes, sitemap entries, and e2e URLs in this plan use `/learn/guided/`. The internal data name stays `GUIDED_STEPS`.
3. **Structure placement: keep reading order.** Bridges then mainplate after regulating, matching existing part-page prev/next exactly (zero drift risk). An assembly-order alternative (mainplate first) remains a possible future edit, but only as a deliberate change to `READING_ORDER` + curriculum together.
4. **Progress state: none in v1.** Best user experience for a 14-step, freely revisitable path on a no-persistence site: orientation comes from "Step N of M" text and the strip position, not stored ticks (which go stale and imply accounts). The documented upgrade path, if ever wanted, is `sessionStorage` visited-step ticks scoped to the tab session — a separate small spec, not part of this plan.
5. **Research gaps not blocking:** no source found yet for guard-pin/incabloc depth beyond the existing sourced items — plan reuses existing history only, so no new research is required to ship. A future step could add depth on the fusee and recoil escapements with new sourced items, following the copy-doc-first rule.

## Out of scope (list, do not fix here)

- Glossary page (deferred in the design spec; curriculum intros explain terms on first use instead).
- Progress persistence, accounts, or completion tracking.
- New part illustrations or simulator changes (deep links reuse the existing simulator).
- Timeline restructuring (curriculum links to existing anchors only).
- The `writing-guidelines` skill install blocked by audit in a previous session (unrelated to Learn paths; `better-writing` + `copywriting` already cover copy review).

## Self-review notes

- Spec coverage: two paths (Tasks 4, 6), curriculum sequence grounded in `READING_ORDER` and external power-flow teaching order (Task 1), reference preserved (Tasks 4-5), graphics with direction/purpose and reduced-motion (Task 3), data contracts (Task 1 interfaces), risks (Review Focus + table), verification with screenshots and named commands (Task 8), blockers isolated above.
- Type consistency: `GUIDED_STEPS`, `guidedStepForSlug`, `guidedIndexForSlug`, `PowerFlowStrip currentSlug`, `PartArticle` props are used identically across tasks.
- Copy rule check: every new string goes through the copy doc (Task 2) before code; no em dashes in any new string; word caps enforced by the extended validator.
