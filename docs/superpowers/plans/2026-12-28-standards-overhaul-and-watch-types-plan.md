# Plan: Standards page overhaul + new “watch types by function” page

Date: 2026-12-28 · Status: **planning only, nothing built** · Companion exercise:
Notable Timepieces overhaul (parallel plan, same treatment).

Skills used, in order: `brainstorming` (adapted to this subagent brief: the
design decisions are recorded here for the parent/user to approve, no
interactive rounds, nothing implemented), `better-interface` with all seven
domain skills loaded (`better-accessibility`, `better-layout`,
`better-writing`, `better-typography`, `better-colors`, `better-ui`,
`better-motion`), then `heuristic-evaluation` as a secondary Nielsen pass.

**Approaches considered (brainstorming step).**
1. *Static page for watch types, data array beside `STANDARD_ENTRIES`.*
   Cheapest, but repeats the Standards split-source problem (hard-coded
   panels + data file) and gets no validator/search pattern for free.
2. *New Astro content collection mirroring `timepieces`.* Frontmatter carries
   sources/image/licence, body carries the prose; validator, search index and
   image-record conventions already exist to copy. **Recommended.**
3. *Extend the existing `types` collection.* Rejected: that collection is
   organised by **regulator** (sundials … atomic clocks) with a different
   schema (`regulator/howItWorks/limits`) and its own `[slug]` routes; overloading
   it would blur exactly the confusion the new page must avoid.

---

## 1. Standards page audit

**Scope.** `/learn/standards/` only (`src/pages/learn/standards.astro` +
`STANDARD_ENTRIES`/`STANDARD_GROUPS` in `src/data/learn.ts:346-533`), compared
with sibling Learn pages (timeline, timepieces, types index/detail).
DESIGN.md “Night Workbench” language is taken as settled: aubergine panels,
brass sole accent, Silkscreen headings, flat/no shadows, 2px brass
`:focus-visible`, ≥44px targets. Nothing below proposes breaking it.

**Rendered evidence (measured 2026-12-28 on the dev server already running on
:4321, Playwright/Chromium).**

| Width | Page height | Horizontal scroll | Headings | Links in `main` | Links <44px |
|---|---|---|---|---|---|
| 1440 | 6,570px | none (scrollW = clientW) | 16 (1×h1, 6×h2, 9×h3) | 13 | 0 |
| 390 | 9,529px | none | 16 | 13 | 0 |
| 320 | 11,593px | none | 16 | 13 | 0 |

Computed styles at 1440: body `--text` on `--panel`; source link `--brass`;
focus outline `2px solid rgb(217 178 106)`; entry `h3` scroll-margin-top 96px
(6rem; 10.5rem ≤899px, `standards.astro:270-279`). Contrast recomputed from the
declared tokens (matches DESIGN.md table): text/panel 15.15:1, brass/panel
9.19:1, muted/panel 6.88:1, faint/panel 5.73:1, `--border`/panel 1.24:1
(decoration only), brass focus vs panel 9.19:1 (≥3:1 non-text). **All text
pairs pass WCAG AA; no contrast finding.**

**Coverage (better-interface).** Accessibility: reviewed (headings, landmarks,
targets, focus, scroll-margin inspected rendered; screen-reader announcement
of the static content is *Not verified* beyond semantics — there is no dynamic
content to announce). Layout: reviewed rendered at 1440/390/320. Writing:
reviewed against the copy-spec inventory. Typography: reviewed (computed
sizes/line-heights). Colors: reviewed, pairs **measured** above. UI: reviewed
from source + rendered states defined. Motion: reviewed — the page defines no
animation/transitions (only the global nav rules), so reduced-motion is
satisfied vacuously; *Not verified* on a real device.

### Ranked findings

Severity per `better-interface` (HIGH blocks/misleads/hides; MEDIUM harms
comprehension/efficiency; LOW polish). No escalation-trigger failures were
found: every control has an accessible name, focus is visible, everything is
keyboard-reachable (native links), nothing is clipped at 320px, no
color-alone meaning except finding S3 below (kind is also text-labelled).

| # | Sev | Finding (file:line + evidence) |
|---|---|---|
| S1 | MEDIUM | **No in-page navigation on an 11,593px (320px) / 6,570px (1440px) page.** 16 headings, 11 panels, zero index links (`navInPage:false` rendered; `standards.astro:23-137` has eyebrow → dive panel → groups → closing panel). Siblings set the pattern: timepieces has a date-chip index (`timepieces.astro:56-68`), types hub is a link list. Readers must scroll or use heading navigation; search-index deep links (`#entry-<id>`) land mid-page with no way-context. *Nielsen: recognition over recall (sev 3), flexibility/efficiency (2).* |
| S2 | MEDIUM | **ISO 6425 is explained twice, in two voices, before its entry.** The hard-coded dive panel (`standards.astro:37-73`) states the 100m/secured-timing/125% requirements, then the `iso-6425` entry (`learn.ts:372-388`) restates them. The group then orders `iso-22810` **before** `iso-6425` (`learn.ts:516`), so the normative entry reads second. Moving the *functional* explanation to the new watch-types page (see §2) removes the duplication at its root. *Nielsen: aesthetic/minimalist (2), consistency (2).* |
| S3 | MEDIUM | **The kind label (Standard / Certification / Law) never renders brass.** `.entry-kind` sets `color: var(--brass)` (`standards.astro:211-216`) but `.panel p { color: var(--text) }` (`:188-191`, specificity 0-1-1) beats `.entry-kind` (0-1-0); rendered computed colour is `rgb(240 230 245)` = `--text`, not brass. Contrast still passes (15.15:1) and kind is text-labelled, so this is not HIGH — but the one visual coding that distinguishes the page’s core taxonomy (standard vs certification vs law) silently does not exist. Cheapest fix: delete (scope the paragraph rule, e.g. `.panel p:not(.entry-kind)`) rather than add `!important`. |
| S4 | MEDIUM | **Entries do not cross-link to anything.** ISO 6425’s entry cites ISO 764/1413 (`learn.ts:383`) but links nowhere; COSC/METAS/Geneva Seal/Swiss Made entries link to no Brand page (Omega METAS source is Omega’s own page, `learn.ts:506`), no timeline anchor (Geneva Seal hallmark 1886 is in `appliesTo` prose only), and no watch-types dive entry. Timeline/timepieces entries all carry `related/partSlugs` links; Standards is the only Learn reference page that is a dead end except for 9 external sources + end CTAs. *Nielsen: help/documentation (inverse), match-real-world (2).* |
| S5 | MEDIUM | **Standards copy has no pinned source in the copy spec.** `2026-12-25-timepiece-copy.md` contains only the hub row (§2.1, lines 182-186) and the nav mention (line 97) for Standards; the whole page text lives split between `standards.astro` (lead, dive panel, closing panel, CTAs) and `learn.ts` (entries). DESIGN.md:336 forbids rewriting pinned copy in a styling change — but here the copy is pinned nowhere, so an overhaul can drift unreviewed. The copy-spec section must be written **first** (§5.1). |
| S6 | LOW | **Heading sizes invert importance.** Group `h2` is 1.4rem Silkscreen (`:201-206`) while the dive-panel `h2` is 1.3rem via `.panel h2` (`:182-187`) and entry `h3` 1.15rem (`:217-222`). The first content heading a reader meets is the smallest h2. Keep the scale, but after the dive panel moves (S2) the lead h2s are the group headings; give the first group no special treatment (delete, don’t add). |
| S7 | LOW | **Source treatment is uniform but heavy:** every entry ends `Source: <44px-min-height inline-flex link>` (`:229-239`), which inflates the last line of every panel vs body text (0.95rem muted). Link text is destination-specific (good for SR link lists — `better-writing` pass), but all 9 read alike in a links list and none carries an external cue; `rel="noopener"` only. Add a visually-hidden “(external)” suffix or keep as-is and accept — builder’s call, flagged not prescribed. |
| S8 | LOW | **No visual aid at all**, unlike every sibling (timepieces photos, types icons/photos, timeline diagrams). For a reference page of abstract requirements this is defensible; a single small diagram (e.g. “what was judged: movement vs watch vs origin”) would help S4’s taxonomy. Optional/later. |
| S9 | LOW | **End CTAs are the only wayfinding out** (`:134-137`: timeline + Learn hub) and neither points at the page’s natural neighbours (timepieces for e.g. Speedmaster/METAS-adjacent claims, brands for Swiss Made makers). Covered by the S4 fix. |

**Nielsen secondary pass (heuristic-evaluation, severity 0–4).** Visibility of
system status: 0 (static page, nothing to report). Match real world: 1 (copy
is plain and British, “divers’ watch” used correctly). User control/freedom:
1 (no traps; skip link + landmarks). Consistency/standards: 2 (S2 duplication,
S3 intent/render mismatch). Error prevention: 0. Recognition>recall: **3**
(S1, S4). Flexibility/efficiency: 2 (S1; deep links from search work).
Aesthetic/minimalist: 2 (S2). Error recovery: n/a. Help/documentation: 2 (S4;
the closing “four questions” panel at `:105-132` is genuinely good help).

**What is already right (do not “fix”):** heading outline h1→h2→h3 with
`aria-labelledby` on every section/article; 44px source links and CTAs;
scroll-margin under the sticky header at both header heights; tabular-nums on
requirements; every factual claim sourced to issuer/official text; sentence-case
Silkscreen eyebrows with no uppercase transform.

---

## 2. Content split map

Current page inventory: lead ×2 (`standards.astro:25-35`), dive panel
(`:37-73`), 9 entries in 4 groups (`learn.ts:370-533`), “Reading a claim”
panel (`standards.astro:105-132`), CTA row (`:134-137`).

| Block | Verdict | Reasoning / destination |
|---|---|---|
| Lead ¶1 (standard vs certification vs law) | **Stays** | It *is* the page’s thesis; the new page cross-links here. |
| Lead ¶2 (what each entry says / maker-test caveat) | **Stays**, trimmed to one sentence | Still true after overhaul; the dive-specific caveat moves with the dive explanation. |
| “What makes a watch a dive watch” panel (`:37-73`) incl. its 3 bullets + ISO source | **Moves** to watch-types `#dive-watches` (functional half), **short pointer stays** | *Why it was designed, what it must do* is watch-type content. The normative residue (“a 200m figure alone is not enough; look for the DIVER’S marking; ask who tested”) stays as a 2–3 line summary ending in a link to the dive entry, because it is a claim-reading aid, not a type definition. Removes S2 duplication. |
| `iso-6425` entry | **Stays** (normative), gains cross-link | The requirement list is the standard itself; watch-types dive entry states the *functional* characteristics and links here for the test programme. “Splits” at sentence level: elapsed-time-readable-in-darkness behaviour is described functionally on the new page, tested-for on this one. |
| `iso-22810` entry | **Stays**, gains cross-link from dive entry | “Why a metres figure is not a depth” is the bridge sentence between the two pages (both directions). |
| `iso-3159`, `cosc`, `metas` (Keeping time) | **Stay** | Chronometry is not a v1 watch type; no migration. Cross-link `metas` → Omega brand page, `cosc` → none needed. |
| `iso-764`, `iso-1413` (Knocks and magnets) | **Stay**, gain inbound link from dive entry | They are load-bearing only via ISO 6425’s reference to them (`learn.ts:383,454`). |
| `swiss-made`, `geneva-seal` (Where it was made…) | **Stay**, gain inbound links from watch-types examples where a maker claim is involved | Origin/finishing law is Standards’ job, not a watch type. |
| “Reading a claim, in four questions” | **Stays** | Page-epistemology, not type content. Optionally gains a 5th question once watch-types exists (“Is it a type, or a style?”) — copy-spec decision, §5.1. |
| CTA row | **Revised** | Becomes: watch-types (dive entry), timeline, Learn. Order per copy spec. |

No entry is deleted. The Standards page after the move is *shorter at the top*
(one normative dive summary instead of a full parallel explanation) and gains
the S1 index and S4 cross-links.

---

## 3. New page design

### 3.1 Route

**Recommended: `/learn/watch-types/`**, H1 “Watch types, by function”,
title “Types of watch by function | Clockwork”.

| Candidate | Assessment |
|---|---|
| `/learn/watch-types/` | Short, parallel to `/learn/timepieces/` naming, distinct token (`watch-types` ≠ `types`). Confusion risk is real but manageable with disambiguating copy on both hubs (see below). |
| `/learn/types-of-watch/` | Unambiguous but long and inconsistent with the terse sibling slugs (`timepieces`, `types`, `standards`). |
| `/learn/functions/` or `/learn/watch-functions/` | Accurate (complications/functions) but “function” collides with simulator vocabulary and undersells Reverso/pilot, which are case/use types, not complications. |
| `/learn/kinds-of-watch/` | Plain-English and blog-like; no precedent in the slug set. |

Disambiguation (required copy touches): types hub lead already says “organised
by regulator” (`types/index.astro:39-44`) — add one sentence: “For watches
organised by what they do — dive, GMT, chronograph — see Types of watch by
function.” Mirror sentence on the new page. Hub row labels must differ:
existing “Types of timekeeping device” vs new “Types of watch by function”.

### 3.2 IA placement

- **Ways to learn hub** (`src/pages/learn/index.astro:34-48`): new row after
  Timeline, before Types of timekeeping device: *Types of watch by function —
  What makes a dive watch a dive watch, what a GMT is for, and why the Reverso
  flips.* (Exact wording from new copy-spec section, §5.1.)
- **Learn dropdown** (`LEARN_MENU_PATHS`, `BaseLayout.astro:45-56`): insert
  after Notable timepieces, before Standards. Note the parallel in-flight
  header-search work is editing this file — coordinate, do not race (see §6).
- **Search index** (`src/pages/search-index.json.ts`, currently untracked/new
  in the working tree from the parallel subagent): add section entries per
  watch type (`/learn/watch-types/#dive-watches` etc., group “Watch types by
  function”) exactly as timepieces entries are emitted (`:80-87`).
- **Sitemap** (`src/pages/sitemap.xml.ts:13-28`): add `/learn/watch-types/`
  after `/learn/timepieces/`. Anchors are not listed (same as timepieces).
- **Inbound links:** Standards (§2), types hub sentence, timepieces entries
  (Reverso ↔ reversible entry; Speedmaster ↔ chronograph entry — link, don’t
  restate), timeline closing note optionally.

### 3.3 Entry structure (mirrors timepieces, not types-detail)

One long page at `read` width (44rem), anchored sections — same pattern as
timepieces (`timepieces.astro:70-121`), which suits “compare types” reading.
Per entry:

1. `h2` name (+ gloss where the name is a model, e.g. “Reversible watches
   (the Reverso)”), index-chip anchored.
2. Figure + caption/credit/licence line (timepieces pattern), or the
   regulator-icon treatment from the types hub if no photo passes (§4 notes).
3. **Defining characteristics** — short checklist (what makes this type this
   type; ISO/standard where one exists, with link to Standards anchor).
4. **Why it was designed** — dated prose, the historical problem.
5. **Common examples** — 2–3, brand + model + year, maker “first” claims
   attributed (“Rolex presents the Submariner as…”), any contested first
   flagged in copy.
6. Sources list (44px links, timepieces pattern) + related links row
   (Brands slug, Standards anchor, timepieces/timeline anchor where the same
   watch already has an entry).

Top of page: lead paragraph distinguishing this page from `/learn/types/`,
then a name-chip index (timepieces `date-chip` pattern, `timepieces.astro:56-68`)
in fixed reading order: dive, GMT, chronograph, pilot/field, reversible.
Ordering rationale: standards-adjacent first (dive), then the two
complication types, then the two use/case types.

**v1 set (5):** dive watches · GMT (dual-time) · chronographs · pilot and
field watches (one entry, two specification traditions — see §4.5) ·
reversible watches (Reverso). Dress watches and worldtimers are explicit
v2 candidates: dress has no defining functional characteristic to teach, and
worldtimer is best taught after GMT lands.

### 3.4 Schema/validator: new collection (recommended)

New collection `watchTypes` in `src/content.config.ts`, files in
`src/content/watch-types/*.md`, mirroring `timepieces` (frontmatter:
`slug, name, standfirst, image{src,alt,credit,licence,licenceUrl,sourceUrl,
caption?}, sources[min 1], related[]` with href restricted to
`/learn/timeline/|/learn/timepieces/|/learn/standards/|/brands/` anchors).
Body = characteristics/why/examples prose. Plus:

- `WATCH_TYPES_ORDER` in `src/data/learn.ts` (the `TYPES_ORDER` pattern).
- Validator gates in `scripts/validate-content.mjs` copied from the timepieces
  gate (unique slug = filename, allowlisted licence, https URLs, no em dash
  in name/standfirst/body, ≥1 source) — see its header comment for the list.
- Image record doc `docs/qa/watch-types-image-record.md`, same discipline as
  `docs/qa/timepieces-image-record.md` (verify file page, visual check,
  later-model captions).
- Page `src/pages/learn/watch-types.astro` modelled on `timepieces.astro`
  including the `IMAGE_DIMENSIONS` guard (`timepieces.astro:14-34`) — or reuse
  the types-detail JPEG SOF parser; builder’s pick, one pattern only.

Why not a static data array: Standards itself is the cautionary example (S5) —
prose in `.astro` + data in `learn.ts` drifts. Why not extend `types`: schema
and route semantics differ (§3, approaches).

---

## 4. Research summary per watch type

Every claim below needs its source in the entry; maker claims are attributed,
never stated as fact (site copy rule). Contested “firsts” are flagged ⚠.

### 4.1 Dive watches

- **Defining characteristics.** ISO 6425:2018 (already on Standards,
  `learn.ts:372-388`): designed for diving ≥100m with breathing apparatus;
  secured elapsed-time indicator (unidirectional bezel, 60-minute scale,
  5-minute marks); time and running indication legible in total darkness;
  pressure-tested at 125% of rating in production; magnetism (ISO 764),
  thermal shock, salt spray, shock (ISO 1413), strap strength type tests;
  marked “DIVER’S WATCH <depth>”. ISO 22810 water-resistance alone does **not**
  make a dive watch. Sources: https://www.iso.org/standard/66517.html ·
  https://www.iso.org/standard/45334.html
- **Why designed.** Post-WWII scuba made timed bottom-time a safety need a
  pocket watch could not meet underwater; naval combat-diver units specified
  a wrist instrument readable in dark water with an elapsed-time bezel.
  ⚠ *“First” is contested:* Blancpain presents the Fifty Fathoms (1953) as
  “the first modern diver's watch” (https://landing.blancpain.com/there-is-eternity-in-every-blancpain/fifty-fathoms,
  fetched verbatim); Rolex presents the Submariner (1953) as the first
  divers' watch waterproof to 100m (https://www.rolex.com/en-us/about-rolex/history/1953-1967
  — ⚠ rolex.com returned HTTP 403 to automated fetch during research; wording
  is from search-index extraction, re-verify in a browser before pinning).
  The qualifiers differ, which is exactly why copy must attribute both and
  crown neither. Earlier military frogman watches exist (e.g. Panerai for
  Italian navy) — another reason to avoid “first dive watch” unqualified.
- **Examples.** Blancpain Fifty Fathoms (1953) · Rolex Submariner ref. 6204/6205
  (1953) · Omega Seamaster 300 (1957), launched with the Speedmaster and
  Railmaster as Omega's Professional line — verified on Omega's official
  chronicle (https://www.omegawatches.com/chronicle/1957-three-legends-are-born:
  “In 1957 OMEGA introduced its Professional line…the Speedmaster, the
  Seamaster 300 and the Railmaster”).
- **Photo candidate.** `File:Rolex Submariner diving watch.jpg` — foeoc
  kannilc, **CC BY 2.0**, 1024×768 (https://commons.wikimedia.org/wiki/File:Rolex_Submariner_diving_watch.jpg).
  Pitfalls: a modern Submariner-Date 116610LN (2010–2020), not a 1953 watch —
  caption as later model showing the type; dial carries Rolex trademark
  (accepted practice on this site, cf. timepieces record); file description
  contains a ref typo (“1116610LN”) — do not copy it.

### 4.2 GMT / dual-time watches

- **Defining characteristics.** Simultaneous display of two time zones:
  local time on the main hands plus a second zone via a 24h hand against a
  24h bezel, a subdial, or an aperture; often a day/night cue. Does not
  require a 24h hand specifically. GMT is the legacy name (Greenwich Mean
  Time; since 1972 civil reference is UTC, watchmakers keep the word “GMT”).
  Source: FHH encyclopedia, https://www.hautehorlogerie.org/en/watches-and-culture/watchmaking-knowledge/encyclopedia/multiple-time-zones-and-gmt
- **Why designed.** Standardised time zones followed railways/telegraph
  (US/Canada railway zones 1883; International Meridian Conference 1884, 24
  zones from Greenwich); long-haul aviation then needed one reference time
  (GMT) for flight plans, and crews crossing zones needed home + local time
  at a glance (FHH, same URL). ⚠ *Date discrepancy:* FHH says Rolex introduced
  the GMT-Master in **1954** in partnership with Pan Am; Rolex’s own history
  presents **1955** as “Pan Am’s watch” (https://www.rolex.com/en-us/watches/gmt-master-ii/time-zone-to-time-zone).
  Copy should say “launched in the mid-1950s (the FHH dates it 1954; Rolex
  presents 1955)” or attribute one date to its maker source.
- **Examples.** Rolex GMT-Master ref. 6542 (1954/55, above) · Heuer Twin-Time
  (1955, 12h second hand — FHH) · Omega Flightmaster (1969, first chronograph
  with GMT hand — FHH, same URL).
- **Photo candidate (primary, verified by a dedicated image search).**
  `File:Rolex GMT Master II (4657617812).jpg` — Håkan Dahlström, **CC BY 2.0**
  (https://creativecommons.org/licenses/by/2.0), **3290×3290**, front-on
  black-dial/black-bezel GMT-Master II on white (visually ref. 116710LN; page
  states no ref) (https://commons.wikimedia.org/wiki/File:Rolex_GMT_Master_II_(4657617812).jpg).
  Beats the earlier 800×600 candidate (`File:Rolex GMT Master II.jpg`, Juho
  Eskelä, CC BY-SA 3.0) on resolution and licence (BY only, no ShareAlike).
  Pitfalls: bracelet cropped top/bottom (dial fills frame — fine for this
  page); modern model, not the 1955 original — caption as a later
  GMT-Master II showing the type; Rolex dial/crown trademarks visible (the
  CC licence covers the photograph, not Rolex's marks — same accepted
  practice as the timepieces record). Rejected during the search:
  a 1200×1200 CC0 file whose own description calls it a high-quality replica
  — never use it; dealer/box/wrist shots lose on framing.
- **Photo candidate (historical alternative).** `File:Rolex GMT-Master ref.
  1675 "Pink Panther".jpg` — EMore98, **CC BY-SA 4.0**, 1468×1449: a genuine
  vintage GMT-Master close-up, but the faded magenta bezel/patina could
  misrepresent a generic GMT; only if the entry wants a period face.

### 4.3 Chronographs

- **Defining characteristics.** A time-of-day watch plus a mechanism whose
  hand can be started, stopped and returned to zero on demand to measure an
  elapsed duration, usually with sub-counters (30min/12h) — FHH glossary:
  https://www.hautehorlogerie.org/en/watches-and-culture/watchmaking-knowledge/encyclopedia/chronograph
  (Strictly a “chronoscope” today; FHH notes this.)
- **Why designed.** Measuring short intervals on demand: astronomy first
  (Moinet’s *compteur de tierces* for astronomical calculation), then
  horse-racing timing and industry/sport. ⚠ *“First” is contested in three
  layers:* Louis Moinet’s 1816 compteur de tierces (maker-supported claim:
  https://louismoinet.com/ateliers/louis-moinet/inventor-of-the-chronograph/),
  Nicolas Rieussec’s patented/markets chronograph from 1821/22 (racing use),
  and the first chronograph *wristwatch* movement, Longines 13.33Z (1913,
  attributed claim). Copy must separate “earliest known instrument”,
  “first marketed”, “first wristwatch” rather than pick one inventor.
  FHH complication history: https://www.hautehorlogerie.org/en/watches-and-culture/watchmaking-knowledge/encyclopedia/chronograph-complications
- **Examples.** Longines calibre 13.33Z wristwatch (1913, attributed) ·
  Breitling Navitimer (1952, created for the Aircraft Owners and Pilots
  Association as a pilot's flight-calculation chronograph; AOPA members only
  until public release in late 1955 — https://breitling.com/us-en/about/icons/navitimer,
  verified; do not imply a 1952 public launch) · Omega Speedmaster CK 2915
  (1957, racing chronograph; bezel tachymeter —
  https://omegawatches.com/speedmaster-iconic-since-1957/watch/1957-broad-arrow)
  — Speedmaster already has a timepieces entry; the watch-types entry teaches
  the *type* and links there. Navitimer cross-links from the pilot entry too.
- **Photo candidate.** Reuse the verified timepieces record:
  `File:Vintage Omega Speedmaster "Pre-moon".jpg` — Shane Lin, **CC BY-SA 2.0**,
  1792×2400 (`docs/qa/timepieces-image-record.md`, omega-speedmaster);
  derivative already exists at `public/assets/timepieces/omega-speedmaster.webp`.
  Pitfall carried over: it is a ref. 145.012-67 Apollo-era watch, not “the
  Moon watch worn by Aldrin” — same caption discipline.

### 4.4 Reversible watches (the Reverso)

- **Defining characteristics.** A case that slides from its carrier and
  flips over completely, dial against the wrist, so the *back* of the case —
  often engraved, or carrying a second dial — faces outward. Generic term is
  “reversible/swivelling case”; **Reverso is Jaeger-LeCoultre’s model name**,
  not a generic type name (trademark pitfall, must be stated).
- **Why designed.** Protection: in 1930 British officers playing polo in
  India challenged César de Trey to protect a watch glass during matches;
  Jacques-David LeCoultre partnered, René-Alfred Chauvot designed the
  sliding/swivelling case, patent filed 4 March 1931; the Reverso name was
  registered November 1931 (sources: https://press.jaeger-lecoultre.com/the-genesis-of-reverso ·
  https://www.jaeger-lecoultre.com/us-en/jaeger-lecoultre-reverso-history —
  already the timepieces entry’s source; this page links rather than restates).
- **Examples.** Jaeger-LeCoultre Reverso (1931) · later two-dial Duoface
  variants (1990s– ) — keep examples factual and sourced at copy-spec stage.
- **Photo candidate.** Reuse verified record: `File:Jaeger-LeCoultre Reverso,
  anni 2000.jpg` — Clyde94, **CC BY-SA 4.0**, 1726×2475; derivative exists
  (`public/assets/timepieces/jaeger-lecoultre-reverso.webp`). Pitfalls from
  the record: later (2000s) model, must be captioned as such; a second
  candidate file (`Jaeger-LeCoultre-Reverso.jpg`, Tiberido, CC BY-SA 4.0) was
  already rejected in that record — do not resurrect it without re-verification.

### 4.5 Pilot and field watches (one entry, two traditions)

- **Defining characteristics.** No ISO definition — this is a use-type, and
  the entry must say so. Shared functional core: legibility at a glance
  (high-contrast dial, large luminous markers/numerals), robustness, secure
  strap, readable while wearing gloves. Two specification traditions diverge:
  *pilot/observer* (navigation, large cases, triangle marker, later GMT/
  chronograph/flyback variants) and *field/general-issue* (smaller, hacking
  seconds for synchronisation, “Watch, Wristlet, Waterproof” W.W.W. spec).
  Sources: National WWII Museum on the A-11’s hacking ability
  (https://nationalww2museum.org/war/articles/war-time-how-americas-wristwatch-industry-became-war-casualty) ·
  IWC pilot history (https://www.iwc.com/us-en/journal/85-year-legacy-pilot-watches) ·
  Hamilton military heritage, 1917 “Gent’s Wrist Watch” (https://hamiltonwatch.com/en-us/company/military-heritage).
- **Why designed.** WWI: pocket watches were impractical in trenches and
  cockpits (gloves, controls, artillery timing), driving the wristlet watch;
  WWII standardised it (US Type A-11 navigation specification; German
  *Beobachtungsuhr*/B-Uhr observer watches issued to aircrew).
- **Examples.** IWC Special Watch for Pilots / Mark IX (1936, launch year per
  IWC — attribute) · Waltham Type A-11 (1942, hacking navigation watch) ·
  Hamilton military wrist watch (from 1917; Khaki Field line continues it).
- **Photo candidate (primary, verified).** `File:Waltham Type A-11 Hack
  Navigational, 1942.jpg` — Waltham International SA, **CC BY-SA 3.0**,
  2857×4294 high-res (https://commons.wikimedia.org/wiki/File:Waltham_Type_A-11_Hack_Navigational,_1942.jpg).
  Its “Hack Navigational” identity legitimately bridges pilot/navigator and
  military-issue field use. Pitfalls: the “1942” dating rests on the
  uploader/title only (no serial/provenance on the page) — caption as
  “described by the uploader as a 1942 example”, never unqualified; it is a
  US navigational watch, not a German B-Muster, so do not illustrate the
  German pilot tradition with it. Suggested caption: “Waltham Type A-11 Hack
  Navigational wristwatch, described by the uploader as a 1942 example — a
  U.S. military navigational (hack) watch… Photo: Waltham International SA,
  CC BY-SA 3.0.”
- **Photo candidates (secondary, verified).** `File:Hamilton Khaki Field.jpg`
  — EMore98, **CC BY-SA 4.0**, 1108×2016 (2024 photo) — a modern Khaki Field
  with no reference/year stated on the Commons page: usable only captioned as
  a later commercial model, not WWII issue. `File:Laco Paderborn B-Muster…`
  — Achim.gucker, **CC BY-SA 4.0**, 727×599 — explicitly a modern
  interpretation of a WWII B-Muster (Commons categories confirm), low-res:
  secondary B-Muster illustration only, with modern-interpretation caption.

**Photo sourcing verdict: not blocked.** Reverso + chronograph reuse verified
derivatives; dive + field have usable licensed files; GMT now has a verified
high-res CC BY candidate (§4.2) — the earlier low-res worry is closed, subject
to the normal image-record re-verification at implementation. All photos carry
brand dials/trademarks — consistent with existing site practice (timepieces
record), with later-model honesty in captions.

---

## 5. Proposed overhaul (both pages)

### 5.1 Copy-spec changes FIRST (blocking, in
`docs/superpowers/specs/2026-12-25-timepiece-copy.md`)

1. **New Standards section** (there is none today — finding S5): transcribe
   the current lead, all 9 entries, dive-panel residue and closing panel
   *verbatim as shipped*, so the move in §2 is a migration between pinned
   texts, not a rewrite.
2. **New §13 “Types of watch by function”**: route, title, meta description,
   eyebrow/H1, lead (incl. the distinguishing sentence vs `/learn/types/`),
   index-chip order, per-entry standfirst/facts/sources wording, related-link
   labels, closing note. Include the contested-firsts wording rules from §4
   (attribute maker claims; the three-layer chronograph distinction; the
   GMT 1954/55 discrepancy; “Reverso is a model name”).
3. **Amend §1 header-nav list** (line 97) and **§2.1 hub rows** (add the
   watch-types row; note standards row unchanged).
4. **Amend SEO/credit patterns** (§8, §10.5) only if the new section needs a
   variant — prefer reuse.

### 5.2 Standards page, before → after

- **Add contents index** under the lead: group chips (In the water · Keeping
  time · Knocks and magnets · Where it was made…) linking to group `h2`
  anchors, timepieces `date-chip` styling (`timepieces.astro:169-191`).
  Fixes S1. Keyboard: native links in DOM order; SR: `nav aria-label="On this page"`.
- **Replace the dive panel** with a 2–3 line normative summary + link to
  `/learn/watch-types/#dive-watches` (“What makes a watch a dive watch, and
  why it was designed”). Fixes S2 at the top of the page.
- **Fix `.entry-kind` colour** by scoping `.panel p` (delete-first fix, S3).
- **Add a “related” line per entry** where one exists (timepieces pattern):
  iso-6425→watch-types dive + iso-764/1413 anchors; iso-764/1413→iso-6425;
  cosc→iso-3159; metas→`/brands/omega/`; swiss-made→`/brands/`; geneva-seal
  stays unlinked if no honest target. All ≥44px, `Source:`-style labelling
  where external. Fixes S4/S9.
- **CTA row:** watch-types, timeline, Learn (copy-spec order).
- Unchanged: tokens, 44rem read measure, panel flatness, focus rings,
  scroll-margins, group/entry structure, source lines (S7 external cue is a
  builder’s optional call).

### 5.3 Watch-types page, layout & responsive behaviour

- `read` layout, eyebrow “Learn” → h1 → lead → chip index → anchored panels,
  exactly the timepieces skeleton; one accent, no new components beyond the
  chip index and the per-entry blocks in §3.3.
- Characteristics as a checklist with brass markers (house style: diamond
  markers in the Learn menu); “why” as prose with a **Facts:** line where
  dates/patents matter (timepieces convention, e.g. Reverso facts line).
- Images: full column width, lazy, explicit width/height, caption with
  credit + linked licence (existing patterns). No hover-only content,
  no animation beyond existing nav rules — reduced-motion satisfied by
  construction; do not add reveals/staggers.
- ≤899px: panels pad to 1rem, chips wrap, anchors use the 10.5rem
  scroll-margin (types/timeline pattern). 320px: checklist and facts lines
  wrap (no fixed widths), image captions wrap — verify no h-scroll.
- Keyboard/SR flow: skip link → h1 → chip index (links) → h2 sections in
  reading order → figures with meaningful `alt` (object first, per existing
  pattern) → sources list → related links. Every anchor target is a heading
  with scroll-margin; no JS needed.

---

## 6. Sequenced implementation steps

1. **Copy spec first** (§5.1 items 1–4) — review and pin wording, incl. every
   §4 claim’s source URL and contested-first phrasing. No code before this.
2. **Standards migration in the data file**: trim dive explanation from
   `standards.astro`, keep normative summary; add related-link fields only if
   schema work (step 4) needs them. Coordinate with the parallel timeline/
   search subagent: `BaseLayout.astro`, `learn/index.astro`, `types/index.astro`
   and `search-index.json.ts` are already modified/untracked in this working
   tree — rebase the hub/dropdown/search edits onto their final state, do not
   overwrite. (Rolex pages 403 to automated fetch — pin Rolex wording from a
   browser view during copy-spec writing, §4.1/§4.2.)
3. **Image record** (`docs/qa/watch-types-image-record.md`): verify each §4
   Commons file page, prefer existing derivatives for Reverso/Speedmaster,
   make derivatives ≤1200px long edge into `public/assets/watch-types/`.
   (GMT high-res candidate already identified, §4.2 — still re-verify on its
   file page; never use the replica-described CC0 GMT file.)
4. **Collection + validator**: `watchTypes` in `content.config.ts`,
   `src/content/watch-types/*.md`, `WATCH_TYPES_ORDER`, validator gates.
5. **Pages**: `src/pages/learn/watch-types.astro`; Standards overhaul (§5.2);
   hub row, dropdown entry, types-hub disambiguation sentence, sitemap path,
   search-index entries.
6. **Cross-links**: timepieces Reverso/Speedmaster entries → watch-types
   anchors (only if schema `related` regex is widened — otherwise inbound
   links from watch-types only, in v1).

**Test/a11y/visual plan.** `npm run validate:content`; `npm run build` +
`npm test` (site.test assertions for hub/dropdown hrefs, extend for the new
route); Playwright: axe spec add standards + watch-types (pattern:
`tests/a11y/axe.spec.ts:84-125`); e2e learn-paths add hub-card and
dropdown reaches for watch-types + Standards chip-index anchor navigation;
deep-links-style anchor test for `#dive-watches` etc.; visual baselines new:
`learn-standards.png`, `learn-standards-mobile.png`,
`learn-watch-types.png`, `learn-watch-types-mobile.png` (1440×900 / 390×844
per `tests/visual/simulator.spec.ts` conventions); responsive spot-check at
320px (no h-scroll, chips wrap, 44px targets). Re-run the §1 contrast/token
check after any colour touch (expect: none).

**Risks.** (i) Concurrent edits to header/hub/search in this checkout —
sequence after them or merge carefully. (ii) Photo pitfalls are caption-level
only (§4) — later-model/modern-interpretation honesty, and one replica
Commons file to avoid (§4.2).
(iii) Contested-first copy arriving un-attributed from brand pages — copy-spec
review is the gate. (iv) Trademark/model-name accuracy: “Reverso”, “GMT-Master”,
“Speedmaster” are model names; generic type names must lead. (v) ISO catalogue
pages rate-limit/403 automated fetch (observed) — copy from the already-verified
Standards data, don’t re-scrape.

**Non-goals.** No new design tokens, fonts, shadows, or motion. No
dress-watch/worldtimer entries in v1. No per-type sub-pages (anchors only).
No rewriting timepieces entries. No Standards entry deletions or requirement
rewording beyond the pinned migration.

### Open questions for the user (not builder calls)

1. Is the v1 set of five right — in particular, pilot+field as **one** entry
   (§4.5) vs two?
2. Route name: `/learn/watch-types/` with H1 “Watch types, by function” —
   acceptable, or prefer `/learn/types-of-watch/` for zero ambiguity?
3. Should the dive entry live first (standards-adjacent) as ordered in §3.3,
   or chronologically (chronograph first, 1816/1821)?

### Builder-call assumptions (stated, correctable)

- Anchor-first single page (not sub-pages) for v1; collection (not static
  data) per §3.4; chip-index pattern reused from timepieces; pilot entry
  illustrated by the A-11 photo; GMT entry by the Dahlström CC BY file (§4.2);
  external-link cue on Standards sources optional (S7).

---

*Plan only. The sole working-tree change from this exercise is this file;
pre-existing modifications by parallel work were left untouched.*
