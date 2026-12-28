# Timeline Spine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the `/learn/timeline/` date-chip cluster and disconnected cards with one continuous vertical spine (approach A2), keeping every anchor, entry, source, and figure intact.

**Architecture:** Single-file change in `src/pages/learn/timeline.astro`. Entries stay rendered from the `timeline` content collection in `sortYear` order inside the existing 44rem `read` measure. A new `.timeline-spine` wrapper provides a CSS-only brass rule and per-panel dots; each panel's existing `dateLabel` is rendered as a gutter axis label on desktop and hidden below 900px. No JavaScript, no schema or content changes, no new assets.

**Tech Stack:** Astro 7 static build, existing design tokens (`--bg`, `--panel`, `--panel-deep`, `--border`, `--brass`, `--muted`, `--text`), Vitest site tests against `dist/`, Playwright e2e/a11y/visual projects.

**Spec:** `docs/superpowers/specs/2026-12-28-timeline-spine-design.md`

## Global Constraints

- Preserve the route `/learn/timeline/` and every anchor id (17 legacy ids asserted in `tests/site.test.ts`, plus slug ids for newer entries). Headings keep their `id`s; secondary legacy ids stay as spans in `.entry-refs`.
- Copy rules (`2026-12-25-timepiece-copy.md` §0): sentence case, full stops, no em dashes in new copy, British English, never invent facts. The only new copy is the layout note: "Entries are in date order. The spacing is even, not to scale."
- Design tokens only (`var(--*)`); no raw hex in the page styles, no new fonts, flat panels, 2px brass `:focus-visible` on links (unchanged), ≥44px link targets (unchanged).
- Static and no-JS: the page must read fully without JavaScript.
- Content collection (`src/content/timeline/*.md`, `src/content.config.ts`) and `scripts/validate-content.mjs` are not modified.
- Existing `scroll-margin-top` values stay: 6rem desktop, 10.5rem at ≤899px, on `.entry h2` and `.entry-refs span[id]`.

## Review Focus

1. A legacy or slug anchor target ends up hidden under the sticky header, or a gutter label overlaps the panel. Expected: anchors land clear (scroll-margin unchanged); labels sit wholly in the gutter at 1440px and are gone at 390px. Pinned in Task 2 (mobile + anchor captures).
2. The gutter date duplicates the heading for screen-reader users on desktop (axis "1902" beside heading "1902"). Expected behavior per spec: labels stay real desktop text, hidden (`display: none`) below 900px so they are not read twice there. Pinned in Task 2 (axe run + screenshot review); if the desktop duplication reads badly in screenshots, apply the spec's fallback (`aria-hidden="true"` on `.entry-date`) and note it in the commit.
3. The spine rule or dots break panel layout at 320–390px (horizontal scroll, dots covering panel text). Expected: spine container indents panels instead of overflowing; no horizontal scrollbar. Pinned in Task 2 (390px capture).
4. Removing `.date-index` breaks a test or another page. Expected: no test references the timeline page's chip classes (`timepieces.astro` has its own local `.date-index`/`.date-chip` styles and is untouched). Pinned in Task 1 (full `npm test`).
5. The regenerated visual baseline masks an unintended shift (figures, note block, source links moving). Expected: screenshot diff review shows only the spine/gutter/chip-removal changes. Pinned in Task 2 (manual PNG review before accepting the baseline).

---

### Task 1: Spine layout in `timeline.astro` with site-test coverage

**Files:**
- Modify: `src/pages/learn/timeline.astro` (remove `.date-index` nav + CSS; add `.timeline-spine` wrapper, `.entry-date` gutter labels, `.spine-note` paragraph, spine/dot CSS)
- Test: `tests/site.test.ts` (extend the `learn index and timeline` describe block, after the full-history test at line ~219)

**Interfaces:**
- Consumes: `timeline` collection entries as today (`dateLabel`, `heading`, `entries`, `anchors`, `image`, `partSlugs`, `sourceUrl`, `kind`); `primaryId(entry)` unchanged.
- Produces: markup contract relied on by Task 2 — `<div class="timeline-spine">` wrapping all `.panel.entry` sections; one `<p class="entry-date">` per entry containing `entry.data.dateLabel`; heading `id`s and `.entry-refs` span anchors unchanged.

- [ ] **Step 1: Write the failing test** in `tests/site.test.ts`:

```ts
test('timeline uses a spine layout with no date-chip cluster', () => {
  const html = read('learn/timeline/index.html');
  expect(html).not.toContain('date-chip');
  expect(html).not.toContain('date-index');
  expect(html).toContain('class="timeline-spine"');
  expect(html).toContain('The spacing is even, not to scale.');
  const labelCount = html.split('class="entry-date"').length - 1;
  expect(labelCount).toBe(17);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test`
Expected: FAIL on the new test (page still renders chips); all pre-existing tests pass.

- [ ] **Step 3: Implement in `src/pages/learn/timeline.astro`**

Markup:
- Delete the `<nav class="date-index">…</nav>` block (lines 35–47).
- After the `.lead` paragraph, add: `<p class="spine-note">Entries are in date order. The spacing is even, not to scale.</p>`
- Wrap the `timeline.map(...)` sections in `<div class="timeline-spine">…</div>`.
- Inside each section, before `<p class="entry-kind">`, add `<p class="entry-date">{entry.data.dateLabel}</p>`. Nothing else in the section markup changes.

CSS (replace the `.date-index`/`.date-chip` rules; keep all other rules, and keep `.link`/`scroll-margin` rules exactly):
- `.spine-note`: muted, small (`0.9rem`), margin `0 0 1.25rem`; use existing tokens.
- `.timeline-spine`: `position: relative; margin-left: 7rem;` with `::before` vertical rule: `content: ""; position: absolute; left: -2rem; top: 0; bottom: 0; width: 2px; background: var(--brass);`
- `.panel.entry` inside the spine gets `position: relative` and a dot via `::before`: 0.625rem circle, `border: 2px solid var(--brass); background: var(--bg); border-radius: 50%`, positioned so its centre lies on the rule (panel-relative `left: calc(-2rem - 7px)` by default; adjust by the measured offset so the dot centres on the 2px rule), `top: 1.4rem`.
- `.entry-date`: `position: absolute; left: -6.75rem; width: 4.25rem; text-align: right; top: 1.3rem; margin: 0; font-size: 0.9rem; color: var(--muted); font-variant-numeric: tabular-nums; overflow-wrap: break-word;` (long labels like "Late 13th century" wrap right-aligned in the gutter; the spine geometry above keeps the label's right edge 0.5rem left of the rule and its left edge inside the 44rem measure).
- At ≤899px (existing media query block): `.timeline-spine { margin-left: 1.75rem; }`, its `::before` at `left: -1rem`, dots re-centred on that rule, and `.entry-date { display: none; }`. Panel padding stays `1rem`.

- [ ] **Step 4: Run tests and type check**

Run: `npm run validate:content && npm run check && npm test`
Expected: validate ok; `astro check` 0 errors (pre-existing `z` deprecation hints acceptable); all Vitest tests pass, including the 17 legacy anchors, ≥17 `Source for` links, and the new spine test.

- [ ] **Step 5: Commit**

```bash
git add src/pages/learn/timeline.astro tests/site.test.ts
git commit -m "feat(learn): replace timeline date chips with a connected spine layout"
```

### Task 2: Visual baseline, accessibility, and responsive verification

**Files:**
- Modify: `tests/visual/__snapshots__/learn-timeline.png` (regenerated baseline)
- Test: `tests/a11y/axe.spec.ts` (existing timeline case, no edit expected), `tests/visual/simulator.spec.ts` (existing timeline screenshot test, no edit expected)

**Interfaces:**
- Consumes: finished page from Task 1 (`.timeline-spine`, `.entry-date`, `.spine-note`).
- Produces: a reviewed `learn-timeline.png` baseline matching the spine layout; recorded 390px and anchor-landing captures.

- [ ] **Step 1: Regenerate and review the visual baseline**

Run: `npx playwright test tests/visual/simulator.spec.ts -g "timeline" --update-snapshots`
Then open `tests/visual/__snapshots__/learn-timeline.png` and review at full size: brass spine runs unbroken past every panel, dots centred on the rule, gutter labels clear of panels and inside the measure, no chip row, figures and the closing note unchanged. If the desktop axis/heading duplication (Review Focus 2) reads badly, add `aria-hidden="true"` to the `.entry-date` paragraph in `timeline.astro`, regenerate again, and note the change in the Task 2 commit message. Re-run without `--update-snapshots`:

Run: `npm run test:visual`
Expected: PASS.

- [ ] **Step 2: Accessibility run**

Run: `npm run test:a11y`
Expected: PASS, zero serious/critical violations including the timeline case.

- [ ] **Step 3: Mobile and anchor-landing captures (manual, recorded in commit message)**

Serve the built site and capture at 390×844, e.g.:

```bash
npx playwright screenshot --viewport-size=390,844 --wait-for-timeout=1500 http://127.0.0.1:4321/learn/timeline/ /tmp/opencode/timeline-mobile.png
npx playwright screenshot --viewport-size=390,844 --wait-for-timeout=1500 http://127.0.0.1:4321/learn/timeline/#1801-breguet-tourbillon /tmp/opencode/timeline-anchor.png
```

(with `npx astro preview --port 4321` running). Review both PNGs with the read tool: no horizontal scroll, gutter labels hidden, spine and dots clear of panel text, anchored heading lands below the sticky header. Fix CSS and re-capture if any check fails. Also tab once from the skip link: focus order is reading order and every link shows the 2px brass `:focus-visible` ring.

- [ ] **Step 4: Full verification run**

Run: `npm run validate:content && npm run check && npm test && npm run test:e2e && npm run test:a11y && npm run test:visual`
Expected: all PASS. Record each command's result in the task report.

- [ ] **Step 5: Commit**

```bash
git add tests/visual/__snapshots__/learn-timeline.png src/pages/learn/timeline.astro
git commit -m "test(learn): refresh timeline visual baseline for the spine layout"
```

(Include `src/pages/learn/timeline.astro` only if Step 1 required the `aria-hidden` tweak; then amend the message accordingly.)

### Task 3: Merge to `develop` and clean up the branch

**Files:** none (git operations only; the design doc and this plan were committed with Task 1's commit or their own docs commit)

**Interfaces:**
- Consumes: Task 2's green verification on branch `WilliammGalvin/redesign-learn-timeline-navigation`.
- Produces: `develop` containing the spine redesign; feature branch deleted locally (and remotely if a remote tracking branch exists).

- [ ] **Step 1: Pre-merge checks**

Run: `git status --short && git worktree list && git fetch origin`
Expected: clean tree except untracked `.superpowers/` (brainstorm mockups — never commit these; leave untracked or delete the session dir). Note whether `develop` is checked out in another worktree (`+` in `git branch`) and whether origin has diverged.

- [ ] **Step 2: Merge into `develop`**

From the worktree holding `develop` (or via `git worktree` mechanics that keep that worktree's files intact): merge `WilliammGalvin/redesign-learn-timeline-navigation` into `develop`. If `origin/develop` moved since branching, rebase or merge `origin/develop` into the feature branch first and re-run Step 4 of Task 2 on the result before merging.

- [ ] **Step 3: Verify on `develop`**

Run: `npm run validate:content && npm run check && npm test`
Expected: all PASS on the merged `develop`.

- [ ] **Step 4: Push and clean up**

Push `develop` to origin if `origin/develop` is the integration target it appears to be, verify the push, then delete the feature branch locally (`git branch -d WilliammGalvin/redesign-learn-timeline-navigation`) and, if `origin/WilliammGalvin/redesign-learn-timeline-navigation` exists, delete the remote branch too. Confirm with `git branch -a`.

- [ ] **Step 5: Report**

State: merge commit, verification results on `develop`, branch deletion (local/remote), and any follow-ups (e.g. the `.superpowers/` gitignore suggestion from the design doc, left for a separate change).

## Verification plan (summary)

| Gate | Command | Pass condition |
|---|---|---|
| Content | `npm run validate:content` | ok, no gate errors |
| Types/templates | `npm run check` | 0 errors (pre-existing `z` hints acceptable) |
| Site/unit | `npm test` | All pass incl. 17 legacy anchors, ≥17 source links, new spine test |
| E2E | `npm run test:e2e` | No regression |
| Accessibility | `npm run test:a11y` | Zero serious/critical incl. timeline |
| Visual | `npm run test:visual` | Matches reviewed regenerated baseline |
| Screenshots | Task 2 Step 3 captures | No overflow at 390px; anchors clear sticky header |

## Self-review

- **Spec coverage:** chip removal → Task 1; CSS spine + dots → Task 1; gutter `dateLabel`s from existing data → Task 1; desktop-only labels, mobile heading fallback → Tasks 1–2; layout note copy → Task 1; anchors/order/sources/figures untouched → Task 1 Step 4 assertions; visual baseline + axe + mobile/anchor captures → Task 2; merge to `develop` + branch cleanup (user instruction) → Task 3.
- **Step scan:** each step is one checkable action; exact markup strings, CSS values, class names (`.timeline-spine`, `.entry-date`, `.spine-note`), and test assertions are pinned; no step carries an undecided choice except the spec-sanctioned `aria-hidden` fallback, whose trigger (screenshot review) and effect are both specified.
- **Type consistency:** class names and the `entry-date` count (17) match between Task 1 test, implementation step, and Task 2 consumption. `primaryId` and collection field names are unchanged from the current page.
- **Review Focus coverage:** anchor/sticky-header → Task 2 Step 3; SR duplication → Tasks 1 (mobile hide) and 2 (axe + fallback); mobile overflow → Task 2 Step 3; chip-removal fallout → Task 1 Step 4 full suite; baseline masking → Task 2 Step 1 manual PNG review.
- **Proportion:** three tasks for one page file, one test file, one snapshot — comparable to the 2026-12-27 plan's Task 5 for similar verification weight.
