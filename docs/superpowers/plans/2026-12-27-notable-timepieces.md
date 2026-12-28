# Notable timepieces Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add one reading page, `/learn/timepieces/`, presenting eight watches, pocket watches and other timepieces with well-sourced stories, placed between the Learn parts index and the movement timeline.

**Architecture:** A new Astro content collection `timepieces` (`src/content/timepieces/*.md`) holds one sourced entry per timepiece, rendered by one static page template modelled on `src/pages/learn/timeline.astro` (eyebrow, lead, anchor chips, panels, per-entry `Source` links). Copy is written first in the copy document (`CONTRIBUTING.md` rule), images are local files under `public/assets/timepieces/` with licence and credit recorded in frontmatter, and the existing Learn navigation already marks `/learn/*` current, so no header change is needed. Existing routes, part slugs, timeline anchors and simulator deep links are untouched.

**Tech Stack:** Astro 7.5.3, TypeScript 6, Astro content collections with the glob loader (`src/content.config.ts`), Vitest 5, Playwright 1.66 (e2e/visual/a11y), `scripts/validate-content.mjs` gates, ffmpeg (already the house tool for image derivatives, see `scripts/audit-parts/learn-images.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (§0 voice, §4 timeline pattern, 2026-12-27 plain-language amendment), `CONTRIBUTING.md` (copy rules), `DESIGN.md` (tokens, read measure, 899px breakpoint, reduced motion), `docs/superpowers/specs/2026-12-25-timepiece-audit-horology.md` (never-invent-facts discipline for horizontal facts).

## Global Constraints

- Copy first: every new string lands in `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (new §10) before code, transcribed verbatim, never paraphrased in code (`CONTRIBUTING.md:37-39`). Sentence case everywhere including labels, British English, full stops not exclamation marks, no em dashes in any new copy (2026-12-27 amendment), digits for counts and years.
- Every date, number and story claim traces to a `sourceUrl` on its entry, preferring museum and manufacturer-history pages over journalism, and journalism over brand marketing copy. Where sources disagree or a claim is the maker's own, the page wording says so.
- Visual system unchanged: `var(--*)` tokens only in page styles, brass sole accent, Silkscreen headings, 44rem `read` measure via the existing `read` prop, 44px targets, 2px brass `:focus-visible`, no shadows, single 899px breakpoint, no horizontal scroll at 390px (`DESIGN.md` Layout / Per-Mode Notes).
- Images are self-hosted files only. CSP is `img-src 'self' data:` (`vercel.json:10`), so no hotlinking. Every image carries author, licence name and licence URL in frontmatter, renders its credit in a `figcaption`, and is gated by the validator. Brand press and marketing images are not used without written permission.
- Static and readable without JavaScript, like every Learn page. No new dependencies, no client script, no animation beyond nothing (the page is Read mode; do not add motion).
- Additive only: `/learn/`, `/learn/parts/<slug>/`, `/learn/timeline/` and its anchors, `/simulator?part=` and `?train=example` deep links all keep working unchanged. The planned guided path (`docs/superpowers/plans/2026-12-27-learn-two-paths.md`) is not a dependency; if it ships first, its hub gains this page as a third choice in a separate small change.

## Approaches considered

1. **Single page under Learn `/learn/timepieces/` (chosen).** Fits the existing IA exactly: Learn holds parts, Timeline holds movement dates, this page holds whole timepieces and their stories. `BaseLayout` already sets `aria-current="page"` on Learn for any `/learn/` path (`src/layouts/BaseLayout.astro:26-27`), so the header needs no fifth link, which matters at 390px where the current four links barely fit one line (`src/layouts/BaseLayout.astro:250-254`). One page keeps maintenance to one collection and one template, matching the timeline precedent.
2. **Top-level `/timepieces/` with a fifth nav link (rejected).** Most discoverable, but it breaks the one-fitting-line mobile nav, forces smaller targets or a wrapped header, and splits the reading content away from Learn for no user benefit. Revisit only if a future IA pass redesigns the header.
3. **A subpage per timepiece `/learn/timepieces/<slug>/` (rejected for v1).** Eight routes, prev/next machinery and eight index cards for eight short stories is more surface than the content earns. The content collection makes this a cheap later split if entries grow long, and the plan notes it as the upgrade path.

## Research basis and claim ledger

Selection criteria: a specific, checkable story (a named person, event or problem the watch answered), a reliable primary or museum source, a usable openly licensed image, and a spread across forms (marine timekeeper, pocket regulation, early wristwatches, sport, navigation, space, quartz). Eight entries, chronological, which also reads as a journey: sea, gravity, air, water, polo, sky navigation, the Moon, electronics.

| Entry (year label) | Story in one line | Source to cite | Wording guardrail |
|---|---|---|---|
| Harrison H4 marine timekeeper (1759) | A pocket-watch-sized timekeeper that kept time on sea trials to Jamaica and Barbados and helped solve longitude at sea. | Royal Museums Greenwich, H4 object record and "Longitude found" story (`rmg.co.uk`) | Completed 1759; looked like a large pocket watch; HMS trial voyages 1761 to 1764; the Board confirmed it kept time "within the most stringent limits of the 1714 Act" and recommended £10,000 in 1765 with a second £10,000 conditional on repeatability. Do not write "won the £20,000 prize". |
| Breguet tourbillon patent (1801) | Abraham-Louis Breguet patented a rotating carriage for the escapement and balance to average out gravity errors in pocket watches carried vertically. | Breguet house history, tourbillon patent page (`breguet.com`) | Patent granted 26 June 1801; first tourbillon watches were not commercialised until 1805. Do not write "the first tourbillon watch appeared in 1801". Keep distinct from the 1795 overcoil, as the hairspring page already does. |
| Cartier Santos (1904) | Louis Cartier made a wristwatch so aviator Alberto Santos-Dumont could tell the time while flying without letting go of his aircraft controls to fish out a pocket watch. | Cartier official history (`cartier.com`) | Cartier calls it a first modern watch designed to be worn on the wrist. Do not claim "the first wristwatch" without that qualifier. The square case and exposed bezel screws are design facts from the same source. |
| Rolex Oyster (1926) | The Oyster case screwed bezel, case back and crown down against the middle case to seal the watch; in October 1927 Mercedes Gleitze wore one swimming the English Channel for over 10 hours and it kept working. | Rolex history 1926-1945 (`rolex.com`) | Attribute the "first completely waterproof and dustproof wristwatch" claim to Rolex's own history. Earlier waterproof attempts exist; the page can say the sealed-case system was the breakthrough without adjudicating every predecessor. |
| Jaeger-LeCoultre Reverso (1931) | Polo-playing officers in India challenged César de Trey to protect a watch glass during matches; the answer was a case that slides and turns over in its cradle. | Jaeger-LeCoultre Reverso heritage (`jaeger-lecoultre.com`) | Challenge in India in 1930; René-Alfred Chauvot's patent application filed 4 March 1931; Reverso name registered November 1931; first deliveries winter 1931. Do not credit de Trey alone with the design. |
| Longines Hour Angle, the Lindbergh watch (1931) | Charles Lindbergh, building on Philip Van Horn Weems's navigation system, designed a watch whose bezel and dial convert Greenwich time to an hour angle, easing celestial longitude calculations. | Longines pioneer-spirits pages and the Smithsonian National Air and Space Museum object record (`longines.com`, `airandspace.si.edu`) | First produced in 1931. It speeds one step of celestial navigation; it does not fix position on its own. Say so, as Smithsonian does. |
| Omega Speedmaster (1965 / 1969) | NASA declared the Speedmaster flight qualified for all manned space missions on 1 March 1965, the only watch to pass its tests; on Apollo 11 in July 1969 Buzz Aldrin wore his on the lunar surface. | Omega NASA qualification chronicle (`omegawatches.com`); NASA Apollo 11 EVA transcript (`nasa.gov`) | Armstrong left his Speedmaster inside the Lunar Module as a backup to the mission timer, per the NASA transcript of the crew's own recollection. Never write "Armstrong wore his Speedmaster on the Moon". Say July 1969 without a day, or the moonwalk dates will fight over time zones. |
| Seiko Quartz Astron 35SQ (1969) | On 25 December 1969 Seiko launched the world's first quartz wristwatch, specified at plus or minus 0.2 seconds a day when a few seconds a day was normal for a fine mechanical watch. | Seiko Museum Ginza, birth of the quartz timepiece (`museum.seiko.co.jp`) | Present it as a coda: this site's simulator is mechanical, and the entry says plainly that quartz changed the industry the other seven entries belong to. |

Reserve candidates for a later second batch, not researched to claim level here: Cartier Tank (1917), Hamilton Ventura electric watch (1957), Audemars Piguet Royal Oak (1972, noted because a `case-royal-oak` asset already exists in `src/render/part-assets.ts`), and a dedicated pocket-watch entry to balance the wristwatch-heavy seven. Each would need the same claim-ledger treatment before inclusion.

Image candidates (licence to be re-verified on the file page in Task 3, never assumed):

| Entry | Candidate source | Licence expectation |
|---|---|---|
| H4 | Wikimedia Commons, H4 at Greenwich (`H4 timekeeper.jpg`, `Harrison H4 clockwork 1.jpg` by Mike Peel) | CC BY-SA, credit in figcaption |
| Tourbillon | The 1801 patent drawing, or a Commons photograph of an early Breguet tourbillon pocket watch | Public domain for the drawing; verify per file |
| Santos | Wikimedia Commons, Santos de Cartier Galbee at the Design Museum, London (Daderot) | Verify on file page, expected CC BY-SA |
| Oyster | Wikimedia Commons, Rolex Oyster del 1926 photograph | Verify on file page |
| Reverso | Wikimedia Commons, Reverso photographs. Prefer a vintage example; if only a later model is usable, the caption must say it is a later Reverso | Verify on file page |
| Hour Angle | Wikimedia Commons Longines Hour Angle photographs. The Smithsonian object image carries usage conditions, so prefer Commons | Verify on file page |
| Speedmaster | NASA photograph AS11-40-5902 / AS11-40-5903, Aldrin on the surface (public domain NASA work, via Commons), or a Commons Speedmaster photograph | NASA: public domain; keep the NASA credit line |
| Astron | Wikimedia Commons Seiko Astron photographs, or the Seiko Museum image only with permission | Verify on file page; museum site images are rights-reserved by default |

## Review Focus

- A visitor must understand within one screen at 390px what this page is and why it sits beside Timeline, not inside it. Test: screenshot review in Task 7.
- Every factual sentence must survive the claim ledger: dates, "first" claims and the Armstrong/Aldrin detail are the ones readers and reviewers will check. Test: Task 1 ledger review against the live source pages, not search snippets.
- An image with an unclear or incompatible licence must block the entry, not ship with a hopeful credit. Test: validator licence allowlist plus the Task 3 file-page check recorded per entry.
- Portrait watch photographs in a 44rem single column can crop badly with `object-fit: cover`. Test: per-entry visual check at desktop and mobile widths in Task 7, with `object-position` or `contain` chosen per entry in frontmatter if needed.
- Adding entry points must not disturb pinned copy or baselines silently: landing headings, Learn index heading and timeline anchors are asserted by `tests/site.test.ts`, `tests/a11y/axe.spec.ts` and visual baselines, and each change updates its test in the same commit.

---

## File structure

Grounding in the current repo (all paths repo-relative):

| File | Responsibility now | Change in this plan |
|---|---|---|
| `docs/superpowers/specs/2026-12-25-timepiece-copy.md` | Copy source of truth, §0 to §9 | New §10: page title, meta description, intro, closing note, and the eight entries' headings, names, dates, standfirsts, story text, fact lines, source labels and related-part links, written before any code |
| `src/content.config.ts` | `parts` collection schema | Add `timepieces` collection with its own schema (below); keep the `parts` schema byte-identical |
| `src/content/timepieces/<slug>.md` (new, 8 files) | — | One file per entry: frontmatter per the schema, body is the story prose transcribed from copy doc §10 |
| `public/assets/timepieces/<slug>.webp` (new, 8 files) | — | Resized derivatives (max 1200px on the long edge) of the Task 3 source photographs |
| `scripts/validate-content.mjs` | Gates for `src/content/parts/*.md` | Extend: validate the timepieces directory with the gates in Task 2, in addition to the existing part gates |
| `src/pages/learn/timepieces.astro` (new) | — | The page: eyebrow, h1, lead, date chips, entry panels with figure, facts, source links and related links, image credits closing note |
| `src/pages/learn/index.astro` | Learn index with one timeline CTA (`src/pages/learn/index.astro:49-51`) | Add a second CTA beside it, "Read about notable timepieces" |
| `src/pages/learn/timeline.astro` | Timeline page ending in a note panel | Add one closing line linking down to `/learn/timepieces/`, copied from copy doc §10 |
| `src/pages/index.astro` | Landing with a two-panel row (parts, timeline) | Add a third, full-width panel under the row for this page, copy from §10 |
| `src/pages/sitemap.xml.ts` | Hardcoded path list | Add `/learn/timepieces/` next to `/learn/timeline/` |
| `tests/site.test.ts`, `tests/e2e/`, `tests/a11y/axe.spec.ts`, `tests/visual/simulator.spec.ts` | Build-output, flow, axe and screenshot suites | New assertions, one flow, one axe page, desktop and mobile baselines |

## Data & API contracts

- **Timepiece entry shape** (new collection in `src/content.config.ts`, mirroring the `parts` field style: plain strings, URL-regex sources, defaults where a field may be empty):
  ```ts
  const timepieces = defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/timepieces' }),
    schema: z.object({
      slug: z.string(),          // must match the filename, like parts
      name: z.string(),          // e.g. 'Omega Speedmaster'
      year: z.number(),          // sort key, e.g. 1969
      dateLabel: z.string(),     // display label, e.g. '1965 and 1969' or '25 December 1969'
      standfirst: z.string(),    // one sentence, the story in brief, max 25 words
      image: z.object({
        src: z.string(),         // '/assets/timepieces/<slug>.webp'
        alt: z.string(),         // describes the photograph, not the marketing claim
        credit: z.string(),      // author or holding institution
        licence: z.string(),     // 'Public domain', 'CC0', 'CC BY 4.0', 'CC BY-SA 4.0'
        licenceUrl: z.string().regex(/^https:\/\//),
        sourceUrl: z.string().regex(/^https:\/\//), // the file page the licence was read on
      }),
      sources: z.array(z.object({
        label: z.string(),       // shown as link text, e.g. 'Royal Museums Greenwich: H4'
        url: z.string().regex(/^https?:\/\//),
      })).min(1),
      relatedPart: z.string().optional(), // a parts slug, e.g. 'hairspring', or undefined
    }),
  });
  ```
  Invariants (tested): slugs unique and filename-equal; at least one source per entry, every URL https; image fields all non-empty with `licence` in the allowlist `Public domain | CC0 | CC BY [0-9.]* | CC BY-SA [0-9.]*`; `alt` present; `relatedPart`, when present, is an existing part slug; no em dash in `name`, `standfirst`, `dateLabel` or body text (the plain-language pass rule, enforced as a gate because humans miss it).
- **Body text** is the story in two or three short paragraphs, transcribed from copy doc §10. Frontmatter carries structured facts that the template and validator need; prose stays in the body, exactly as part pages split `role` frontmatter from rendered markdown.
- **Rendering contract:** entries sorted by `year` ascending in the page (then by slug for stability). Each entry is a `<section class="panel entry">` with `aria-labelledby` pointing at its heading, a date chip index at the top modelled on the timeline's `.date-index` (`src/pages/learn/timeline.astro:124-139`), heading text `<name> (<dateLabel>)` in sentence case with proper nouns intact, a `<figure>` whose `figcaption` is `<credit>, <licence>` with the licence name linking to `licenceUrl`, `loading="lazy"` and explicit `width`/`height` to avoid layout shift, a facts line under the heading where §10 has one, source links as `Source: <label>` list items with `rel="noopener"` matching the timeline pattern, and one related link ("In the simulator's world: <part name>" linking `/learn/parts/<relatedPart>/`, or a timeline anchor link for the tourbillon entry pointing at the 1795 hairspring entry). Image `loading="lazy"` matches the part-page precedent (`src/pages/learn/parts/[slug].astro:99`).
- **Sitemap:** `/learn/timepieces/` added to the hardcoded list in `src/pages/sitemap.xml.ts:9-15`, beside `/learn/timeline/`.

---

### Task 1: Copy document section and claim ledger sign-off

**Files:**
- Modify: `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (new §10)

**Interfaces:**
- Consumes: the claim ledger in this plan's Research basis.
- Produces: the exact page title, meta description, intro, eight entries and closing note that Tasks 2 to 5 transcribe.

- [ ] **Step 1: Write §10 in the copy document**

Title pattern follows existing pages: "Notable timepieces: watches with stories" (sentence case after the colon matches "Learn: the parts of a watch movement"). Meta description in the §2 style, two sentences, no exclamation. Intro states the deal plainly: eight timepieces, each with its source, from a longitude timekeeper to the first quartz wristwatch, and that the simulator's mechanical movement is the world most of them come from. Each entry: heading form, `dateLabel`, standfirst (max 25 words), two or three paragraphs of story, optional facts line, source label wording, and the related part or timeline link chosen per entry (H4 to balance wheel, tourbillon to the timeline 1795 entry, Santos to dial, Oyster to bridges and cocks as the held-together case, Reverso to dial, Hour Angle to the H4 entry as its longitude bookend, Speedmaster to hands or going train via its chronograph dial, Astron to none with the coda sentence instead).

- [ ] **Step 2: Check every factual sentence against its source page**

Open each ledger source (not a search excerpt) and tick the sentence. Particular care: the Speedmaster entry must reflect the NASA transcript on Armstrong's watch; the H4 entry must not claim the full longitude prize; "first" claims for Santos, Oyster and Astron must carry exactly the qualifier their source carries. Note in §10 any claim narrowed during this check.

- [ ] **Step 3: Copy-rule pass**

Sentence case headings and labels, British English (regulator is fine as a noun here; "favourite" not needed), digits for years and counts, no em dashes, no exclamation marks, no marketing superlatives from brand pages ("Moonwatch" only inside the Speedmaster entry as the nickname it earned, sourced). Read §0 of the copy doc again before finishing.

- [ ] **Step 4: Commit**

```bash
git add docs/superpowers/specs/2026-12-25-timepiece-copy.md
git commit -m "spec notable timepieces copy with claim ledger"
```

### Task 2: Content collection, entry files and validator gates

**Files:**
- Modify: `src/content.config.ts`
- Create: `src/content/timepieces/harrison-h4.md`, `breguet-tourbillon.md`, `cartier-santos.md`, `rolex-oyster.md`, `jaeger-lecoultre-reverso.md`, `longines-hour-angle.md`, `omega-speedmaster.md`, `seiko-quartz-astron-35sq.md`
- Modify: `scripts/validate-content.mjs`
- Test: extend the validator fixture tests in `src/sim/__tests__/content.test.ts` (confirm the fixture-dir pattern there first)

**Interfaces:**
- Consumes: §10 copy from Task 1; the `parts` schema conventions in `src/content.config.ts:6-28`.
- Produces: `getCollection('timepieces')` entries for Task 4; validator errors for: duplicate or filename-mismatched slug, missing or non-https source, image licence outside the allowlist, empty `alt` or credit, unknown `relatedPart` slug, em dash in name/standfirst/dateLabel/body.

- [ ] **Step 1: Write the failing validator tests**

Fixture cases following the existing `content.test.ts` pattern: a timepiece entry with a non-allowlisted licence fails; an entry with zero sources fails; an unknown `relatedPart` fails; a standfirst containing an em dash fails; a valid eight-entry fixture passes. Run: `npx vitest run src/sim/__tests__/content.test.ts`. Expected: FAIL (timepieces validation does not exist).

- [ ] **Step 2: Add the collection schema**

Add the `timepieces` collection exactly as specified in Data & API contracts, exported alongside `parts`. Mind the deprecated-`z` hints already present (18 hints at baseline); do not add new ones beyond the same pattern the existing schema uses.

- [ ] **Step 3: Write the eight entry files**

Transcribe §10 verbatim into frontmatter and body. Frontmatter `year` values: 1759, 1801, 1904, 1926, 1931, 1931, 1965 (Speedmaster sorts by its 1965 qualification; `dateLabel` carries "1965 and 1969"), 1969. `relatedPart` per Task 1 Step 1. Image fields are filled in Task 3; write placeholder-free files only once Task 3 lands, or land Task 3's licence facts first (recommended order: Task 3 image verification, then this step's frontmatter).

- [ ] **Step 4: Extend the validator**

In `scripts/validate-content.mjs`, add a `validateTimepieces(entries, partSlugs)` beside `validateContent`, reusing `upperShare` and the URL regex style. `main()` loads `src/content/timepieces` via the existing `loadContent` helper (confirm it is directory-parameterised; it already takes a content dir argument for the parts gate). Keep all existing part gates byte-identical in behaviour.

- [ ] **Step 5: Run gates**

Run: `npm run validate:content && npx vitest run src/sim/__tests__/content.test.ts && npx astro check`
Expected: `validate-content: ok` covering both collections (update the success message count wording if it prints only the parts count), tests PASS, astro check 0 errors.

- [ ] **Step 6: Commit**

```bash
git add src/content.config.ts src/content/timepieces/ scripts/validate-content.mjs src/sim/__tests__/content.test.ts
git commit -m "add timepieces content collection and validator gates"
```

### Task 3: Images, licences and derivatives

**Files:**
- Create: `public/assets/timepieces/<slug>.webp` (8 files, same slugs as Task 2)
- Modify: the eight `src/content/timepieces/*.md` files (image frontmatter only)

**Interfaces:**
- Consumes: candidate sources in the plan's image table.
- Produces: local image files plus the `image` frontmatter Task 2's schema requires.

- [ ] **Step 1: Verify each candidate on its file page**

For each entry, open the Commons (or NASA) file page and record: author, exact licence name and licence URL, native resolution, and whether the photograph actually shows the claimed model. Reject any file whose description overclaims (a modern reissue captioned as a 1931 original is a reject, or becomes usable only with a caption naming it as a later model, decided per entry and recorded in §10). If no openly licensed image of acceptable quality exists for an entry, stop on that entry and choose: substitute a different entry from the reserve list, or use a project-rendered illustration in the Learn reference style with a caption saying it is an illustration. Do not fall back to a brand press image.

- [ ] **Step 2: Download and derive**

Download the accepted originals outside the repo, then derive webp at max 1200px on the long edge with ffmpeg (the tool already used by `scripts/audit-parts/learn-images.mjs`), into `public/assets/timepieces/<slug>.webp`. Check each derivative visually: the watch must fill enough of the frame to read at 44rem wide, and faces must not be cropped out. Target under 250KB per file; `vercel.json` already gives `/assets/` a year-long immutable cache, so the derivatives are write-once.

- [ ] **Step 3: Fill image frontmatter**

`src` is `/assets/timepieces/<slug>.webp`; `alt` describes what the photograph shows ("John Harrison's H4 timekeeper on display at Greenwich, silver case and white dial"); `credit`, `licence`, `licenceUrl`, `sourceUrl` exactly as verified in Step 1. For CC BY-SA images the figcaption credit plus licence link in the template discharges attribution; note in the PR description that those eight image files carry their own licences inside this MIT codebase, as the font already does (`LICENSE:23-24`).

- [ ] **Step 4: Gate and commit**

Run: `npm run validate:content` (licence allowlist must pass on the real files).
```bash
git add public/assets/timepieces/ src/content/timepieces/
git commit -m "add licensed timepiece photographs with credits"
```

### Task 4: The page template

**Files:**
- Create: `src/pages/learn/timepieces.astro`
- Test: `tests/site.test.ts` (new describe block, Task 7 carries the rest)

**Interfaces:**
- Consumes: `getCollection('timepieces')`, `historyAnchor` from `src/data/learn.ts` for the tourbillon entry's timeline link, part names via `getCollection('parts')` for related-part link text.
- Produces: `/learn/timepieces/` at `dist/learn/timepieces/index.html`.

- [ ] **Step 1: Build the page from the timeline pattern**

Copy the structural skeleton of `src/pages/learn/timeline.astro`: `BaseLayout read`, eyebrow "Learn" linking `/learn/`, h1, lead from §10, date-index chips (one per entry, href `#<slug>`, label `dateLabel`), then one panel per entry in `year` order. Title and description from §10. Each entry panel, in order: h2 `name`, date line, figure with lazy image and credit figcaption, standfirst as the lead paragraph, rendered body, source list, related link line. Styles copied from the timeline page's `<style>` block and adapted: add `figure` rules (`margin: 0 0 1rem`, img `width: 100%`, `height: auto`, `border: 1px solid var(--border)`, `border-radius: 0.375rem`, `background: var(--panel-deep)`, following the part-page image treatment in `src/pages/learn/parts/[slug].astro:280-287`), a `figcaption` in `--muted` small text, and a per-entry `data-fit` hook only if Task 7's review shows a crop problem. Anchor scroll-margin: 6rem desktop, 10.5rem mobile, same as timeline entries.

- [ ] **Step 2: Add the sitemap path**

In `src/pages/sitemap.xml.ts`, insert `'/learn/timepieces/'` after `'/learn/timeline/'`.

- [ ] **Step 3: Build and check**

Run: `npm run build && npx astro check`
Expected: build succeeds, `dist/learn/timepieces/index.html` exists, page contains all eight slugs' anchors, eight `Source` links minimum, and eight `/assets/timepieces/` image references that resolve in `dist/`.

- [ ] **Step 4: Commit**

```bash
git add src/pages/learn/timepieces.astro src/pages/sitemap.xml.ts
git commit -m "add notable timepieces page under Learn"
```

### Task 5: Entry points from Learn, Timeline and the landing page

**Files:**
- Modify: `src/pages/learn/index.astro`
- Modify: `src/pages/learn/timeline.astro`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: §10 link labels ("Read about notable timepieces" style, verb-first like existing CTAs).
- Produces: three inbound links, no header change. `BaseLayout` needs no edit: `/learn/timepieces/` matches `pathname.startsWith('/learn/')` and marks Learn current.

- [ ] **Step 1: Learn index**

Beside the existing timeline button (`src/pages/learn/index.astro:49-51`), add a second button linking `/learn/timepieces/`. Keep the heading and groups untouched; the pinned strings in `tests/site.test.ts` and the a11y spec stay valid.

- [ ] **Step 2: Timeline closing note**

Append one sentence to the existing `.note` panel in `src/pages/learn/timeline.astro:182-186`, linking to `/learn/timepieces/`, wording from §10. Do not touch any entry, anchor or source derivation in that file.

- [ ] **Step 3: Landing panel**

In `src/pages/index.astro`, below `.panels-row`, add a third panel (full width, same `.panel` styles) with the §10 heading and copy and a "Meet the timepieces" style button to `/learn/timepieces/`. This changes the landing layout under the fold only; hero, CTAs and both existing panels stay byte-identical. Check the assertions in `tests/site.test.ts:30-45` still hold (they forbid specific removed strings and a `<footer`, none of which this touches).

- [ ] **Step 4: Verify and commit**

Run: `npm run build && npm test`
Expected: PASS with no test edits needed in this task (new assertions land in Task 6).
```bash
git add src/pages/learn/index.astro src/pages/learn/timeline.astro src/pages/index.astro
git commit -m "link notable timepieces from Learn, timeline and landing"
```

### Task 6: Tests and accessibility coverage

**Files:**
- Modify: `tests/site.test.ts`
- Create: `tests/e2e/timepieces.spec.ts`
- Modify: `tests/a11y/axe.spec.ts`

**Interfaces:**
- Consumes: routes and strings from Tasks 4 and 5.
- Produces: permanent coverage so a future entry or licence regression fails CI.

- [ ] **Step 1: Build-output assertions**

Add a `describe('notable timepieces')` in `tests/site.test.ts` following the learn/timeline block style: page exists; contains all eight entry anchors and headings; contains eight `src="/assets/timepieces/<slug>.webp"` references and each file exists in `dist/assets/timepieces/` and `public/assets/timepieces/`; contains at least eight source URLs; Learn index, timeline note and landing panel each link to `/learn/timepieces/`; sitemap contains `/learn/timepieces/`. Pin the exact list of eight slugs in the test, as `LEARN_SLUGS` is pinned for parts.

- [ ] **Step 2: E2E flow**

```ts
test('landing panel reaches a timepiece and its source', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /timepieces/i }).first().click();
  await expect(page).toHaveURL(/\/learn\/timepieces\/?$/);
  await expect(page.getByRole('heading', { name: /omega speedmaster/i })).toBeVisible();
  await page.locator('#omega-speedmaster').scrollIntoViewIfNeeded();
  const source = page.getByRole('link', { name: /source/i }).first();
  await expect(source).toHaveAttribute('href', /^https:\/\//);
});
```
Adjust the heading matcher to the shipped §10 wording; keep the flow landing, entry, source.

- [ ] **Step 3: Axe coverage**

Add one test in `tests/a11y/axe.spec.ts` modelled on the Learn index test: goto `/learn/timepieces/`, assert the h1 by role name, `expectNoSeriousOrCritical`. Figure/figcaption and heading order (h1, then h2 per entry) are the main risks; fix markup, not the assertion.

- [ ] **Step 4: Run**

Run: `npm test && npm run test:e2e && npm run test:a11y`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add tests/site.test.ts tests/e2e/timepieces.spec.ts tests/a11y/axe.spec.ts
git commit -m "cover notable timepieces page with build, e2e and axe tests"
```

### Task 7: Visual baselines, screenshot review and the full gate chain

**Files:**
- Modify: `tests/visual/simulator.spec.ts` (add page captures following the existing Learn part-page pattern at `tests/visual/simulator.spec.ts:103`)
- Create (uncommitted artifacts): `docs/qa/timepieces/*.png`

**Interfaces:**
- Consumes: the finished page from Tasks 4 and 5.
- Produces: accepted visual baselines and the PR screenshot evidence `CONTRIBUTING.md` requires for visual changes.

- [ ] **Step 1: Screenshot sweep**

With `astro preview` running (stop any `astro dev` first, port 4321), capture at 1440×900 and 390×844: `/learn/timepieces/` top, one mid-page entry with a portrait image, the closing credits note, plus `/`, `/learn/` and `/learn/timeline/` to confirm the new entry points sit correctly. Save under `docs/qa/timepieces/` and eyeball every frame: no horizontal overflow at 390px, no badly cropped watch faces, figcaption credits legible in `--muted` on `--panel`, chips wrap cleanly, sticky header clears anchored headings after a chip click at both widths.

- [ ] **Step 2: Fix per-entry image fit if the sweep shows a problem**

Adjust only that entry: prefer a different `object-position` via an inline style or a frontmatter `fit` value consumed by the template, or re-derive the image with a centre-weighted crop. Re-screenshot the fixed entry only.

- [ ] **Step 3: Add visual baselines**

Desktop baseline for the page top and one entry, mobile baseline for the page top, in the existing spec style (`maxDiffPixelRatio: 0.001` pattern). Update baselines individually with `-g "<test>" --update-snapshots` only after eyeballing actuals; never blanket-update. The landing baseline will change because of the third panel; review that diff deliberately and accept it on its own.

- [ ] **Step 4: Full gate chain**

```sh
npm run validate:content
npm run check
npm test
npm run test:e2e
npm run test:a11y
npm run test:visual
```
Expected: all green. `npm run check` baseline already carries 18 pre-existing `z` deprecation hints in `src/content.config.ts`; the count may rise by the new schema's own lines only if the same pattern is unavoidable, and zero errors is the gate. Record any new hint count change in the PR description rather than fixing the pre-existing ones here (out of scope, see below).

- [ ] **Step 5: Commit**

```bash
git add tests/visual/simulator.spec.ts tests/visual/__snapshots__/
git commit -m "add notable timepieces visual baselines after screenshot review"
```

## Risks & mitigations

| Risk | Mitigation in this plan |
|---|---|
| A story claim is wrong or overstated by its maker | Claim ledger with per-entry guardrails (Task 1 Step 2), museum sources preferred, "first" claims qualified exactly as the source qualifies them, Armstrong/Aldrin and H4 prize handled as the worked examples of care |
| Image rights unclear, incompatible, or the photo shows a different model than captioned | Task 3 verifies licence and subject on the file page before download; validator allowlist gates the licence string; brand press images excluded by rule; fallback per entry is substitution or a labelled illustration, never a hopeful credit |
| CC BY-SA photographs inside an MIT project confuse reuse | Credits and licence links render on the page; the PR description notes each image file keeps its own licence, following the font precedent in `LICENSE:23-24`. Prefer public domain or CC BY files where a choice exists |
| Copy drifts from the copy document | §10 written first, content files transcribe it, validator bans em dashes in new fields, and Task 1 Step 3 re-reads §0 voice rules before code |
| Page feels like a duplicate of Timeline | Distinct jobs stated in both intros: Timeline explains the movement's dates and links to parts; this page tells whole-watch stories and links out to parts and timeline entries. Entry points are cross-links, not copies |
| Header crowding if later asked for top-level nav | Deferred deliberately (Approach 2 rejection); the Learn placement needs no header change and can be promoted later with a header redesign as its own task |
| Image weight hurts the calm, fast site | 1200px derivatives, lazy loading, immutable cache already configured for `/assets/`; 250KB per-file target checked in Task 3 |
| The not-yet-built guided Learn path lands first and conflicts | This plan touches `/learn/index.astro` only at its existing CTA row; if `2026-12-27-learn-two-paths` ships first, rebase Task 5 onto its hub and add the page as its third choice there instead. Neither plan depends on the other's internals |

## Decisions recorded (2026-12-27, plan author)

1. **Route and placement: `/learn/timepieces/`, single page, no nav change.** Rationale in Approaches. Designated name on the page is "Notable timepieces"; "timepieces" alone is the route word because it matches the user's ask and the site's vocabulary (the copy doc is the *timepiece* copy document).
2. **Eight launch entries, chronological, ending with quartz as a coda.** Balances pocket and marine forms against wristwatches, keeps one famous aviation story but not three, and gives the page a narrative arc a reader can follow in one sitting. Reserve list recorded for a second batch.
3. **Photographs over generated illustrations, with illustrations as the honest fallback.** The existing Learn reference images are project renders of single movement parts; a whole-watch render pipeline does not exist, and building one is a different project. Openly licensed museum and NASA photographs serve the stories better and keep the page's character distinct from the simulator's pixel look.
4. **No per-entry subpages, no filters, no search in v1.** Eight entries are read top to bottom; the date-chip index is the only navigation, mirroring the timeline. The collection schema keeps the subpage split cheap if the set grows.
5. **Assumption: no permission-seeking from brands.** If a future entry needs a press image, permission is a separate task with its own correspondence record. Nothing in v1 depends on a reply from a press office.

## Out of scope (list, do not fix here)

- Per-timepiece subpages, filtering, or grouping by type (pocket, wrist, marine counts as future IA work).
- The deprecated-`z` hints in `src/content.config.ts` (18 at baseline, 0 errors): pre-existing, unrelated; a fix touches the whole `parts` schema.
- Guided Learn path integration beyond the rebase note in Risks.
- New simulator parts or deep links for featured watches (chronograph cases already exist as demo assets; wiring them into the simulator is a separate feature).
- A second batch of entries (Tank, Ventura, Royal Oak, a dedicated pocket watch) until each passes the same claim-ledger and image-licence gates.
- The 404 page link row: adding this page there is a nice-to-have explicitly not included, to keep the change surface to the three entry points above.

## Self-review notes

- Spec coverage: placement and route with alternatives (Approaches, Decision 1); entry points from landing, Learn and timeline (Task 5); page structure on the timeline pattern (Task 4); content model reusing parts conventions with the new fields named (Data & API contracts, Task 2); image sources, licences and derivatives (Research basis image table, Task 3); historical-accuracy guardrails per entry (claim ledger); copy and design consistency gates (Global Constraints, Tasks 1 and 7); verification with `validate:content`, `astro check`, full test suites and both-width screenshots (Tasks 6 and 7).
- Type consistency: collection name `timepieces`, field names `slug`, `name`, `year`, `dateLabel`, `standfirst`, `image.{src,alt,credit,licence,licenceUrl,sourceUrl}`, `sources[].{label,url}`, `relatedPart` are used identically across Tasks 2, 3, 4 and 6. Route `/learn/timepieces/` is identical in Tasks 4, 5, 6 and the sitemap step.
- Baseline evidence gathered for this plan: `npm run validate:content` passes (13 part files) and `npx astro check` reports 0 errors with 18 pre-existing hints, both run in this workspace on 2026-12-27 before writing.
- Proportion: seven tasks for one page plus its content, images, links and coverage; each task ends in a committable, testable state and a reviewer could accept the copy task while rejecting the image task without losing the rest.
