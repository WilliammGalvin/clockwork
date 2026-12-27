# Full Horology Timeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand `/learn/timeline/` from 11 movement-part dates to a sourced, chronological history of horology (mechanical clocks, portable accuracy, materials, electronic timekeeping, including the 1801 tourbillon), readable in the calm Learn style, without breaking any existing route or timeline anchor.

**Architecture:** Move the hard-coded `timeline` array out of `src/pages/learn/timeline.astro` into a new Astro content collection (`src/content/timeline/*.md`, one file per entry, frontmatter carrying date label, sort year, text, source URL(s), linked part slugs, and preserved legacy anchor ids). `timeline.astro` renders that collection in sort order using the existing panel/chip patterns in `BaseLayout` (`read` 44rem measure). `scripts/validate-content.mjs` gains timeline gates (URL shape, known part slugs, unique ids/anchors, every part-page `seeAlso` timeline anchor present). Graphics are (a) the existing simulator renders in `public/assets/learn/<slug>.png` for part-linked entries and (b) original inline SVG schematic diagrams for non-part entries. No JavaScript, no new routes, no external assets.

**Tech Stack:** Astro 7.5.3 static build (`astro:content` glob loader, Zod schema in `src/content.config.ts`), existing design tokens (`DESIGN.md`, `--bg/--panel/--panel-deep/--border/--brass/--text/--muted`), Vitest site tests against `dist/`, Playwright visual + axe projects.

**Spec:** `docs/superpowers/specs/2026-12-25-timepiece-audit-horology.md` (Audit 1), `docs/superpowers/specs/2026-12-25-timepiece-copy.md` §0 voice + §4 timeline, `docs/superpowers/specs/2026-12-25-timepiece-audit-simulation-screens.md` §6.5 (master cited timeline) and §6.4 (validation gates). Baseline verified 2026-12-27 in this repo: after `npm ci`, `npm run validate:content` passed (`13 content files`), `npm run check` reported 0 errors (18 pre-existing `z` deprecation hints), `npm run build` built 18 pages.

## Global Constraints

- Preserve the route `/learn/timeline/` and every existing anchor id. The 17 legacy anchors (asserted in `tests/site.test.ts:119-144`) are: `late-13th-century-escape-wheel`, `c-1400-1430-mainspring-barrel`, `15th-century-mainspring-barrel`, `1675-balance-wheel`, `1675-hairspring`, `late-17th-century-centre-wheel`, `late-17th-century-dial`, `late-17th-century-hands`, `1704-bridges-and-cocks`, `1704-mainplate-and-jewels`, `c-1754-1756-escape-wheel`, `c-1754-1756-pallet-fork`, `1795-hairspring`, `1902-mainplate-and-jewels`, `1934-bridges-and-cocks`, `1934-pallet-fork`, `2006-balance-wheel`. Anchor ids are `historyAnchor(slug, date)` (`src/data/learn.ts:200`, mirrored in `scripts/build-captions.mjs:48`); secondary anchors today render as empty `<span id>` elements (`timeline.astro:157`). Do not rename, re-slugify, or drop any of them.
- Copy rules (`timepiece-copy.md` §0, plus the 2026-12-27 plain-language amendment): calm, unhurried register; sentence case everywhere including headings and labels; full stops, not exclamation marks; short sentences; British English (centre, off-centre); digits for counts; part names lower-case in prose, capitalised only as heading/label; **no em dashes in new app copy** (the amendment removed them and says shipped code wins where the copy doc still shows them); link text names its destination (every `Source` link keeps an `aria-label` of the form `Source for <heading>`, as today at `timeline.astro:170`); never invent facts — every date/number traces to a cited source in the entry, and disputed dates are worded as disputed on the page.
- Each factual claim is traceable: every entry carries at least one `sourceUrl` (HTTPS). Dates use the precision the source supports (`c.`, `late`, ranges), never a false exact year.
- Design tokens only: page styles use `var(--*)` from `BaseLayout.astro` `:root`; no raw hex in components, no second accent colour, no new fonts, flat panels (1px `--border`, 0.375rem radius), 44px minimum targets, 2px brass `:focus-visible`, no shadows (`DESIGN.md` Do/Don't).
- Static and no-JS: the timeline must read fully without JavaScript (Audit 3 §5.1: Learn pages are prerendered static HTML). No client-side filtering, carousels, or scroll animations in v1 of this work.
- Content validation must stay green using the project's own gates (`npm run validate:content`, `npm run check`, `npm test`); new timeline gates extend `validate-content.mjs` rather than adding a parallel checker.

## Review Focus

Inputs the specs imply but no existing test exercises; each is pinned by a test in the owning task below.

1. A part page links `timeline#<anchor>` (17 `seeAlso` refs across `src/content/parts/*.md`) whose id no longer exists on the timeline after migration. Expected: the link lands on a real element. Pinned in Task 1 (anchor-presence test) and Task 4 (see-also cross-check gate).
2. A new entry states a disputed date as settled fact (Huygens/Hooke 1675, Mudge 1754 vs 1756, "first wristwatch" 1810 vs 1868, H4 completed 1759 vs tried 1761). Expected: page wording says what is disputed, with the source carrying the nuance. Pinned in Task 2 (copy review step against the cited source text).
3. A timeline entry has no source, a non-URL source, or a source that does not support the sentence it sits under. Expected: build/validation failure, not a rendered unsupported claim. Pinned in Task 1/2 validation steps.
4. The date index (17 chips) or an entry panel overflows at 320px width, or an anchored heading lands hidden under the sticky header. Expected: chips wrap, panels stack, `scroll-margin-top` (6rem desktop / 10.5rem ≤899px, as today) applies to every anchor target including new ids. Pinned in Task 3/5 screenshot review at 390px.
5. A graphic implies a historical artefact it is not (a simulator render or an AI/stock image presented as an 1801 object), or carries no accessible name/purpose. Expected: renders captioned as simulator illustrations, diagrams labelled "Diagram. Not to scale.", decorative SVG `aria-hidden`, informative images with meaningful `alt`. Pinned in Task 3.

## Approaches considered

- **A. Grow the hard-coded array in `timeline.astro` (11 → 17 entries).** Smallest diff, but sources and anchors stay unvalidated (today's `validate-content.mjs` only checks `src/content/parts/`), and every future addition re-edits page code. Rejected: it weakens the §6.4 gate the specs require ("every history item has date + sourceUrl; timeline anchors referenced by part pages exist").
- **B. Dedicated `timeline` content collection, all entries including the legacy 11, with legacy anchor ids stored explicitly per entry. (Chosen.)** One validated source of truth for the page; the Astro/Zod schema enforces shape at build; `loadContent()` in `scripts/build-captions.mjs:195` already parses any `.md` directory, so the validator reuses it. Legacy anchor ids become data (`anchors: [...]`), pinned by the existing `tests/site.test.ts` list.
- **C. Derive the timeline from part `history` arrays only, adding new history items to parts.** Rejected: several full-history entries (pendulum clock, H4, tourbillon, Accutron, Quartz Astron) belong to no simulator part; forcing them into part files would either break anchor derivation or pollute part pages with unrelated history.

Graphics approaches: reusing `public/assets/learn/*.png` (already shipped, already the part-page convention) plus original inline SVG diagrams costs no new asset pipeline and cannot misrepresent an artefact. Licensed museum/Wikimedia photographs were considered and deferred (Task 3, optional): each needs per-file licence verification and credit lines, which is a separate review the plan should not smuggle in.

## Risks & mitigations

| Risk | Mitigation |
|---|---|
| Historical inaccuracy: disputed or commonly misdated facts (overcoil 1795 vs tourbillon 1801; Mudge 1754/1756; first wristwatch). | Task 2 requires opening each cited source and copying its nuance into the entry text; wording templates per entry name the dispute. Audit 3 §6.5 corrections (overcoil = 1795, not 1801) are already in the repo and remain binding. |
| Source quality: a convenient blog outranking a museum/manufacturer source. | Source hierarchy fixed in Task 2: museum/university/manufacturer heritage pages first (Met, Royal Museums Greenwich, Seiko Museum, Breguet, Royal Collection Trust, APS, Patek Philippe), encyclopaedia only where the audit already accepted it (as with existing entries). |
| Scope creep into an encyclopaedia of horology. | Fixed entry list (17) in Task 2; anything else goes to the page's existing "Not dated on purpose" note or is deferred explicitly. |
| Anchor/link breakage during migration. | Migrate verbatim first (Task 1), run the existing anchor test before adding any new entry (Task 2). Legacy ids are data, asserted by test. |
| Date-index length and page weight at 17 entries with images. | Chips wrap (existing flex-wrap); part images are already downloaded for part pages and load lazily (`loading="lazy"`, as in `[slug].astro:99`); SVG diagrams are inline and tiny. Visual check at 1440px and 390px (Task 5). |
| Copy drift: the word "Eleven" lives in `src/pages/index.astro:66`, the timeline `<h1>`/title/description, and `timepiece-copy.md`. | Task 4 updates every shipped occurrence and drops the numeral from the heading/title (see Blocking questions) so future additions do not need copy edits; docs specs are historical records and are not rewritten. |

### Blocking questions

1. **Scope of "full":** is the 17-entry list in Task 2 (11 legacy + pendulum clock, H4, tourbillon, the disputed first-wristwatch context entry, Accutron, Quartz Astron) the intended span, or movement-parts-only? Default if unanswered: ship the 17, with the wristwatch entry explicitly labelled a context entry presenting both claims (Breguet's 1810 bracelet watch for Caroline Murat; Patek Philippe's 1868 watch for Countess Koscowicz) and crowning neither.
2. **Heading wording:** drop the numeral ("Dates in the history of the movement") or keep a counted heading updated to the new total? Default: drop the numeral in title, `<h1>`, meta description, and the landing teaser (`index.astro:66-72`); this also removes the copy doc §4 "eleven dates" contract deliberately, recorded here rather than silently.
3. **Photographs:** are original SVG diagrams acceptable for non-part entries, or are licensed historical photographs required (per-file licence/credit review, deferred task)? Default: diagrams now, photographs deferred.

---

### Task 1: Timeline content collection and migration of the 11 legacy entries

**Files:**
- Create: `src/content/timeline/*.md` (11 files, one per legacy entry, text migrated verbatim from the `timeline` array in `src/pages/learn/timeline.astro:21-104`)
- Modify: `src/content.config.ts` (add `timeline` collection + schema)
- Modify: `scripts/validate-content.mjs` (timeline gates, reusing `loadContent` from `scripts/build-captions.mjs`)
- Modify: `src/pages/learn/timeline.astro` (render from `getCollection('timeline')`; keep chip nav, panel markup, source-link pattern, and styles)
- Test: `tests/site.test.ts` (extend the existing anchor test; it must pass unchanged against the migrated page)

**Interfaces:**
- Consumes: `getCollection('parts')` (unchanged) for part names; `historyAnchor(slug, date)` from `src/data/learn.ts` **only** to assert legacy ids during migration — after migration the stored anchor strings are authoritative.
- Produces: collection entry shape used by Tasks 2–3:
  `slug` (kebab, filename = slug), `dateLabel` (display string, e.g. `"c. 1754–1756"`), `sortYear` (number, fractional allowed for ordering within a year), `heading` (sentence-case display heading; differ from `dateLabel` only where needed), `kind` (`"Clock" | "Watch" | "Movement part" | "Material" | "Electronic" | "Context"`), `text` (body, 2–4 short sentences, no em dashes), `sourceUrl` (string, `^https?://`), `partSlugs` (array of Learn slugs, may be empty), `anchors` (array of legacy anchor id strings, empty for new entries), `image` (`{ type: "part", slug } | { type: "diagram", name } | null`).

- [ ] **Step 1: Write the failing test.** In `tests/site.test.ts`, extend the timeline describe block: assert the built page contains each of the 17 legacy anchor ids (list in Global Constraints) and the string `Source for` links count ≥ 11. Run `npm test` and confirm failure (collection does not exist yet, page still hard-coded but test references new behaviour is not needed — instead first assert `src/content/timeline` files exist via the build; the practical failing step is: add the test, watch it pass on the old page, then migrate and require it to keep passing — record that the migration gate is "same test, green before and after").

  Run: `npm run build && npx vitest run tests/site.test.ts`
  Expected before migration: PASS (baseline). This is the migration safety net, not a red-green test; do not proceed if it is red.

- [ ] **Step 2: Add the collection schema** in `src/content.config.ts` alongside `parts`:

  ```ts
  const timeline = defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/timeline' }),
    schema: z.object({
      slug: z.string(),
      dateLabel: z.string(),
      sortYear: z.number(),
      heading: z.string(),
      kind: z.enum(['Clock', 'Watch', 'Movement part', 'Material', 'Electronic', 'Context']),
      text: z.string(),
      sourceUrl: z.string().regex(/^https?:\/\//),
      partSlugs: z.array(z.string()).default([]),
      anchors: z.array(z.string()).default([]),
      image: z.union([
        z.object({ type: z.literal('part'), slug: z.string() }),
        z.object({ type: z.literal('diagram'), name: z.string() }),
        z.null(),
      ]).nullable().default(null),
    }),
  });
  export const collections = { parts, timeline };
  ```

  Body text: put `text` in the markdown body and read it via `render(entry)` as `[slug].astro` does for part content, **or** keep `text` in frontmatter only and ignore the body. Pick frontmatter-only for this collection (entries are short; one field to validate) and state that in the file header comment of the schema. Do not mix both.

- [ ] **Step 3: Migrate the 11 entries verbatim.** One `.md` per entry; frontmatter `text` and `dateLabel` copied character-for-character from `timeline.astro:21-104` (including the parenthetical "(His tourbillon patent followed in 1801. That is a different invention.)" in the 1795 entry); `sourceUrl` copied from the linked part history item (`sourceFrom` in the current code); `anchors` set to the exact ids the entry renders today (primary `historyAnchor` on the `<h2>`, secondary ids on spans); `partSlugs` = the entry's current `refs` slugs; `image: { type: 'part', slug: <primary ref slug> }`. Sort order by `sortYear`: 1275 (late 13th c.), 1430, 1450 (15th c. fusee), 1675, 1690 (late 17th c. minute hand), 1704, 1755, 1795, 1902, 1934, 2006.

- [ ] **Step 4: Extend `scripts/validate-content.mjs`** with a `validateTimeline(entries, learnSlugs)` export and call it from `main()` with `loadContent(join(ROOT, 'src/content/timeline'))`. Gates, mirroring the existing parts gates: `slug` present and matching filename; `dateLabel`, `heading`, `text` non-empty; `sourceUrl` matches `/^https?:\/\/\S+$/`; every `partSlugs` entry ∈ learn slugs; `anchors` unique across all entries; every `timeline#<anchor>` in any part's `seeAlso` exists in the union of timeline `anchors` plus derived primary ids (see Step 5 for how new-entry ids are derived). Exit 1 with `timeline: <file>: <message>` lines on failure, same style as parts errors.

- [ ] **Step 5: Re-render `timeline.astro` from the collection.** Sort by `sortYear`, then `slug`. Preserve exactly: eyebrow, `<h1>`, lead, `.date-index` nav (`aria-label="Timeline dates"`), chip links (`href="#<primary anchor>"`, min-height 44px), `.panel.entry` sections with `aria-labelledby`, source link pattern (`rel="noopener"`, `aria-label={\`Source for ${heading}\`}`), part links in `.entry-refs`, the closing `.note` ("Not dated on purpose…"), and all existing CSS including `scroll-margin-top` rules. Primary anchor for a legacy entry = `anchors[0]`; render remaining `anchors` as `<span id>` inside `.entry-refs` exactly as today. For entries with no legacy anchors (Task 2), primary id = `` `${slugify(dateLabel)}-${slug}` ``, the same derivation `historyAnchor` uses, so the id scheme stays uniform.

- [ ] **Step 6: Verify migration is behaviour-preserving.**

  Run: `npm run validate:content && npm run check && npm test`
  Expected: validate ok (13 parts + 11 timeline files reported); `astro check` 0 errors; `tests/site.test.ts` anchor test and all other tests PASS with no test edits except the Step 1 extension.

- [ ] **Step 7: Commit.**

```bash
git add src/content/timeline src/content.config.ts scripts/validate-content.mjs src/pages/learn/timeline.astro tests/site.test.ts
git commit -m "refactor(learn): migrate timeline entries to a validated content collection"
```

### Task 2: Add the six sourced full-history entries

**Files:**
- Create: `src/content/timeline/1656-huygens-pendulum-clock.md`, `1759-harrison-h4.md`, `1801-breguet-tourbillon.md`, `1810-first-wristwatch-claims.md`, `1960-bulova-accutron.md`, `1969-seiko-quartz-astron.md`
- Modify: `src/content/parts/hairspring.md` only if the 1795 entry's parenthetical is adjusted (prefer: leave part pages untouched in this task; the tourbillon entry cross-links to the hairspring part page instead)
- Test: `tests/site.test.ts` (new-entry assertions), `scripts/validate-content.mjs` gates from Task 1 (no changes expected)

**Interfaces:**
- Consumes: the collection shape and gates from Task 1.
- Produces: six entries with `partSlugs` as follows: pendulum `[]` (kind `Clock`), H4 `["balance-wheel"]` is **wrong** — use `[]` with a see-also style link to `going-train` only if the text genuinely connects; default `[]` (kind `Watch`), tourbillon `["balance-wheel", "hairspring"]` (kind `Watch`), wristwatch claims `["hands"]` (kind `Context`), Accutron `[]` (kind `Electronic`), Quartz Astron `[]` (kind `Electronic`). `image: { type: 'diagram', name: '<slug>' }` for pendulum, H4, tourbillon; `image: null` for wristwatch-context, Accutron, Quartz unless Task 3 diagrams are approved for them.

- [ ] **Step 1: Write the failing tests.** Add to `tests/site.test.ts` timeline block: page contains `id="1801-breguet-tourbillon"` (primary-id derivation from Task 1 Step 5: `slugify("1801") + "-" + slug` — fix the exact expected ids when authoring the entries and assert those), contains `tourbillon`, `pendulum`, `H4`, `Accutron`, `Quartz Astron`, `1960`, `1969`, and does **not** contain the word `Eleven` or `eleven`. Run and confirm FAIL.

  Run: `npm run build && npx vitest run tests/site.test.ts`
  Expected: FAIL (strings absent).

- [ ] **Step 2: Verify each claim against its source before writing.** Open every source below and confirm the entry text (drafted in Step 3) matches what the source actually says, including its hedging. Sources verified during planning on 2026-12-27; re-open at implementation time and note any change:

  | Entry | Claim to support | Primary source |
  |---|---|---|
  | Pendulum clock | Huygens completed a prototype by end of 1656; patented 16 June 1657; far more accurate than spring-driven table clocks of the era | APS (American Physical Society) news history: https://www.aps.org/apsnews/2017/06/huygens-patents-first-pendulum-clock ; Met essay: https://www.metmuseum.org/essays/european-clocks-in-the-seventeenth-and-eighteenth-century |
  | H4 | Harrison's H4 completed 1759, sea-trialled 1761–62 (lost only seconds over the voyage); a large pocket-watch-sized marine timekeeper for longitude | Royal Museums Greenwich: https://www.rmg.co.uk/stories/time/harrisons-clocks-longitude-problem and H4 object page https://www.rmg.co.uk/collections/objects/rmgc-object-79142 |
  | Tourbillon | Breguet obtained the tourbillon patent on 26 June 1801; the whole escapement sits in a carriage rotating (once a minute in Breguet's description) to average gravity/position errors in pocket watches worn vertically | Breguet official: https://www.breguet.com/en/tourbillon and https://www.breguet.com/en/breguet-house/1801-1823/patent-granted-completely-new-type-regulator-called-tourbillon |
  | First wristwatch claims | Breguet made a bracelet watch ordered 1810 by Caroline Murat, Queen of Naples (now lost); Patek Philippe's 1868 watch for the Hungarian Countess Koscowicz is the surviving claim; "first" is disputed depending on survival vs order records | Breguet magazine: https://www.breguet.com/en/magazine-quai-de-l-horloge/273661/first-wristwatch ; present both, crown neither |
  | Accutron | Bulova introduced Accutron in 1960, the first tuning-fork electronic wristwatch | Bulova official history: https://au.bulova.com/pages/bulova-accutron-history (confirm the year wording on the live page) |
  | Quartz Astron | Seiko launched the Quartz Astron 35SQ on 25 December 1969, the world's first quartz wristwatch | Seiko Museum: https://museum.seiko.co.jp/en/knowledge/Quartz01/ |

  If any source no longer supports its claim, stop and re-source that entry; do not soften the claim silently. Date labels: pendulum `1656` (text notes the 1657 patent), H4 `1759–1761`, tourbillon `1801`, wristwatch `1810 and 1868`, Accutron `1960`, Quartz Astron `1969`.

- [ ] **Step 3: Draft the six entries** in copy-doc voice: 2–4 short sentences each, sentence case, British English, no em dashes, no exclamation marks, digits for years/counts, the dispute named in the same breath where one exists (pendulum: invented 1656, patented 1657; H4: completed vs trialled; tourbillon: patent date is firm, purpose is positional averaging in pocket watches; wristwatch: both claims stated, conclusion withheld). Each text ends by connecting to the simulator only where a part link exists (tourbillon ↔ balance/hairspring pages; wristwatch ↔ hands page); electronic entries state plainly that they sit beyond this simulator's mechanical movement, matching the existing 2006 silicon entry's closing move ("Our spring is still steel."). Set `sortYear` 1656, 1759, 1801, 1810, 1960, 1969.

- [ ] **Step 4: Run validation and tests.**

  Run: `npm run validate:content && npm run check && npm test`
  Expected: PASS; new-entry assertions green; legacy anchor test still green.

- [ ] **Step 5: Commit.**

```bash
git add src/content/timeline tests/site.test.ts
git commit -m "feat(learn): add pendulum, H4, tourbillon, wristwatch, Accutron and quartz entries"
```

### Task 3: Graphics — part renders and SVG diagrams

**Files:**
- Modify: `src/pages/learn/timeline.astro` (figure markup + styles; diagram components inline in the same file, one small Astro fragment per diagram name)
- Test: `tests/site.test.ts` (image presence/asset resolution, mirroring the existing part-page image test at `tests/site.test.ts:71-78`), `tests/a11y/axe.spec.ts` (timeline case added in Task 5)

**Interfaces:**
- Consumes: `image` field from Task 1; existing files `public/assets/learn/<slug>.png` (900×900, verified present for all 13 slugs).
- Produces: `<figure class="entry-figure">` inside each entry panel when `image` is non-null. For `type: "part"`: `<img src="/assets/learn/<slug>.png" width="900" height="900" loading="lazy" decoding="async" alt="<Part name> as rendered in this simulator">` with `<figcaption>Rendered in this simulator.</figcaption>`. For `type: "diagram"`: inline `<svg>` using only `var(--brass)`, `var(--muted)`, `var(--border)` strokes/fills on the panel surface, `aria-hidden="true" focusable="false"`, followed by `<figcaption>Diagram. Not to scale.</figcaption>` plus one plain-language sentence of what the diagram shows. Diagrams to author: pendulum clock (bob, rod, verge/crown), H4 (pocket-watch outline with balance visible — schematic only, no invented dial detail), tourbillon (cage circle with balance and escape wheel inside, rotation arrow). Keep each under ~40 elements; reuse token colours only.

- [ ] **Step 1: Write the failing test.** Assert in `tests/site.test.ts`: for every timeline entry with `image.type === "part"` (read the content dir in the test via `loadContent`, as `validate-content.mjs` does), the built timeline HTML contains `src="/assets/learn/<slug>.png"` and the file exists in both `public/` and `dist/`; assert the page contains `Diagram. Not to scale.` at least 3 times once diagrams land (add this assertion with the diagrams in Step 3 to keep the step red→green honest: first assert part images only).

  Run: `npm run build && npx vitest run tests/site.test.ts`
  Expected: FAIL (timeline page renders no figures yet).

- [ ] **Step 2: Add part-image figures** to the entry template (after `.entry-text`, before `.entry-refs`), styled like the part-page reference image (`[slug].astro:276-287`): `max-width: 18rem`, border 1px `var(--border)`, radius 0.375rem, background `var(--panel-deep)`; stacks full-width under 899px. No layout shift: explicit `width`/`height` attributes.

- [ ] **Step 3: Add the three SVG diagrams** as named fragments in `timeline.astro`, keyed by `image.name`, with a compile-time-safe fallback (`null` renders nothing). Every diagram is original geometry drawn for this page — no traced museum photographs, no generated imagery presented as historical artefacts.

- [ ] **Step 4: Verify.**

  Run: `npm run validate:content && npm run check && npm test`
  Expected: PASS. Then screenshot review (Task 5) confirms figures do not crowd the 44rem measure.

- [ ] **Step 5: Commit.**

```bash
git add src/pages/learn/timeline.astro tests/site.test.ts
git commit -m "feat(learn): add simulator renders and schematic diagrams to timeline entries"
```

Deferred (not in this task): licensed historical photographs (e.g. Wikimedia Commons H4 or tourbillon images). Requires per-file licence check, credit line in the entry, and a self-hosted copy under `public/assets/timeline/`. Revisit only if Blocking question 3 is answered "photographs required".

### Task 4: Copy sweep — heading, title, landing teaser, and cross-links

**Files:**
- Modify: `src/pages/learn/timeline.astro` (`<h1>`, `title`, meta description, lead)
- Modify: `src/pages/index.astro` (timeline teaser heading + copy, lines 65-73)
- Modify: `src/pages/learn/index.astro` only if its timeline link text needs the destination named more fully (currently "Read the timeline" — acceptable, names the destination; change only if Task 2 wording requires it)
- Test: `tests/site.test.ts` (landing + timeline assertions)

**Interfaces:**
- Consumes: final entry count and kind labels from Tasks 1–2.
- Produces: shipped copy with no numeral claim to maintain. Proposed wording (subject to Blocking question 2): `<h1>` "Dates in the history of the movement"; title `"Timeline: dates in the history of the movement"`; description/lead: "From the verge escapement of the late 13th century to silicon hairsprings and the quartz watch. Each date is explained in a few lines, linked to the part it belongs to where it has one, and given its source. Where historians argue, the page says so." Landing teaser heading mirrors the `<h1>`; teaser copy shortened to match. Kind label per entry renders as a small sentence-case `<p class="entry-kind">` above the heading text (text cue, never colour alone).

- [ ] **Step 1: Write the failing test.** Assert built landing HTML does not contain `Eleven dates`, built timeline HTML does not contain `eleven` (case-insensitive) or `Eleven dates`, and contains `Dates in the history of the movement`. Run, confirm FAIL.

  Run: `npm run build && npx vitest run tests/site.test.ts`

- [ ] **Step 2: Apply the copy sweep** to the three shipped files above. Grep `Eleven|eleven` under `src/` afterwards: expected remaining hits only in docs/specs (historical records, not rewritten) — record the grep output in the PR description.

  Run: `grep -rn "Eleven\|eleven" src/`
  Expected: no matches.

- [ ] **Step 3: Add kind labels** to the entry template from the `kind` field (Task 1), styled with existing tokens (`.eyebrow`-like, Silkscreen, `--muted` or `--brass`; verify ≥4.5:1 against `--panel` — `--muted` on `--panel` is 6.88:1 per `DESIGN.md`).

- [ ] **Step 4: Verify.**

  Run: `npm run validate:content && npm run check && npm test`
  Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add src/pages/learn/timeline.astro src/pages/index.astro tests/site.test.ts
git commit -m "copy(learn): update timeline heading and landing teaser for the full history"
```

### Task 5: Accessibility, responsive, and screenshot verification

**Files:**
- Modify: `tests/a11y/axe.spec.ts` (add timeline case, following the part-page case pattern at lines 78-82)
- Modify: `tests/visual/simulator.spec.ts` (add `timeline desktop` screenshot test, following the `learn-part-pallet-fork` test at lines 102-107: `goto('/learn/timeline/')`, assert heading visible, `settlePage(page)`, `toHaveScreenshot('learn-timeline.png', VISUAL_OPTS)`)
- Test: the above two specs plus the full suites

**Interfaces:**
- Consumes: finished page from Tasks 1–4; existing Playwright projects (`e2e`, `visual`, `a11y` in `playwright.config.ts`, baseURL `http://127.0.0.1:4321`, webServer builds then previews).
- Produces: committed visual baseline `tests/visual/__snapshots__/learn-timeline.png` (reviewed PNG, never auto-committed from CI) and a recorded manual mobile screenshot review.

- [ ] **Step 1: Add the axe timeline case.**

```ts
test('timeline page has no serious/critical axe violations', async ({ page }) => {
  await page.goto('/learn/timeline/');
  await expect(page.getByRole('heading', { name: 'Dates in the history of the movement' })).toBeVisible();
  await expectNoSeriousOrCritical(page, '/learn/timeline/');
});
```

  Run: `npm run test:a11y`
  Expected: PASS with zero serious/critical on the new case (and no regression on existing cases).

- [ ] **Step 2: Add the visual baseline test, generate, and review the PNG.**

  Run: `npx playwright test tests/visual/simulator.spec.ts -g "timeline" --update-snapshots`
  Expected: creates `learn-timeline.png`. Open the PNG and review at full size: panels stack in one column at 1440×900, figures sit inside panels without overflow, date chips wrap inside the 44rem measure, no horizontal scrollbar. Re-run without `--update-snapshots`:
  Run: `npm run test:visual`
  Expected: PASS (maxDiffPixelRatio 0.001).

- [ ] **Step 3: Mobile + anchor screenshot review (manual capture, recorded in PR).** Serve the built site (`npx astro preview --port 4321`) and capture with Playwright at 390×844: (a) top of `/learn/timeline/` — header stacked, chips wrap, targets ≥44px, no horizontal scroll; (b) direct load of `/learn/timeline/#1801-breguet-tourbillon` (use the exact id from Task 2) — heading lands below the sticky header (scroll-margin check); (c) one legacy anchor, e.g. `#1795-hairspring`, same check. Suggested capture command:

```bash
npx playwright screenshot --viewport-size=390,844 --wait-for-timeout=1500 http://127.0.0.1:4321/learn/timeline/ /tmp/opencode/timeline-mobile.png
```

  Review each PNG with the read tool before committing; fix and re-capture if chips overflow, figures exceed the panel, or anchored headings hide under the header. Keyboard check alongside: tab from the skip link through the date index — every chip shows the 2px brass `:focus-visible` ring, order matches visual order, source links announce "Source for <heading>".

- [ ] **Step 4: Full verification run.**

  Run: `npm run validate:content && npm run check && npm test && npm run test:e2e && npm run test:a11y && npm run test:visual`
  Expected: all PASS. (`npm test` = `astro build && vitest run`.) Paste each command's tail output into the PR/task report.

- [ ] **Step 5: Commit.**

```bash
git add tests/a11y/axe.spec.ts tests/visual/simulator.spec.ts tests/visual/__snapshots__/learn-timeline.png
git commit -m "test(learn): add timeline axe, visual and screenshot review evidence"
```

## Verification plan (summary for the implementer)

| Gate | Command | Pass condition |
|---|---|---|
| Content | `npm run validate:content` | `ok` line covering parts + timeline files; no gate errors |
| Types/templates | `npm run check` | 0 errors (pre-existing `z` deprecation hints acceptable, recorded) |
| Site/unit | `npm test` | All Vitest suites pass, incl. 17 legacy anchors and new-entry assertions |
| E2E | `npm run test:e2e` | No regression in flows/deep-links/keyboard |
| Accessibility | `npm run test:a11y` | Zero serious/critical axe violations incl. new timeline case |
| Visual | `npm run test:visual` | Matches reviewed baselines incl. `learn-timeline.png` |
| Screenshots | Task 5 Step 3 captures at 390×844 + anchor lands | Reviewed PNGs show no overflow; anchored headings clear of sticky header |

Baseline recorded during planning (2026-12-27, after `npm ci`): `validate:content` ok (13 files), `astro check` 0 errors / 18 hints, `astro build` 18 pages. Note: the worktree initially had no `node_modules` (`astro: command not found`); `npm ci` resolved it (305 packages, 3s). Unrelated pre-existing items noticed and left alone: the 18 `z` deprecation hints in `src/content.config.ts`, and no timeline case in the current axe/visual specs (added by Task 5).

## Self-review

- **Spec coverage:** Audit 3 §6.5 master list → Tasks 1–2 (all 11 rows migrated verbatim, 6 additions sourced beyond it); §6.4 gates → Task 1 Step 4; copy §0 rules + 2026-12-27 amendment → Global Constraints, Task 4; timeline guidance (single page, anchors per entry, `scroll-margin`, static no-JS) → Tasks 1, 3, 5. Audit 1 concepts used only where they ground entry text (overcoil vs tourbillon distinction, Huygens/Hooke dispute) — no simulator physics changes in this plan.
- **Step scan:** each task ends with an independently testable deliverable and a commit; test steps name exact assertions/strings; code steps give exact schema/markup rather than bodies where the tests determine the rest.
- **Type consistency:** entry field names (`slug, dateLabel, sortYear, heading, kind, text, sourceUrl, partSlugs, anchors, image`) are identical in Task 1 schema, Task 2 files, Task 3 consumption, and Task 4 kind rendering. Primary-id derivation (`slugify(dateLabel)-slug`) is defined once in Task 1 Step 5 and asserted in Task 2 Step 1.
- **Review Focus coverage:** anchor survival → Tasks 1/4 gates; disputed dates → Task 2 Step 2/3; unsupported claims → Task 1 Step 4 gates; 320–390px overflow and sticky-header anchor lands → Task 5 Step 3; misleading graphics → Task 3 caption/`aria-hidden` rules.
- **Proportion:** plan length is comparable to the change (one collection, one page, six content files, gates, tests); no code bodies beyond the schema and test snippets whose exact values the specs pin.
