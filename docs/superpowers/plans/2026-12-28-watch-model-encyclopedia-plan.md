# Watch Model Encyclopedia Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a top-level watch-model encyclopedia at `/watches/` with dynamically loaded per-model pages, powered by a formal `models` content collection mirroring the existing `brands` and `timepieces` patterns.

**Architecture:** One markdown file per model in `src/content/models/<brandSlug>/<modelSlug>.md`, collected by a new `models` collection in `src/content.config.ts`. Three Astro page templates (`/watches/`, `/watches/[brand]/`, `/watches/[brand]/[model]/`) render every entry with no per-model code. A `validateModels` gate in `scripts/validate-content.mjs` enforces sources, enums, licences and cross-references before build. Images are self-hosted webp derivatives under `public/assets/models/<brandSlug>/<modelSlug>.webp` with timepieces-style credit figcaptions.

**Tech Stack:** Astro 7 static build, Astro content collections with zod schemas (`astro:content` / `astro/zod`), plain-Node-ESM validator (`scripts/validate-content.mjs` + `scripts/build-captions.mjs` helpers), Vitest site tests against `dist/`, Playwright e2e/a11y/visual projects. No new dependencies, no client JavaScript.

**Spec:** Copy spec `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (new section 13 to be written under Task 1 of this plan, before any page copy); researched dataset `docs/research/watch-models/<brand-slug>/<model-slug>.md` (20 drafts on this branch); parallel plan for `/learn/watch-types/` (`2026-12-28-standards-overhaul-and-watch-types-plan.md` in the main checkout, watch-types taxonomy dive / GMT / chronograph / pilot+field / reversible).

**Base commit:** `develop` @ `5d4067a` ("merge guided course redesign into develop"). **Plan gate:** this plan and the dataset only. No site code, schema wiring or pages are implemented by this branch. Implementation runs as Orca Run `run_c2f982ccf2fa` tasks T1 to T6 (see Sequenced implementation steps); T1 and T2 started in parallel child worktrees from this branch.

## Global Constraints

- Copy rules (`2026-12-25-timepiece-copy.md` section 0): calm plain sentence-case British English, full stops, no em dashes in any rendered-copy field, no AI tells or filler, never invent facts. Every horology claim traces to a source URL in the entry; contested "first" claims are attributed to their claimant.
- Source hierarchy: official brand product/heritage/archive pages and museum sources first (Seiko Museum, NASA, Smithsonian where used); reputable horology press only to fill gaps; Commons file pages only for images.
- Image licences: only the `timepieces` allowlist (Public domain | CC0 | CC BY x.y | CC BY-SA x.y, optional locale suffix), verified on the actual Commons file page with author, licence deed URL and native resolution read before download. No brand press images, no logo-download or replica sites. Trademark-sensitive or unfindable subjects stay imageless rather than borrowing dubious assets.
- Design tokens only (`var(--*)`), existing `read` layout width, flat panels, 2px brass `:focus-visible`, minimum 44px link targets, static no-JS pages, real width/height attributes on images.
- Provenance: every shipped fact must already exist in the researched draft dataset or in a source added during T4 migration with the same primary-first rule. Specs that are `TBD` in the drafts are never guessed; they are resolved from a primary source or omitted from rendered copy.
- Upstream has moved since the base commit: `develop` is now at `a30768f` (timepieces spine layout, qualified credit footer using `sourceUrl`, portrait photographs capped at 24rem centred). Integration must re-check `src/pages/learn/timepieces.astro`, `src/layouts/BaseLayout.astro` (concurrent header/search work) and `src/pages/search-index.json.ts` (new, untracked in the main checkout at research time) at merge time. Do not rebase this branch.

## Review Focus

1. A model whose family has no single movement or case (Tank, Santos, Reverso, Polaris, Overseas, Calatrava, Eco-Drive) is rendered as if one reference were the whole line. Expected: the movement/case blocks always name their representative reference, and the template labels them "Representative reference" where the draft notes a range. Pinned in Task 4 (data migration review) and Task 6 (site tests assert the representative-reference label on Tank and Reverso pages).
2. A "first" claim printed as settled fact (first quartz wristwatch, first diver, first luxury steel sports watch, tachymeter-on-bezel first). Expected: copy attributes the claim ("Seiko presents...", "Rolex describes...", "Omega describes...") and keeps qualifiers such as Cartier's "first modern". Pinned in Task 1 copy spec section 13 and Task 6 (grep the built HTML for unattributed-firsts list).
3. A cleared-but-mismatched photograph captioned as the wrong generation (Seamaster Diver chronograph photo on the three-hand Diver 300M page; later-model Santos/Reverso/Speedmaster photos). Expected: captions state exactly what the photo shows and does not show, copied from the draft `image.caption`. Pinned in Task 2 (IMAGE-STATUS report per-file subject verdict) and Task 6 (one site test per mismatched-caption model).
4. Slug collisions or broken cross-links introduced by the new routes (`/watches/` vs `/learn/types/` regulator pages vs the planned `/learn/watch-types/`). Expected: `/watches/<existing-brand-slug>/<model-slug>/` always resolves; brand references resolve to the `brands` collection; inbound links from `/brands/`, timepieces, timeline and watch-types use the same href builder. Pinned in Task 5/6 (validator cross-reference gates + e2e link crawl of the section).
5. A `TBD` sentinel from the drafts leaking into shipped frontmatter or rendered HTML (e.g. `jewels: "TBD"`, `current: ["TBD"]`, TBD image fields). Expected: T4 migration converts every draft TBD to either a sourced value or an omitted optional field; the validator rejects non-numeric optional numerics and empty required strings, so a leak fails CI. Pinned in Task 4 (grep for TBD in `src/content/models/` returns nothing) and Task 6.

---

## Approaches considered (brainstorming record)

1. **New top-level `models` collection at `/watches/` (recommended, specified below).** Mirrors `brands` exactly (top-level section, slug + sourced facts + image, validator gate, sitemap/search integration). Keeps regulator types (`/learn/types/`), story timepieces (`/learn/timepieces/`) and functional watch types (`/learn/watch-types/`) as three distinct concepts with distinct routes.
2. **Extend `timepieces`** with model fields and per-model pages. Rejected: `timepieces` is a single-page story collection (eight anchored entries, `standfirst` + prose body, no movement/case schema); stretching it would break its validator and blur "a watch with a story" with "a model in an encyclopedia".
3. **Extend `types` (regulator collection) or `learn.ts` data.** Rejected: `types` is organised by regulator (sundials to atomic clocks) with a closed seven-slug order; watch models are organised by brand and function. The parallel watch-types plan reaches the same conclusion for its page.
4. **Flat `/learn/watch-models/` section.** Viable but weaker: models are the natural sibling of `/brands/` (a model belongs to a brand first), the user brief frames this as a new top-level section alongside `/brands/`, and `/learn/` already carries four different organising ideas (parts, regulator types, stories, standards). Routing decided in section "Routing and IA" below; `/learn/watch-models/` is the documented fallback if the user prefers Learn placement (Open question Q7).

## Goals and non-goals

**Goals**

- One dynamically loaded encyclopedia page per shortlisted model (20 in v1), each giving basic sourced facts: identity, classification, why it exists, movement, case/dial, notable variants, current status, image with credit.
- A formal schema + validator that make "add a model" a one-file change with the same guarantees as brands/timepieces.
- Cross-linking both ways with `/brands/<slug>/`, `/learn/timepieces/`, `/learn/timeline/`, `/learn/standards/` and the planned `/learn/watch-types/` entries.
- Search and sitemap integration in the shapes already established on the site.

**Non-goals (v1)**

- Prices, retailer links, availability, or any commercial content.
- Exhaustive reference lists. `references` records current representative references and notable discontinued anchors only.
- A watch-type essay per category; that is the parallel `/learn/watch-types/` page. Model pages link to type entries, they do not restate them.
- Brands outside the existing twelve (notably Blancpain for Fifty Fathoms and Bulova for the Accutron lineage). Both are documented expansion candidates, not v1 entries, because the `brands` collection is the closed set of twelve and a model needs a resolvable `brandSlug`.
- User accounts, filtering UI beyond index grouping, or client-side search code (search is built concurrently; this section only emits index entries).

## Shortlist, inclusion criteria and dataset quality

**Inclusion criteria.** A model is in v1 if it meets at least two of: (a) changed what a wristwatch is for or how it is made (historical significance); (b) documented by primary brand/museum sources well enough to fill the schema without guessing; (c) covers a brand or a type the set would otherwise miss. Coverage balance was checked explicitly: all 12 brands appear; types cover dive, GMT, chronograph, pilot/field, reversible, dress/shaped, integrated sports, quartz-electronic and solar.

**Excluded with reasons.** Blancpain Fifty Fathoms and Bulova Accutron: significant, but their brands are not among the site's twelve (would need a brands-collection decision first). Tudor, Grand Seiko as a separate brand, and second models for already-covered brands: deferred to keep v1 at 20 with uniform quality.

| Brand | Model (slug) | Year | Categories (primary first) | Rationale in one line | Dataset grade |
|---|---|---|---|---|---|
| Rolex | Submariner (`submariner`) | 1953 | dive | The professional dive-watch template; Rolex's own first divers watch | B: jewels/frequency secondary-sourced; original 1953 ref TBD |
| Rolex | GMT-Master II (`gmt-master-ii`) | 1982 (lineage 1955) | gmt, pilot-field | Jumping local hour hand; dual-time travelling brief | A |
| Rolex | Cosmograph Daytona (`daytona`) | 1963 | chronograph | Racing chronograph, tachymeter on bezel | B: 4131 jewel count conflict 47 (Rolex sheet) vs 44 (secondary) |
| Omega | Seamaster Diver 300M (`seamaster-diver-300m`) | 1993 (lineage 1948) | dive | Seamaster centenary line into the modern 300M diver | B: cleared photo shows the chronograph variant; original 1993 ref TBD |
| Omega | Speedmaster Professional (`speedmaster-professional`) | 1957 (NASA 1965) | chronograph, pilot-field | NASA-qualified chronograph; Moonwatch | A |
| Patek Philippe | Nautilus (`nautilus`) | 1976 | integrated-sports | Genta porthole steel sports watch answering the Royal Oak | B: ladies quartz/Beta 21 claim unverified; original 120 m press-sourced |
| Patek Philippe | Calatrava (`calatrava`) | 1932 | dress | The purist round dress template (ref. 96) | B: ref. 96 original calibre/size TBD; only 2 sources (both official) |
| Audemars Piguet | Royal Oak (`royal-oak`) | 1972 | integrated-sports | First of the steel luxury sports watches (AP-attributed) | B: calibre 4302 frequency TBD (spec table did not render) |
| Cartier | Tank (`tank`) | 1917 | shaped, dress | Rectangular shaped watch; brancards from the tank plan view | B: 1899 MC jewels TBD; subline years TBD |
| Cartier | Santos (`santos`) | 1904 | pilot-field, shaped | Aviator's wristwatch for Santos-Dumont; visible bezel screws | B: 1847 MC jewels/frequency TBD |
| Seiko | Astron (`astron`) | 1969 | quartz-electronic | First quartz wristwatch (Seiko-attributed), 35SQ | B: diameter 35 vs 36 mm between two Seiko pages; water resistance TBD |
| Seiko | 1965 Diver / 62MAS (`diver-1965`) | 1965 | dive | Japan's first diver; Antarctic expedition watch | C: original calibre suffix/jewels/frequency TBD officially; no cleared image |
| Citizen | Eco-Drive (`eco-drive`) | 1976 | solar, quartz-electronic | First light-powered analogue quartz watch (Crystron Solar Cell) | B: line-level entry; 1976 diameter/water resistance TBD; framing is Q1 |
| Longines | Legend Diver (`legend-diver`) | 1959 | dive | Super-Compressor internal-bezel diver, revived 2007 | A |
| Longines | Spirit Zulu Time (`spirit-zulu-time`) | 2022 | gmt, pilot-field | Modern GMT in the Spirit pilot line, 1925 Zulu lineage | A |
| TAG Heuer | Carrera (`carrera`) | 1963 | chronograph | Driver-legibility racing chronograph named for the Panamericana | B: jewel count provisional (secondary); licence URL to confirm on file page |
| Jaeger-LeCoultre | Reverso (`reverso`) | 1931 | reversible, dress | Polo-protection reversible case, Chauvot patent | A |
| Jaeger-LeCoultre | Polaris (`polaris`) | 1968 | dive, complicated | Memovox alarm diver; modern Polaris collection source | C: no cleared image (Commons rate-limited in research pass) |
| Vacheron Constantin | Overseas (`overseas`) | 1996 | integrated-sports | 222-inspired travel sports line, Maltese-cross bracelet | C: no cleared image; 1996 refs TBD; product specs from official search content (403 on direct fetch) |
| Breguet | Type XX (`type-xx`) | 1953 designation (deliveries from 1954) | pilot-field, chronograph | French aviation flyback chronograph lineage | C: no cleared image; calibre 728 jewels TBD; year convention is Q2 |

Grades: **A** = every core field primary-sourced and image licence-cleared (minor reference additions may remain). **B** = publishable after the named secondary/TBD items are resolved or omitted in T4. **C** = material gaps (image and/or original-movement specs) that T2/T4 must close or explicitly carry as honest omissions before launch. Counts: A 5, B 11, C 4. Images licence-cleared at research time: 16 of 20 (Polaris, Overseas, Type XX and Seiko Diver 1965 unresolved). Every entry has at least 2 sources with at least one official/museum source; summaries run 19 to 37 words; no draft contains an em dash.

Coverage check: brands Rolex 3, Omega 2, Patek Philippe 2, Cartier 2, Seiko 2, Citizen 1, Longines 2, TAG Heuer 1, Jaeger-LeCoultre 2, Audemars Piguet 1, Vacheron Constantin 1, Breguet 1. Primary categories: dive 5, chronograph 3, gmt 2, integrated-sports 3, dress 1 (plus dress secondary), shaped 1 (plus secondary), reversible 1, pilot-field 1 (plus secondary), quartz-electronic 1 (plus solar), solar 1. GMT is the thinnest primary category (2) and is covered by both the Rolex and Longines entries.

Date corrections surfaced by research (brief assumptions superseded by primary sources): GMT-Master lineage is **1955** per Rolex (not 1954); Longines Legend Diver origin is **1959** ref. 7042 per Longines (not 1960; "Snorkel" wording not found on opened Longines pages); Citizen **Eco-Drive One is 2016** per Citizen (not 2010), which is why the Eco-Drive entry is dated to the 1976 Crystron Solar Cell; Breguet Type XX relaunch was **2023** (not 2024) per Breguet/Swatch Group, with a gold civilian following in 2024.

## Proposed schema (`models` collection)

File layout mirrors `brands` with a brand subdirectory: `src/content/models/<brandSlug>/<modelSlug>.md`, loader `glob({ pattern: '**/*.md', base: './src/content/models' })`. The draft dataset under `docs/research/watch-models/` uses exactly this layout and field shape.

```ts
const models = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/models' }),
  schema: z.object({
    slug: z.string(),              // model slug alone, e.g. "submariner"; equals filename
    brandSlug: z.enum(BRAND_SLUGS), // must resolve to a brands entry (validator, Task 1)
    name: z.string(),              // "<Brand> <Model>", sentence-case brand styling preserved
    yearIntroduced: z.number().int(),
    dateLabel: z.string(),         // display year(s), e.g. "1982 (GMT-Master lineage: 1955)"
    categories: z.array(z.enum(MODEL_CATEGORIES)).min(1), // first entry is primary
    summary: z.string(),           // <= 60 words (validator); target <= 35
    intendedUse: z.string(),       // one sentence
    whyExists: z.string(),         // 2 to 4 sentences, design brief
    innovations: z.array(z.string()).default([]),
    references: z.object({
      current: z.array(z.string()).default([]),       // may be empty for discontinued models
      notableDiscontinued: z.array(z.object({
        ref: z.string(), label: z.string(),
      })).default([]),
    }),
    status: z.enum(['in-production', 'discontinued', 'heritage-only']),
    statusNote: z.string().optional(),
    movement: z.object({
      calibre: z.string(),
      type: z.enum(['automatic', 'manual', 'quartz', 'solar-quartz', 'spring-drive', 'tuning-fork']),
      jewels: z.number().int().positive().optional(),
      frequency: z.string().optional(),
      powerReserveHours: z.number().positive().optional(),
      powerReserveLabel: z.string().optional(),
      origin: z.enum(['in-house', 'partly', 'sourced', 'unknown']),
      originText: z.string(),
    }),
    case: z.object({
      material: z.string(),
      diameterMm: z.number().positive().optional(),   // omit for shaped/non-round cases; use diameterLabel
      diameterLabel: z.string(),                       // always renders ("38.1 mm length by 27.8 mm width, ...")
      waterResistanceM: z.number().int().positive().optional(),
      waterResistanceLabel: z.string().optional(),
      signatureElements: z.array(z.string()).default([]),
    }),
    variants: z.array(z.object({
      name: z.string(),
      reference: z.string().optional(),
      yearLabel: z.string().optional(),
      note: z.string(),
    })).default([]),
    image: z.object({               // same shape as timepieces.image
      src: z.string(), alt: z.string(), credit: z.string(),
      licence: z.string(), licenceUrl: z.string().regex(/^https:\/\//),
      sourceUrl: z.string().regex(/^https:\/\//),
      caption: z.string().optional(),
    }),
    sources: z.array(z.object({
      label: z.string(),
      url: z.string().regex(/^https?:\/\//),
      kind: z.enum(['official', 'museum', 'press', 'reference']),
    })).min(2),
    relatedTimepieceSlug: z.string().optional(),   // must resolve to a timepieces slug (validator)
  }),
});
```

`MODEL_CATEGORIES` (aligned with the planned watch-types taxonomy, superset for model-only kinds): `dive`, `gmt`, `chronograph`, `pilot-field`, `reversible`, `dress`, `integrated-sports`, `quartz-electronic`, `solar`, `shaped`, `complicated`, `marine`. The five watch-types anchors (dive, gmt, chronograph, pilot-field, reversible) are a subset, so a watch-types entry can link to every model whose `categories` contain its anchor.

Field rules: `summary` at most 60 words (brands gate) with a 35-word drafting target; `whyExists` at most 90 words; rendered-copy fields (`name`, `summary`, `intendedUse`, `whyExists`, `innovations[]`, `statusNote`, `movement.originText`, `case.*` strings, `variants[].note`, `image.alt`, `image.caption`, source labels, markdown body) carry no em dashes. Numeric optionals (`jewels`, `diameterMm`, `waterResistanceM`, `powerReserveHours`) are omitted when unknown, never sentineled. `references.current` may be empty only when `status` is not `in-production`.

### Reconciliation notes for T1/T2 (read before writing schema or migrating data)

The drafts were normalised by the lead against worker assumptions. Where this plan differs from a worker's assumed shape, the plan wins and T4 reconciles:

1. **Slug convention.** Drafts use model-only `slug` plus separate `brandSlug`; uniqueness is the pair, filename is `<slug>.md` inside the brand directory. If T1 chose composite slugs (`rolex-submariner`), migrate file names and `slug` values in T4 instead of changing routes.
2. **Movement origin enum.** Plan: `in-house | partly | sourced | unknown`. Workers used `yes` and `eta-exclusive` (Longines); drafts already map both to `in-house`/`sourced` with the ETA-exclusive nuance kept in `originText`. Do not reintroduce `eta-exclusive` as an enum value.
3. **Status enum.** Plan: `in-production | discontinued | heritage-only`. Workers used `current`; drafts already map it to `in-production`.
4. **Movement type enum.** Plan uses `manual` (not `manual-winding`) and `solar-quartz`; `spring-drive` and `tuning-fork` are reserved unused values for future entries (e.g. a Spring Drive model), not needed by v1.
5. **Category names.** Plan uses `pilot-field` (watch-types anchor name), not `pilot`; drafts already normalised.
6. **TBD sentinels.** Drafts use the string `"TBD"` in strike-able places (`references.current: ["TBD"]`, `jewels: "TBD"`, image blocks for the 4 imageless models, Carrera PD `licenceUrl`). The shipped schema rejects all of these by type. T4 must convert each TBD to a sourced value or an omitted optional; imageless models either get a cleared image in T2 or ship with the image block omitted only if the schema is relaxed to optional image (builder call, Task 2; preferred: block launch of that model page until an image clears, or render the types-style "Photograph not available yet" placeholder with no image fields).
7. **Shaped cases.** Tank and Reverso have no single diameter: `diameterMm` omitted, `diameterLabel` carries length by width. Do not coerce a width into `diameterMm`.
8. **Licence allowlist.** Reuse the `timepieces` regex; it must also accept the France port suffix (`CC BY-SA 2.0 fr`) if any T2 image needs it (the timepieces image record already flags this decision). Carrera's public-domain file takes the Public Domain Mark deed URL once read on its file page.
9. **`relatedTimepieceSlug`.** Drafts use `TBD` where no timepiece exists; shipped entries omit the field. Values must resolve to existing timepiece slugs (`cartier-santos`, `jaeger-lecoultre-reverso`, `omega-speedmaster`, `seiko-quartz-astron-35sq`).

## Routing and IA

Recommended top-level routes, parallel to `/brands/`:

- `/watches/` index: all 20 models grouped by brand (brand order = founding order, as on `/brands/`), each card linking to its model page; primary category shown as text.
- `/watches/[brand]/`: that brand's models only, with a link back to `/brands/<brand>/` for the brand facts page. This page does not restate brand facts (founded, location, in-house summary live only on `/brands/[slug]/`).
- `/watches/[brand]/[model]/`: the model detail page.

Weighed against neighbours: `/learn/types/` is regulator-organised device types (sundials to atomic clocks) and must not be confused with watch models; copy on both hubs keeps the existing disambiguating sentence pattern. The planned `/learn/watch-types/` organises watches by function in five anchored entries; model pages are the per-model depth behind those entries, linked from each entry's examples, and model pages link back to their primary category anchor once that page exists. `/learn/timepieces/` keeps its story entries; a model page links to a timepiece entry only where `relatedTimepieceSlug` resolves, and vice versa in T5. `/watches/` (not `/models/`) because the word matches reader vocabulary and the `/brands/` sibling; `/learn/watch-models/` is the fallback in Q7.

Nav: add "Watches" as a top-level link next to "Brands" in `BaseLayout.astro` (coordinate with the concurrent header/search edits; do not race that file). `currentPage` detection gains a `watches` case mirroring `brands`.

## Page templates

All three use `BaseLayout`, the `read` measure where prose-led, existing panel/fact-row styles from `brands/[slug].astro`, and figcaption pattern from `learn/types/[slug].astro` and `learn/timepieces.astro`: credit text, then licence as a link, "Source page" linked to `image.sourceUrl` (types pattern) or the qualified footer line (post-`a30768f` timepieces pattern; pick one at integration and use it consistently).

**Index (`/watches/`).** Eyebrow "Watches", H1 "Watch models", lead from copy spec section 13. Brand groups in founding order; model links are name + year + primary category. Models without a cleared image still list (text link, no thumbnail) so the index never shows a broken image.

**Brand (`/watches/[brand]/`).** Breadcrumb Watches / Brand. H1 is the brand name with "models" glossed in the lead (copy spec wording). Model list sorted by `yearIntroduced`; each entry: name link, `dateLabel`, `categories` primary label, one-line `summary`. Footer link "Read about <Brand>" to `/brands/<brand>/`.

**Model detail (`/watches/[brand]/[model]/`).** Breadcrumb Watches / Brand / Model. H1 `name`; lead = `summary`. Figure with `alt`, dimensions from the derivative record, caption (where present) then credit/licence/source. Fact panels in fixed order: "Facts" (introduced `dateLabel`, primary category label, status from enum + `statusNote`, current references, notable discontinued references); "Why it exists" (`whyExists`, then `innovations` list); "Movement" (calibre, type label, jewels/frequency/power reserve only when present, origin enum rendered via the brands in-house wording pattern plus `originText`); "Case and dial" (material, `diameterLabel`, water resistance label when present, `signatureElements` list); "Variants" (table/list of `variants`, name + reference + yearLabel + note); markdown body (short prose, may be empty beyond a closing paragraph in v1); "Sources" (labelled links, `kind` not rendered as a badge); "Where to read next" cross-links (brand page, related timepiece, timeline anchors where the draft body records them, watch-types primary anchor when the page exists, standards entries for dive/GMT models such as ISO 6425). Prev/next within the same brand by `yearIntroduced`, mirroring brand ordering on `/brands/[slug]/`.

SEO (copy spec section 13 patterns): model title "{name} | Clockwork", description = summary truncated at 155 characters at a word boundary (existing `truncateAtWord` helper); index title "Watch models | Clockwork"; brand title "{Brand} models | Clockwork".

## Image policy

- Derivatives: webp, long edge at most 900px (tighter than the 1200px timepieces derivatives because model pages also show the image beside fact panels), under 250KB, originals kept outside the repo; derivative dimensions recorded in `docs/qa/models-image-record.md` (mirroring `docs/qa/timepieces-image-record.md`) and consumed by the detail template the way `IMAGE_DIMENSIONS` is in `timepieces.astro`.
- Sources: Wikimedia Commons PD/CC files read on their actual file pages (author, exact licence name + deed URL, what the photo actually shows, native resolution), or official press assets only where the licence terms permit reuse and the record says so. Blacklist replica-shop and misdescribed files exactly as the timepieces record does (its rejected-file reasoning is the template). Every mismatched-generation photo keeps its honest caption from the draft (e.g. Seamaster chronograph photo, later-model Santos/Reverso/Speedmaster/Carrera photos, 15202 Royal Oak photo, bronze Legend Diver photo, generic Eco-Drive/Spirit Zulu Time photos).
- The 4 unresolved models (Polaris, Overseas, Type XX, Seiko Diver 1965) get a fresh slow Commons pass in T2 (spaced calls, descriptive User-Agent, category listings first). If none clears, the builder call in Task 2 applies; do not fall back to brand product photography without a licence.
- Attribution: figcaption "Credit: {author}, {licence link}" plus caption text where the draft supplies one; CC BY-SA derivatives carry their licence inside the codebase as the timepieces derivatives already do.

## Validator gates (`validateModels` in `scripts/validate-content.mjs`)

Mirror `validateBrands`/`validateTimepieces` structure; invoked from `main()` like the brands gate, with `--models-dir=` override for tests:

1. `slug` present, equals filename, unique per `(brandSlug, slug)` pair; file's parent directory equals `brandSlug`.
2. `brandSlug` resolves to an existing `brands` collection slug (read `src/content/brands/*.md` slugs).
3. Required non-empty strings: `name`, `dateLabel`, `summary`, `intendedUse`, `whyExists`, `movement.calibre`, `movement.originText`, `case.material`, `case.diameterLabel`.
4. `yearIntroduced` integer within 1500 to 2026.
5. `categories` non-empty, every value in `MODEL_CATEGORIES`; first value is the primary (rendering only, no cross-check).
6. `status` in enum; `movement.type` and `movement.origin` in enums.
7. Optional numerics (`jewels`, `diameterMm`, `waterResistanceM`, `powerReserveHours`) must be numbers when present (rejects `"TBD"` leaks); `diameterMm` may be absent only with a non-empty `diameterLabel` (already required).
8. Word limits: `summary` at most 60 words, `whyExists` at most 90 words (reuse `wordCount` from `build-captions.mjs`).
9. No em dash in any rendered-copy field listed in the schema section, nor in the markdown body (timepieces gate style).
10. `sources`: at least 2 items, each `{label, url, kind}` with kind in enum, label non-empty, url `https?://`; at least one source with kind `official` or `museum`.
11. `image` (when present, and required unless Task 2's imageless call is taken): `src` starts with `/assets/models/<brandSlug>/`, file exists under `public/assets/models/<brandSlug>/`, `alt`/`credit`/`licence` non-empty, licence matches the timepieces allowlist regex, `licenceUrl` and `sourceUrl` are `https://`.
12. `relatedTimepieceSlug`, when present, resolves to an existing `src/content/timepieces/` slug.
13. `references.current` non-empty when `status` is `in-production`; `references.*.ref` non-empty strings (no `"TBD"` sentinel: the literal string fails a dedicated check).
14. Summary line printed by `main()` gains the models count.

## Copy-spec section 13 outline (write in Task 1, before page copy)

New section "13. Watch models (added 2026-12-28)" in `docs/superpowers/specs/2026-12-25-timepiece-copy.md`, containing only decisions and patterns, no page prose yet:

- Route set and nav label placement; disambiguation sentences versus `/learn/types/` and `/learn/watch-types/`.
- Index/brand/detail title and description patterns (section 8 style), including the 155-character truncation rule.
- Field limits and voice rules restated for model fields (summary, whyExists, innovations attribution rule with the contested-firsts list from Review Focus 2, representative-reference labelling rule).
- Category label wording for all 12 enum values (display strings, sentence case).
- Status display wording (`in-production` / `discontinued` / `heritage-only`) and movement type/origin display wording mirroring the brands in-house pattern.
- Image caption/credit pattern (which of the two existing figcaption patterns wins after `a30768f`).
- Cross-link anchor text patterns ("Read about <Brand>", "Notable timepieces: <name>", watch-types category links, standards links for dive/GMT models).
- Empty states: imageless model placeholder wording (types pattern "Photograph not available for {name} yet."), a brand with no models (cannot occur in v1; wording still specified), discontinued-model current-references line.
- Search snippet pattern (see below) and sitemap note.
- Entry points: header nav item, `/brands/[slug]/` "Models in the encyclopedia" panel heading/link pattern, learn-index mention if Q7 chooses Learn placement.

## Sitemap and search integration

Sitemap (`src/pages/sitemap.xml.ts`): add `/watches/`, one `/watches/<brand>/` per brand that has models, and one `/watches/<brand>/<model>/` per entry, following the brands block pattern (slugs derived from the `models` collection, sorted).

Search (concurrent feature, index at `/search-index.json`, entries `{title, href, group, snippet}`): emit one entry per model page with `title` = `name`, `href` = `/watches/<brandSlug>/<slug>/`, `group` = `"Watch models"`, `snippet` = `"{brandName}, {dateLabel}. {summary} {currentFirstReference}"` (brand name resolved from the brands collection in the builder, first current reference omitted when empty). Also emit the `/watches/` index as a Page/section entry with the section 13 lead's first sentence, mirroring the Brands index entry. Re-check the builder's final shape at integration time; snippet is the searchable text, so include calibre and primary category words in the snippet string.

## Cross-linking map

| From | To | Mechanism |
|---|---|---|
| `/brands/[slug]/` | new "Models in the encyclopedia" panel listing that brand's models | renders from `models` where `brandSlug` matches; ships in T5 |
| Model detail | `/brands/<brandSlug>/` | "Read about <Brand>" link in facts/sources area |
| Model detail | `/learn/timepieces/#<slug>` | `relatedTimepieceSlug` (Speedmaster, Reverso, Santos, Astron in v1) |
| `/learn/timepieces/` entries | model pages | T5 adds one "Read the model entry" link per matching entry (Santos, Reverso, Speedmaster, Astron) without altering entry facts |
| Model detail | `/learn/timeline/#<anchor>` | where the draft body/claim map ties to a timeline entry (Astron 1969, Accutron-era electronic context only where sourced); T4 records anchors per model, T5 renders |
| Model detail | `/learn/standards/` entries | dive models link ISO 6425 anchor; GMT models link ISO 22810 context where the entry text supports it; added in T5, wording from copy spec section 13 |
| Model detail | `/learn/watch-types/#<primary-category>` | forward link emitted only once that page ships (parallel plan); v1 code path exists but renders nothing until anchors exist, or ships together in T5 coordination |
| `/learn/watch-types/` examples | model pages | owned by the watch-types plan; model `categories` enum alignment (this plan) is the contract |
| Index/brand pages | each other and model pages | plain links, breadcrumb pattern |

## Sequenced implementation steps

Tasks are the Orca Run DAG. T1 and T2 started in parallel child worktrees from this branch (their drafts are the `docs/research/watch-models/` files); the coordinator integrates their commits into `feat/watch-model-encyclopedia` after this plan lands. T3 depends on T1, T4 depends on T1+T2, T5 depends on T3+T4, T6 depends on all.

### Task 1 (T1): Copy spec section 13, `models` schema, validator gates

**Files:** Modify `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (append section 13 per outline above); modify `src/content.config.ts` (add `models` collection + `MODEL_CATEGORIES`/`BRAND_SLUGS` consts); modify `scripts/validate-content.mjs` (add `validateModels` + `main()` wiring); Test: `tests/` validator unit coverage mirroring existing brands/timepieces tests if a harness exists, else the gate exercised via `npm run validate:content` against a fixture dir (`--models-dir=`).

**Interfaces:** Produces the exact schema in "Proposed schema" (with reconciliation notes applied) and `validateModels(entries, { brandSlugs, timepieceSlugs, imageDir }) -> errors[]` consumed by T6. `BRAND_SLUGS` is derived from the brands collection files at build time in `content.config.ts`? No: zod enums are static, so the const lists the twelve current brand slugs with a comment that it must track `src/content/brands/`; the validator (not the schema) is the resolving authority.

- [ ] **Step 1:** Write copy spec section 13 from the outline. No page copy beyond patterns and labels.
- [ ] **Step 2:** Add the `models` collection exactly as specified; run `npm run check` (expected: fails only because `src/content/models/` does not exist yet, or passes with an empty glob, per Astro behaviour; record which).
- [ ] **Step 3:** Implement `validateModels` with gates 1 to 14 above; wire into `main()` with brands-style error prefix `models: <file>`.
- [ ] **Step 4:** Run `npm run validate:content` against the empty/missing dir and against a one-file fixture copied from `docs/research/watch-models/rolex/submariner.md` with TBD sentinels removed by hand; expected: gate passes the cleaned fixture and rejects the raw draft with named errors (TBD numerics, sentinel refs), proving the leak gate works.
- [ ] **Step 5:** Commit `feat(models): add models schema and validator gates`.

### Task 2 (T2): Licensed images and IMAGE-STATUS report

**Files:** Create `public/assets/models/<brand>/<slug>.webp` (16 cleared candidates first); Create `docs/qa/models-image-record.md`.

**Interfaces:** Consumes draft `image` blocks. Produces derivative files + dimensions consumed by Task 3's template (`IMAGE_DIMENSIONS` pattern) and a per-model verdict (pass / pass-with-caption / rejected / unresolved) consumed by T6 tests.

- [ ] **Step 1:** For each cleared candidate, re-read the Commons file page (author, licence deed, native resolution, actual subject), download the original outside the repo, make a webp derivative (long edge at most 900px, under 250KB), view it, and record the verdict with the exact caption/alt wording that must ship. Reuse the timepieces record format.
- [ ] **Step 2:** Slow retry pass for Polaris, Overseas, Type XX and Seiko Diver 1965 (category listings, spaced API calls, descriptive User-Agent). Record searches attempted for any still unresolved.
- [ ] **Step 3:** Builder call for unresolved models, recorded in the report: preferred order is (a) clear a Commons image, (b) ship the model page with the types-style imageless placeholder and no `image` block (requires the schema image block to be optional in Task 1; if Task 1 shipped it required, this task amends it), (c) drop the model from v1. Never (d) use an unlicensed brand product photo.
- [ ] **Step 4:** Run a licence/attribution audit over the derivatives (every file maps to a record row; every record row names licence deed URL). Commit `feat(models): add licensed model images and image record`.

### Task 3 (T3): Dynamic pages (`/watches/` index, brand lists, model detail)

**Files:** Create `src/pages/watches/index.astro`, `src/pages/watches/[brand].astro`, `src/pages/watches/[brand]/[model].astro`; modify `src/layouts/BaseLayout.astro` (nav item + `currentPage` case, coordinated with concurrent header work); Test: `tests/site.test.ts` additions stubbed here, completed in Task 6.

**Interfaces:** Consumes `models` + `brands` collections and Task 2 dimensions. Produces the three routes and the href convention `/watches/<brandSlug>/<slug>/` used by Tasks 4 to 6.

- [ ] **Step 1:** Write the failing site test for one model page (Speedmaster: H1, facts rows, figure caption with licence link, sources list, brand back-link) and run `npm test` to confirm failure.
- [ ] **Step 2:** Implement the model detail template per "Page templates" (fact panels in fixed order, optional fields omitted cleanly, representative-reference labels).
- [ ] **Step 3:** Implement brand and index templates (brand groups in founding order via the brands collection; models sorted by `yearIntroduced` then slug).
- [ ] **Step 4:** Add the nav item and `currentPage` case; update `src/pages/sitemap.xml.ts` (Task 5 owns search, sitemap may land here if simpler).
- [ ] **Step 5:** Commit `feat(models): add dynamic watch model pages`.

### Task 4 (T4): Data migration from drafts to `src/content/models/`

**Files:** Create 20 files under `src/content/models/<brand>/<slug>.md` from `docs/research/watch-models/`; modify `docs/research/watch-models/` only to add a migration note header per file pointing at the shipped entry (optional, coordinator call).

**Interfaces:** Consumes Tasks 1 to 2 (schema, images). Produces shipped content that passes `validate:content` with zero TBD sentinels.

- [ ] **Step 1:** Copy each draft; convert every TBD: sourced value (with source added to `sources[]`) or omitted optional. Resolve or explicitly omit per-entry named items: Daytona jewels (Q3), Astron diameter (Q4), Royal Oak 4302 frequency, Cartier 1899 MC/1847 MC jewels/frequency, Tank subline years, Carrera jewels + PD licence URL, Seiko Diver original calibre specs.
- [ ] **Step 2:** Tighten `whyExists`/`summary` wording only where the draft exceeds limits or contains a Review-Focus-2 unattributed first; keep every claim's source mapping. Body prose: carry over the draft's short notes as the entry body only where they are reader-facing copy per section 13; research-only notes (search attempts) stay in the research file, not shipped.
- [ ] **Step 3:** `grep -rn TBD src/content/models/` returns nothing; `npm run validate:content && npm run check` pass.
- [ ] **Step 4:** Commit `feat(models): migrate researched model entries into the models collection`.

### Task 5 (T5): Cross-links, search index, sitemap

**Files:** Modify `src/pages/brands/[slug].astro` (models panel); modify `src/pages/learn/timepieces.astro` (model-entry links, coordinated with the merged `a30768f` layout); modify `src/pages/search-index.json.ts` (model entries in the concurrent builder's final shape); modify `src/pages/sitemap.xml.ts` if not done in Task 3; timeline/standards/watch-types link additions per the cross-linking map.

**Interfaces:** Consumes Tasks 3 to 4. Produces the inbound links the e2e crawl in Task 6 asserts.

- [ ] **Step 1:** Add the brands models panel (renders nothing for a brand with no models; all twelve have at least one in v1).
- [ ] **Step 2:** Add search entries per the snippet pattern above and sitemap paths; verify `/search-index.json` contains 20 model entries with group "Watch models".
- [ ] **Step 3:** Add timepieces, timeline, standards and (when available) watch-types links per the map; no factual copy changes on those pages beyond link text from section 13.
- [ ] **Step 4:** Commit `feat(models): cross-link models with brands, learn pages, search and sitemap`.

### Task 6 (T6): Verification (validate, check, unit/site, e2e, a11y, visual)

**Files:** Modify `tests/site.test.ts` (models describe block); modify `tests/e2e/` (new `models.spec.ts` or additions mirroring `brands.spec.ts`/`timepieces.spec.ts`); visual baselines under `tests/visual/__snapshots__/`; `docs/qa/models-image-record.md` finalised in Task 2.

- [ ] **Step 1:** Site tests: index lists all 20 hrefs; every model page exists in `dist/`; every `image.src` exists in `public/` and `dist/`; figcaption licence links present on pages with images; representative-reference label present on Tank and Reverso; mismatched-caption strings present on Seamaster Diver 300M, Santos, Reverso, Speedmaster pages; sitemap contains index, brand and model paths; built HTML contains no "TBD" and no unattributed-firsts phrases from the Review Focus list.
- [ ] **Step 2:** `npm run validate:content && npm run check && npm test` all pass; record output.
- [ ] **Step 3:** `npm run test:e2e` with models cases: nav entry reaches `/watches/`; brand panel on `/brands/rolex/` reaches Submariner; model page reaches brand, timepiece (Speedmaster), timeline and standards targets; keyboard tab order is reading order with visible focus.
- [ ] **Step 4:** `npm run test:a11y` passes (axe, zero serious/critical) including the three new templates at desktop and mobile widths; manual 390px captures reviewed for horizontal scroll and figure sizing (portrait-model images capped per post-`a30768f` timepieces treatment).
- [ ] **Step 5:** `npm run test:visual` baselines generated, reviewed at full size (no unintended shifts on brands/timepieces pages beyond the added links), then re-run clean. Commit `test(models): cover watch model encyclopedia end to end`.

## Risks

- **Upstream drift.** `develop` moved once already (`a30768f`) and header/search work is uncommitted in the main checkout. Mitigation: Tasks 3 and 5 re-read `BaseLayout.astro`, `timepieces.astro` and `search-index.json.ts` at implementation time; this branch is never rebased.
- **Primary-source access.** Rolex, TAG Heuer, Jaeger-LeCoultre and Vacheron Constantin pages returned 403 to direct fetches during research; several specs rest on official search-indexed content. T4 must re-verify those fields against live pages (or a second official surface) before shipping, exactly as the drafts flag.
- **Image clearance failures.** Four models currently have no cleared image and Commons rate-limits under load. Mitigation: Task 2 slow-pass and honest placeholder/drop call; never fill with press photography of unknown licence.
- **Family-vs-reference confusion.** Half the shortlist is families, not single references. Mitigation: representative-reference labelling (Review Focus 1) in schema comments, template code and site tests.
- **Contested firsts.** Several entries sit on brand-claimed firsts. Mitigation: attribution rule in copy spec section 13 plus the built-HTML grep in Task 6.
- **Scope creep.** Search, header and watch-types workstreams are concurrently editing shared files. Mitigation: this plan touches shared files only in Tasks 3 and 5, late in the DAG, with coordination notes.

## Open questions for the user (decisions needed before implementation copy is finalised)

- **Q1 Citizen framing.** Ship Eco-Drive as a line entry dated to the 1976 Crystron Solar Cell (current plan), or as a single-model entry for Eco-Drive One (2016) with the 1976 watch as lineage? The line entry fits the schema's representative-reference convention; the single model fits "one page per model" literally.
- **Q2 Type XX year.** `yearIntroduced: 1953` (first Type 20 designation in Breguet registers, prototypes 1952) with the deliveries nuance in `dateLabel`, or 1954 (first orders/deliveries)? Plan currently uses 1953 with the nuance stated.
- **Q3 Daytona jewels.** Rolex presentation sheet says 47 rubies for calibre 4131; multiple secondary sources say 44. Ship 47 attributed to Rolex, or omit jewels until Rolex's live technical page confirms?
- **Q4 Astron diameter.** Two official Seiko pages disagree (36 mm vs 35 mm). Ship 36 mm with the discrepancy noted in research only, omit `diameterMm` and keep only the label, or omit diameter until a museum spec resolves it?
- **Q5 Imageless models.** If Task 2 cannot clear images for Polaris, Overseas, Type XX and Seiko Diver 1965: ship placeholder pages, drop those four from v1 (16 models), or commission photography? Plan builder preference: placeholder, then drop, never unlicensed press images.
- **Q6 Search group name.** `"Watch models"` (plan assumption, matching the parallel watch-types naming) or another label for the concurrent search UI?
- **Q7 Placement.** Top-level `/watches/` beside `/brands/` (plan recommendation) or `/learn/watch-models/` inside Learn? This changes nav, sitemap comments and cross-link entry points, but not the schema.
- **Q8 Expansion beyond twelve brands.** Approve a later v2 adding Blancpain (Fifty Fathoms) and Bulova (Accutron) brands plus their models, or keep the encyclopedia permanently within the current twelve?

## Builder-call assumptions (settled here, correctable in review)

- Route set `/watches/`, `/watches/[brand]/`, `/watches/[brand]/[model]/`; brand pages do not restate brand facts.
- Schema, enums, word limits and validator gates exactly as specified above, including the reconciliation notes (model-only slug, `sourced` for Longines ETA-exclusive calibres, no TBD sentinels, label-led diameter for shaped cases).
- Derivatives at most 900px long edge; figcaption pattern chosen once at integration (types "Source page" vs post-`a30768f` qualified footer) and applied uniformly.
- `marine` category reserved for future entries (e.g. a Marine-class model); unused in v1 is fine.
- `spring-drive` and `tuning-fork` movement types reserved, unused in v1.
- Markdown body in shipped entries stays short; research-process notes remain in `docs/research/watch-models/` permanently as the audit trail (the drafts even after migration are the record of searches attempted).
- Legacy `relatedTimepieceSlug` naming follows existing collection conventions (`related`/`relatedPart` in timepieces); no rename proposed.
