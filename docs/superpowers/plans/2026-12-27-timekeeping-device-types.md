# Timekeeping Device Types — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Learn hub page and one subpage per type of timekeeping device, organised by what keeps time (the regulator), so a visitor can place the simulator's mechanical watch among sundials, water clocks, pendulum clocks, quartz clocks, and atomic clocks, then follow links back into the existing part pages, timeline, and simulator.

**Architecture:** Additive routes only. A new `types` content collection (`src/content/types/*.md`, one file per device type) drives a hub at `/learn/types/` and subpages at `/learn/types/<slug>/`, following the same static, no-JavaScript-needed pattern as the timeline (hardcoded, transcribed copy) and the part pages (content files with sourced history). Entry is from `/learn` only: no top-nav item, no landing-page change in v1, no change to `READING_ORDER`, part slugs, timeline anchors, or simulator deep links. `BaseLayout` already marks every `/learn/*` path (except `/learn/timeline`) as `learn` for `aria-current`, so the new pages show the correct nav state with no layout change.

**Tech Stack:** Astro 7.5.3, TypeScript 6, Astro content collections, Vitest 5 (build-output suites in `tests/site.test.ts`), Playwright 1.66 (e2e/visual/a11y), `scripts/validate-content.mjs` gate.

**Spec:** `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (§0 voice guide is binding; new §10 added by Task 1 before any code, per `CONTRIBUTING.md:37-39`), `docs/superpowers/specs/2026-12-25-timepiece-simulator-design.md` (Horology learning pages, IA, IP/licence rules), `DESIGN.md` (44rem read measure, tokens, 44px targets), `docs/qa/test-strategy.md` (suite map, baseline procedure).

## Decisions recorded (2026-12-27, user answers)

1. **Taxonomy by mechanism.** Types are organised by regulator/power source, not by form. Form examples (tower, pocket, wrist, marine) appear inside mechanism pages only where they explain the mechanism (e.g. marine chronometers under balance-wheel timekeepers).
2. **Hub plus subpages.** `/learn/types/` index plus one subpage per type, mirroring the `/learn` + `/learn/parts/<slug>` precedent. Not a single long page, and not a section grafted onto the Learn index.
3. **Navigation under Learn only.** No new top-nav item. `BaseLayout`'s mobile nav is designed to fit Home/Learn/Timeline/Simulator on one line at 390px (`DESIGN.md` Layout); a fifth item would force a redesign. Entry points: a CTA row on `/learn` beside the existing timeline button, and `seeAlso`/link-outs from relevant part pages only if already natural (Task 5).
4. **Licensed photographs, credited.** Real photos from Wikimedia Commons or museum CC-licensed collections, self-hosted under `public/assets/types/`, each with author/licence credit recorded (Task 2). No hotlinking (CSP is `default-src 'self'`), no generated illustrations in v1.
5. **Canonical copy spec changes first.** All new copy is written into `docs/superpowers/specs/2026-12-25-timepiece-copy.md` as a new §10 before code transcribes it. This page does require a change to the canonical copy specification; shipping copy in code first would break `CONTRIBUTING.md:37-39`.

## Assumptions (builder's calls, correctable in review)

- **Interval timers are out of scope as subpages.** Hourglasses, candle clocks, and incense clocks measure an interval rather than telling the time of day. The hub intro names this boundary in one sentence; the sundial page notes the sundial likewise shows solar time rather than keeping time autonomously (a distinction NIST's history itself makes).
- **Radio/GPS-received time gets a section, not a subpage.** A radio-controlled watch receives atomic time; it does not generate it. It is covered at the end of the atomic page.
- **Digital displays are not a type.** Display is not a regulator. The quartz page notes that most digital clocks are quartz-driven.
- **Seven subpages.** Sundials, water clocks, mechanical (verge), pendulum, balance-wheel portable timekeepers, quartz, atomic. Splitting mechanical further (weight vs spring drive) is deferred; the mainspring/fusee dates already live on the timeline and part pages.
- **No landing-page panel in v1.** The home page keeps its two panels (parts, timeline). Revisit only if Learn-entry traffic data suggests it.
- **Coordination with the unimplemented two-paths plan.** `docs/superpowers/plans/2026-12-27-learn-two-paths.md` (guided path) is not in the tree. If it lands first, the types entry point goes on the Learn hub alongside its path choice; this plan does not depend on it and must not be blocked by it.

## Research basis

- **NIST, "A Walk Through Time"** (nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/): sundials and water clocks in Egypt; weight-driven verge-and-foliot clocks; Huygens pendulum clock 1656 with error under 1 minute a day; Clement anchor escapement 1671; Graham temperature-compensated pendulum and marine chronometer work; Riefler free-pendulum clock 1889 (0.01 s/day); quartz clocks from 1920s crystal oscillators, piezoelectric principle, NIST quartz clocks accurate to about 3 seconds a year; atomic clocks superseding quartz.
- **NIST, "Second: The Past"** (nist.gov/si-redefinition/second/second-past): Egyptian sundials and water clocks, Ctesibius water clock (3rd century BCE, Alexandria), first mechanical clocks in 14th-century Europe accurate to about 15 minutes a day, Huygens pendulum clock built 1657 (see dispute note in Risks), Harrison's 18th-century marine chronometer, quartz oscillators of the early 1920s.
- **NIST SP 330 (SI Brochure, 2019), §2.3.1:** the second is defined by fixing the caesium-133 hyperfine transition frequency at exactly 9 192 631 770 Hz (13th CGPM, 1967). This is the one number on the atomic page that must be exact, digits grouped British-style, and it is verified against this source, not paraphrased.
- **Existing audited repo sources reused verbatim where the fact already exists:** verge escapement late 13th century, mainspring c. 1430, fusee 15th century, Huygens hairspring 1675 (with Hooke priority dispute), minute hand late 17th century, silicon hairsprings 2006. These carry `sourceUrl`s in `src/content/parts/*.md`; the types pages link to the timeline anchors and part pages rather than re-deriving them.
- **Per-section institutional sources to verify at authoring time (Task 1):** Royal Museums Greenwich for Harrison's H4; Science Museum Group collection pages for surviving early pendulum and verge clocks; Met Heilbrunn Timeline for ancient sundial/water-clock objects. No URL is copied into code until opened and checked in Task 1; Wikipedia is acceptable only where the existing content files already use it for that fact.

### Strong examples per type (candidates; each verified in Task 1 before copy is written)

| Subpage slug | Regulator in one line | Strong example to feature | Primary source to verify against |
|---|---|---|---|
| `sundials` | The Sun's apparent motion; a shadow falls where the gnomon points | Early Egyptian shadow clock, and a later horizontal garden sundial with an equation-of-time plate | NIST Walk Through Time; museum object page |
| `water-clocks` | Steady flow of water (inflow or outflow) | Ctesibius-type clock, 3rd century BCE Alexandria | NIST Second: The Past |
| `mechanical-verge` | Verge escapement and foliot, weight or spring driven | Early tower clock movement (verge and foliot) | NIST Walk Through Time; existing timeline entry (late 13th century) |
| `pendulum-clocks` | A pendulum's natural period, counted by anchor escapement | Huygens' first pendulum clock, 1656; Riefler regulators as the mature form | NIST Walk Through Time |
| `balance-wheel` | Balance wheel and hairspring (the simulator's regulator) | Harrison's H4 marine timekeeper; pocket then wrist watches | Royal Museums Greenwich; existing 1675 hairspring history item |
| `quartz-clocks` | A quartz crystal vibrating at a steady frequency when electrified | Bell Labs quartz clock work of the 1920s; a modern quartz wristwatch movement | NIST Walk Through Time |
| `atomic-clocks` | Transitions in atoms; caesium defines the second | NIST caesium fountain clock; NBS-1 as the first standard | NIST SP 330 §2.3.1; NIST cesium fountain page |

## Global Constraints

- Copy first: new §10 in the copy doc (Task 1) precedes all code. Sentence case, British English (centre, neighbours, off-centre; "caesium" not "cesium" in prose), full stops not exclamation marks, **no em dashes in new copy** (2026-12-27 amendment), digits for counts, "°" attached without space.
- Never invent facts (`CONTRIBUTING.md:44-45`). Every date, count, or accuracy figure traces to a source opened in Task 1 and recorded as a `sourceUrl` on the history item that carries it. Where sources disagree (Huygens 1656 vs 1657), the copy says so, following the timeline's handling of the Huygens/Hooke dispute.
- No new dependencies, no JavaScript required to read or navigate, no persistence, no accounts.
- Visual system unchanged: `BaseLayout read` (44rem), `var(--*)` tokens only, brass sole accent, Silkscreen headings, panels in the existing style, ≥44px targets, 2px brass `:focus-visible`, no shadows, state never colour alone (`DESIGN.md`).
- Preserve all existing routes, slugs, anchors, and deep links. New routes are additive only.
- Images: self-hosted files only; licences restricted to CC0, public domain, CC BY, or CC BY-SA with credit recorded before use (design spec IP rules: licence committed/recorded before the asset ships; no demo footage).

## File structure

| File | Responsibility now | Change in this plan |
|---|---|---|
| `docs/superpowers/specs/2026-12-25-timepiece-copy.md` | Canonical copy for every word of the app | New §10: hub copy, per-type subpage copy, SEO patterns, image credit pattern. Written first (Task 1) |
| `src/data/learn.ts` | `READING_ORDER`, `LEARN_GROUPS`, key-number generators | Add `TYPE_GROUPS`/`TYPES_ORDER` (7 slugs in teaching order) used by sitemap, hub, and tests, mirroring `READING_ORDER` |
| `src/content.config.ts` | `parts` collection schema | Add `types` collection: `slug`, `name`, `summary`, `regulator`, `howItWorks`, `limits`, `example` (name + text), `history[]` (`date`, `text`, `sourceUrl`), `seeAlso[]` (part slugs, type slugs, or `timeline#<anchor>`) |
| `src/content/types/*.md` (new, 7 files) | — | One file per type; prose transcribed from copy doc §10, never paraphrased |
| `src/pages/learn/types/index.astro` (new) | — | Hub: intro, boundary sentence, ordered type list with summary + regulator line, links to subpages, link back to `/learn` and timeline |
| `src/pages/learn/types/[slug].astro` (new) | — | Subpage template: name, summary lead, photo with credit, "What it keeps time by", "How it works", "Its limits", "A known example", sourced History list, "Where to read next" (part/timeline/simulator links), prev/next in `TYPES_ORDER` |
| `src/pages/learn/index.astro` | Learn index with timeline CTA | Add a "Read about the types of timekeeping device" CTA beside the timeline button (Task 5) |
| `src/pages/sitemap.xml.ts` | Static path list | Add `/learn/types/` and the 7 subpage paths from `TYPES_ORDER` |
| `src/layouts/BaseLayout.astro` | Nav + `aria-current` logic | No change expected: `/learn/types/*` already resolves to `learn`. Verify in Task 6 screenshot; change only if the check fails |
| `public/assets/types/<slug>.jpg` (new, 7 files) | — | Licensed photos, self-hosted; credit/licence record in `docs/qa/types-image-record.md` (Task 2) |
| `scripts/validate-content.mjs` | Content gates for `parts` | Extend: `types` slug parity with `TYPES_ORDER`, required fields non-empty, every history item has `sourceUrl`, `summary` ≤ 12 words and free of em dashes, `seeAlso` refs resolve, image file exists per slug |
| `tests/site.test.ts`, `tests/e2e/flows.spec.ts`, `tests/a11y/axe.spec.ts`, `tests/visual/simulator.spec.ts` | Build-output, flows, axe, baselines | New assertions/flows/baselines per Verification (Tasks 6-7) |

## Data & API contracts

- **Type entry shape** (content collection, frontmatter only; numbers never generated from `PartDef` here because these devices have no PartDef):
  ```ts
  // src/content.config.ts, types collection
  z.object({
    slug: z.string(),          // matches filename, e.g. 'quartz-clocks'
    name: z.string(),          // 'Quartz clocks', sentence case in prose
    summary: z.string(),       // one line, ≤12 words, no em dash; hub card + meta description seed
    regulator: z.string(),     // 'What it keeps time by', 1-2 sentences
    howItWorks: z.string(),    // 2-4 short sentences, first-use terms explained
    limits: z.string(),        // honest limits in the same breath (night/cloud for sundials, freezing for water, battery for quartz)
    example: z.object({ name: z.string(), text: z.string(), sourceUrl: z.string().regex(/^https?:\/\//) }),
    history: z.array(z.object({
      date: z.string(), text: z.string(),
      sourceUrl: z.string().regex(/^https?:\/\//),
    })).default([]),
    seeAlso: z.array(z.string()).default([]),  // part slug | type slug | timeline#<anchor>
  })
  ```
- **Ordering:** `TYPES_ORDER = ['sundials', 'water-clocks', 'mechanical-verge', 'pendulum-clocks', 'balance-wheel', 'quartz-clocks', 'atomic-clocks']` in `src/data/learn.ts`, the teaching order regulator-by-regulator. Hub, prev/next, sitemap, and tests all derive from it; no second copy of the list is hand-typed in page code.
- **Links out (no duplication):** `balance-wheel` page links the balance-wheel and hairspring part pages and `/simulator?train=example`; `mechanical-verge` links the escape-wheel part page (verge vs lever) and timeline anchors; `pendulum-clocks` links the 1675 timeline entry. Facts already sourced in part files are linked, not restated with a new source.
- **Images:** one photo per subpage at `public/assets/types/<slug>.jpg`, rendered like the part-page reference image (`<figure>` + `<figcaption>` credit, `loading="lazy"`, explicit `width`/`height` from the real file, descriptive alt text naming the device, not "reference illustration"). Hub cards are text-only in v1 (no thumbnails), matching the Learn index's text rows.
- **SEO (copy doc §10, pattern from §8):** hub title "Types of timekeeping device | Clockwork"; subpage title "{Name} | Clockwork"; description generated as `{summary} {first sentence of regulator}` truncated at 155 characters at a word boundary (same `truncateAtWord` helper the part pages use).

## Risks & mitigations

| Risk | Mitigation in this plan |
|---|---|
| Factual error or disputed date (Huygens 1656 vs 1657, "first" quartz clock, sundial-as-clock) | Task 1 source-opening checklist; copy states disputes plainly (timeline precedent); avoid "first" claims unless the opened source makes them; accuracy figures only where NIST states them |
| Copy drifts from the canonical spec | Copy-doc-first rule is Task 1, before code; validator gates em dashes, caps, and word counts; PR checklist in `CONTRIBUTING.md` requires spec-first edits |
| Image licensing (wrong licence, missing credit, hotlink blocked by CSP) | Task 2 admits only CC0/PD/CC BY/CC BY-SA; credit record committed with the files, before the pages reference them; self-hosted under `public/assets/types/`; a site test asserts each image resolves in `dist/` and each subpage carries its credit line |
| Duplication with timeline/part-page facts rotting in two places | Subpage history carries only dates not already on the timeline; overlapping facts link to existing anchors (`historyAnchor`) instead of restating |
| Page reads as a rival introduction that contradicts the simulator's story | Framing is explicit: the mechanical watch in the simulator is one regulator (balance and hairspring) among several; the balance-wheel page is where the two halves of the site meet, and it links both ways |
| Navigation clutter | No top-nav change (Decision 3); entry only from `/learn`; `aria-current` reuses the existing `/learn/` branch |
| Photo aspect ratios break the read measure | Subpage figure is full-column-width on mobile like the part-page image; screenshot checks at 390px confirm no overflow and legible credit (Verification) |

## Tasks

### Task 1: Copy doc §10 and source checklist (no code)

- [ ] Open and verify each source in the Research basis table; record the exact `sourceUrl` per fact. Resolve or explicitly note the Huygens 1656/1657 discrepancy.
- [ ] Write copy doc §10: hub intro (including the interval-timer boundary sentence), per-type `summary`/`regulator`/`howItWorks`/`limits`/`example`/history lines, SEO patterns, image credit pattern. Voice per §0: sentence case, British English, no em dashes, no exclamation marks.
- [ ] Checklist pass: every date/count traces to an opened source; "caesium" spelling; 9 192 631 770 grouped digits.

### Task 2: Image sourcing and credit record

- [ ] For each of the 7 slugs, select one photo (Commons/museum) under CC0/PD/CC BY/CC BY-SA. Verify the licence on the source page at download time; record author, licence name + URL, source page URL, retrieved date, and any crop/resize in `docs/qa/types-image-record.md`.
- [ ] Download to `public/assets/types/<slug>.jpg`, downscale to max 1200px wide, strip metadata beyond what the credit needs.
- [ ] Reject any candidate whose licence is NC/ND or unclear; substitute or ship that subpage text-only with the reason recorded. Never hotlink.

### Task 3: Data model and validator gates

- [ ] Add `TYPES_ORDER` to `src/data/learn.ts`.
- [ ] Add the `types` collection to `src/content.config.ts` per the contract above.
- [ ] Extend `scripts/validate-content.mjs` (and its fixture tests): slug parity, required non-empty fields, history `sourceUrl`s, summary word cap, em-dash ban, `seeAlso` resolution, image-exists check.
- [ ] Run: `npm run validate:content` — expected FAIL until Task 4 content exists; then PASS.

### Task 4: Content files

- [ ] Create the 7 `src/content/types/*.md` files, transcribed verbatim from copy doc §10.
- [ ] History items carry `date` + `text` + `sourceUrl`; facts already on the timeline are linked via `seeAlso` (`timeline#…`) instead of duplicated.

### Task 5: Pages and entry point

- [ ] Create `src/pages/learn/types/index.astro` (hub) and `src/pages/learn/types/[slug].astro` (template per contract), both `BaseLayout read`, panels/logic copied from the timeline and part-page templates respectively.
- [ ] Add the types CTA to `src/pages/learn/index.astro` beside the timeline button.
- [ ] Add hub + subpage paths to `src/pages/sitemap.xml.ts` from `TYPES_ORDER`.
- [ ] Run: `npm run build && npx astro check` — expected PASS, no type/template errors.

### Task 6: Tests, baselines, screenshot review

- [ ] `tests/site.test.ts`: hub exists and links all 7 subpages; each subpage exists with its image `src`, credit line, and at least one `Source` link; sitemap contains all 8 new paths; `/learn` links the hub; no em dash in built types pages.
- [ ] `tests/e2e/flows.spec.ts`: `/learn` → types hub → quartz subpage → back; balance-wheel subpage → `/simulator?train=example` deep link lands.
- [ ] `tests/a11y/axe.spec.ts`: hub and atomic subpage (longest numbers) at desktop return zero serious/critical violations.
- [ ] `tests/visual/simulator.spec.ts`: add desktop baselines for the hub and the sundial subpage (photo layout) at 1440×900, tolerance `maxDiffPixelRatio: 0.001`, animations disabled (existing pattern). Eyeball PNGs before committing; never blanket-update.
- [ ] Screenshot sweep (below) at 1440×900 and 390×844; save review shots outside baselines, inspect every frame.

### Task 7: Full gate chain

```sh
npm run validate:content
npx astro check
npm test
npm run test:e2e
npm run test:a11y
npm run test:visual
```

Expected: all green, twice over for the visual suite (idempotent baselines, per `docs/qa/test-strategy.md`).

## Verification plan (checks and what each screenshot must confirm)

Automated gates are Task 7 above. Screenshots are taken against `astro preview` (stop any `astro dev` first; port 4321), animations disabled, at the two named viewports:

| Shot | Page | Must confirm |
|---|---|---|
| 1 | `/learn/types/` at 1440×900 | Hub reads in one screen: intro, boundary sentence, all 7 type rows in teaching order, each row's summary legible; no horizontal scroll |
| 2 | `/learn/types/` at 390×844 | Same content stacks cleanly; rows remain ≥44px targets; header nav still one line (Home/Learn/Timeline/Simulator) with Learn marked current |
| 3 | `/learn/types/sundials/` at 1440×900 | Photo sits beside/below the lead without pushing text off-frame; credit line fully visible under the photo; section headings in order |
| 4 | `/learn/types/sundials/` at 390×844 | Photo full-width, credit wraps without overflow, no clipped text at the panel edges |
| 5 | `/learn/types/atomic-clocks/` at 1440×900 | The caesium figure 9 192 631 770 renders grouped and unbroken; source link present; page length comparable to a part page, not a wall |
| 6 | `/learn/` at 390×844 | New types CTA sits beside the timeline button without crowding or wrapping awkwardly |
| 7 | `/` at 1440×900 | Landing unchanged (no new panel): existing `landing-desktop.png` baseline still passes, proving Decision/assumption held |

## Out of scope

- Top-nav item, landing-page panel, footer changes.
- Subpages for hourglass/candle/incense clocks, electric (mains-synchronised) clocks, tuning-fork watches, GPS/radio clocks as standalone types.
- Thumbnails on the hub, comparison table page, glossary entries, quizzes.
- Simulator changes of any kind; the only simulator link is the existing `?train=example` deep link from the balance-wheel page.
- Touching `READING_ORDER`, part content, timeline entries, or captions.
