# Notable timepieces page — visual and UX overhaul plan

Date: 2026-12-28
Status: plan only, awaiting approval. No app code is changed by this document.
Scope: `/learn/timepieces/` — `src/pages/learn/timepieces.astro`, the eight
files in `src/content/timepieces/`, images in `public/assets/timepieces/`,
and the shared chrome in `src/layouts/BaseLayout.astro` only where the page
inherits from it.

This plan was produced by read-only inspection: source reads, a rendered
audit on the dev server already running from this checkout (port 4321) at
1440px, 1024px, 390px and 320px, and computed contrast values from the
declared tokens. Screenshots and raw measurements were captured during the
audit and are described numerically below; re-capture them when the overhaul
is implemented (see the verification section).

## Skills used for this audit

- `brainstorming` — process skill. Applied as: look before asking, settle
  what the project already answers, lay out approaches before prescribing
  one, and separate human decisions from builder calls. The spawning
  session specified this deliverable (a plan, not a build), so the usual
  approval round becomes the "Open questions" section at the end.
- `better-interface` — audit orchestrator. All seven domain skills were
  loaded and applied in its prescribed order: `better-accessibility`,
  `better-layout`, `better-writing`, `better-typography`, `better-colors`,
  `better-ui`, `better-motion`. Severity below uses the better-interface
  scale (HIGH / MEDIUM / LOW), and evidence means `file:line` plus a
  rendered measurement wherever runtime behaviour decides the result.
- `heuristic-evaluation` — Nielsen pass as a secondary lens. Nielsen
  severity (0–4) is noted where it adds information the better-interface
  ranking does not carry.

No domain was unavailable; every domain below is marked reviewed.

## Coverage

| Domain | Evidence inspected | Result |
| --- | --- | --- |
| Accessibility | `timepieces.astro:51-124,126-284`; `BaseLayout.astro:93-612`; rendered tab/link inventory and anchor landing at 1440/390/320px | 3 findings (1 HIGH inherited, 2 MEDIUM) |
| Layout | Rendered panel, image, chip and caption boxes at 1440/1024/390/320px; `timepieces.astro:161-283`; comparison render of `/learn/timeline/` | 4 findings (1 HIGH, rest MEDIUM/LOW) |
| Writing | Copy doc §11 (`docs/superpowers/specs/2026-12-25-timepiece-copy.md:1224-1504`); all link text on the rendered page | 2 findings (MEDIUM, LOW) |
| Typography | Computed font size, line-height and measure at 1440/390px; DESIGN.md type tokens | 3 findings (all LOW) |
| Colors | Contrast computed from the declared token hex values for every pair this page renders | Clear — see "what the page does well" |
| UI | Image treatment, chip and link boxes, hover/focus states in source and render | 2 findings (MEDIUM, LOW) |
| Motion | Full-page transition/animation inventory in source; no animation exists in `timepieces.astro` itself | 1 finding (HIGH, inherited from shared header) |

## Current state, in brief

One stacked list of eight identical panels in the 44rem `read` measure.
Each panel is: Silkscreen h2 (`Name (date)`), full-width photograph with a
caption that ends in a licence link, a standfirst paragraph, two or three
story paragraphs ending in a `**Facts:**` line, one or two `Source:` links,
and up to two closing related links. A row of year-only date chips above
the panels jumps to each entry. Total rendered height at 1440px wide is
12,891px; at 390px it is 12,592px. There are 35 links inside `<main>`.

## What the page does well — preserve list

Do not break any of this in the overhaul:

1. **Contrast passes everywhere, measured not estimated.** Computed from
   the token hex values in `BaseLayout.astro:100-110` / DESIGN.md:132-135:
   `--text` on `--panel` 15.15:1, `--muted` (caption and panel body text)
   on `--panel` 6.88:1, `--faint` on `--panel` 5.73:1, `--brass` (headings,
   links, eyebrow) on `--panel` 9.19:1 and on `--bg` 9.70:1, `--muted` on
   `--panel-deep` (closing note) 7.45:1. Every text pair this page renders
   clears 4.5:1. Colour domain: **Clear**.
2. **Anchor landing works.** The h2 carries `scroll-margin-top: 6rem`
   (10.5rem at ≤899px) at `timepieces.astro:199-204,280-282`. Rendered
   check: after navigating to `#omega-speedmaster`, the heading sits 32px
   below the sticky header's bottom edge at 1440px and 51px below it at
   390px and 320px. No heading is covered. Keep these values, and note the
   mobile header is 116px tall in the current render — 10.5rem (168px)
   covers it with room to spare.
3. **No horizontal scroll at 320px.** `scrollWidth` equalled `innerWidth`
   at 390px and 320px. The page reflows; it does not clip.
4. **Real semantics.** One h1, eight h2s, `<figure>`/`<figcaption>` pairs,
   a labelled `<nav aria-label="Timepiece dates">` for the index, `tabular-nums`
   on the chips (`timepieces.astro:56,161-180`). Images carry descriptive
   alt text, width/height attributes and lazy loading (`timepieces.astro:81-88`).
5. **Visible focus.** The global 2px brass `:focus-visible` outline
   (`BaseLayout.astro:165-168`) covers every link on this page, including
   the caption licence link, which has no page-local rule. Focus ring
   colour against `--panel` measures 9.19:1, far above the 3:1 floor.
6. **Every claim is sourced, visibly.** Each entry ends with `Source:`
   links whose labels name the publisher and the page, and the copy keeps
   makers' claims attributed (Cartier, Rolex, Omega). This is the page's
   reason to exist; the overhaul must not demote it.
7. **The Night Workbench language is intact:** aubergine panels, brass as the only accent, Silkscreen
   headings, flat 1px borders, no shadows. Nothing below proposes breaking it.

## Ranked findings

Severity per better-interface. "Rendered" means measured in a browser at
the stated width; "source" means the result follows from declared values.

| # | Severity | Domain | Location | Before | After | Why |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | HIGH (trigger) | Motion / Accessibility | `BaseLayout.astro:288-300` (inherited); no `prefers-reduced-motion` block exists in `BaseLayout.astro` | The nav underline scales `scaleX(0→1)` over 160ms and link colours transition over 120ms on every page, including this one, with no reduced-motion gate. `timepieces.astro` itself declares no transition or animation (source-verified). | Gate both transitions behind `@media (prefers-reduced-motion: no-preference)` in `BaseLayout.astro`, as better-motion prescribes; under reduced motion the underline simply appears. | Escalation trigger: motion that ignores `prefers-reduced-motion`. Shared-layout fix, coordinate with whoever owns the header work (see Coordination). Nielsen: user control (sev 2). |
| 2 | HIGH | Layout | `timepieces.astro:80-94,208-215`; rendered at 1440px | Seven of eight photographs are portrait and render at the full 624px panel width, so they stand 644–1,109px tall. Panels run 1,377–1,760px tall; the story text sits below roughly a viewport-and-a-half of photograph. The page is 12,891px long at desktop width. | Cap portrait figures at `width: min(100%, 24rem)`, centred, inside the panel; leave the one landscape image (Harrison H4) full width. `height: auto` stays; no cropping, no `object-fit`. | Hides the actual content — the story — behind the illustration. Scanning eight entries means scrolling past eight near-full-screen photographs before reading a sentence about most of them. Nielsen: aesthetic/minimalist and recognition over recall (sev 3). |
| 3 | MEDIUM | Accessibility / Writing | `timepieces.astro:56-68,169-180`; rendered link inventory | Date chips are years only. Two chips read identically — `1931`, `1931` — and go to different entries (Reverso, then Longines). A links-list user hears "1931, link" twice with nothing to tell them apart. Counting the whole page: `1931` ×2 in the index, `CC BY-SA 4.0` ×4 as licence links. | Index entries become name-plus-date links (e.g. "Jaeger-LeCoultre Reverso, 1931"); licence links become qualified per entry (see finding 4). | WCAG 2.4.4 (link purpose): the destination is not identifiable from the link text alone, and for the two 1931 chips not even in context. Nielsen: recognition over recall (sev 3). |
| 4 | MEDIUM | Writing / Accessibility | `timepieces.astro:89-93`; `src/content.config.ts:79` (`image.sourceUrl` is in the schema) | The caption ends "…the 1904 watch itself. Daderot, CC0" — the credit is plain text and the link is the bare licence name. `image.sourceUrl` (the Commons file page, present in every content file) is never rendered anywhere. Four entries link the identical text `CC BY-SA 4.0` to four different licence URLs. | Caption keeps the descriptive sentence. The credit and licence move to the entry footer (existing sources block) as: "Photograph: \<credit, linked to `sourceUrl`\>, \<licence\> licence" with the licence link text qualified by entry, e.g. "CC BY-SA 4.0 licence for the Rolex Oyster photograph". | Links must describe their destination out of context; identical link names with different targets fail that. The data to fix it already exists in the schema — the template just does not use it. Nielsen: consistency (sev 2). |
| 5 | MEDIUM | Accessibility | `timepieces.astro:78-118` (DOM order); rendered link inventory (35 links in `<main>`) | Within each entry the first tab stop is the licence link in the caption, encountered before the standfirst or any story text. Keyboard and screen-reader users meet eight licence links interleaved through the reading path, before the content each caption describes. | DOM order becomes: heading → figure (caption sentence and credit as text) → standfirst → story → footer (sources, photograph credit/licence, related). Tab order then matches reading order, and footer links announce after the claims they support. | Structure is navigation (better-accessibility). The licence link is the least useful stop in the entry and currently the first. Nielsen: flexibility and efficiency (sev 2). |
| 6 | MEDIUM | Layout | `timepieces.astro:51-68` vs the live `/learn/timeline/` render and `docs/superpowers/specs/2026-12-28-timeline-spine-design.md:17-46` | The two history pages now disagree in kind. Timeline (17 entries) dropped its chip row for a brass spine with gutter date labels and a layout note ("Entries are in date order. The spacing is even, not to scale."). Timepieces still uses a chip row and eight disconnected panels, with no spine, no gutter dates and no layout note. | Give timepieces the same spine treatment: one container, brass rule and dots at each panel, gutter date labels on desktop hidden below 900px, and the same layout note. Keep or drop the index row per the open question below. | Consistency and standards (Nielsen sev 3). Two pages covering the same centuries should read as one journey; a reader crossing between them should not have to relearn the layout. The timeline spec chose the spine precisely to avoid a second label set to maintain — the same argument applies here. |
| 7 | MEDIUM | UI | `timepieces.astro:208-215`; rendered at 320px: portrait images render 326px wide from 830–1,200px sources; total image payload 656KB across 8 files | One fixed derivative per image, no `srcset`/`sizes`. A 320px phone downloads the same 1,200px-tall files as a desktop monitor. Related: the first image is `loading="lazy"` and the visual test has to wait for it explicitly (`tests/visual/simulator.spec.ts:169-177` comment), a sign the first photograph sits at the fold boundary. | Generate responsive derivatives and add `srcset`/`sizes`, or — cheaper first step — the width cap in finding 2 plus `sizes="(max-width: 899px) 100vw, 24rem"` once variants exist. Keep explicit width/height attributes. | Payload where it buys no pixels. Lower severity than the layout problem it accompanies; sequenced later (step 6). Nielsen: efficiency (sev 1–2). |
| 8 | LOW | Layout / UI | `timepieces.astro:169-180`; rendered: chips measure 59px tall at all widths | `.date-chip` sets `min-height: 44px` but no `box-sizing`, and this stylesheet has no global border-box reset, so the rendered height is 44 (content) + 12.8 (padding) + 2 (borders) = 58.8px. The design token says chips are 44px. The row wraps to two lines at desktop and three at 390px, pushing the first entry below the fold. | `box-sizing: border-box` on `.date-chip` (height becomes exactly 44px), or drop `min-height` and let padding define height, then re-measure. | A declared 44px target rendering at 59px is a token-value bug, not a taste call. Minor on its own; it compounds finding 2 by pushing content down. |
| 9 | LOW | Layout | `timepieces.astro:216-225`; rendered: figcaption blocks measure 44–136px against a 23px line-height | The licence link inside the caption is `display: inline-flex; min-height: 44px`, which inflates its line box. Captions gain 21px+ of dead space and the standfirst's distance from the caption varies by caption length. | Resolved by finding 4: the licence link leaves the caption for the footer, where a 44px target sits in its own line. The caption returns to plain flowing text. | Rhythm break inside a single paragraph. Visible in the rendered caption audit capture. |
| 10 | LOW | Typography | `timepieces.astro:226-239`; rendered: standfirst 17.2px vs body 16px, both `--text`, both line-height 1.6 | The standfirst is meant to lead the entry but is nearly indistinguishable from the first story paragraph. The `**Facts:**` line renders as an ordinary final paragraph, and the sources and related links stack directly under it with 0.5–0.75rem gaps. Heading-to-body step is also small: h2 renders at 20.8px against a 36px h1. | Standfirst gets a brass start-border and `--text` at its current size (a lede needs a marker, not more size). Facts paragraph is styled as a footer meta line (top border, `--muted` at 0.95rem) via `.entry-content :global(:has(> strong:first-child))` scoped to the last paragraph pattern, guarded by a test (see steps). Sources block gains a top border so the footer reads as one group. | Three text roles (lede, body, meta) currently share one presentation, so the eye must re-read to find each. Nielsen: aesthetic/minimalist (sev 1–2). |
| 11 | LOW | Typography | Rendered at 1440px: story paragraphs measure 622px wide at 16px/1.6 | Roughly 75–80 characters per line (estimated from box width and font size; not character-counted in the browser), just past the 60–75 cap for long-form text. At 390px the measure is ~41 characters, which is fine. | No width change proposed — the 44rem read measure is a site token. If the estimate is confirmed by character count during implementation, cap entry body text at `max-width: 42rem` as a one-line correction. Record the decision either way. | Borderline measure violation, desktop only. Listed so it is decided consciously, not drifted into. |
| 12 | LOW | Layout | `timepieces.astro:99-123` (entry end) | Nothing at the foot of a ~1,500px panel signals what comes next. The one in-page back-reference (Longines → Harrison H4, from the copy doc §11.6) is a content link, not navigation. | The spine (finding 6) supplies the continuity cue — the rule and next dot are visible at every panel foot. No "next entry" link is proposed. | Minor orientation cost while scrolling; the spine fix covers it. |

Findings consciously **not** raised: the 1px `--border` outline on
photographs (`timepieces.astro:212`) uses the tinted border token rather
than better-ui's neutral outline recipe, but it is the site-wide image
convention and DESIGN.md's Border Is Silent rule covers it — a deliberate
project choice, not a defect. The identical 0.375rem radius on panel and
nested image is likewise the documented one-radius vocabulary. Colour
contrast is Clear (preserve list, item 1). `main:focus { outline: none }`
in `BaseLayout.astro:192-194` is a documented, deliberate choice with the
focus still landing correctly; not this page's finding.

### Nielsen mapping (heuristic-evaluation lens)

- Recognition over recall (sev 3): year-only chips, duplicate `1931`
  (finding 3); no entry is identifiable at the top of the page without
  already knowing the order.
- Consistency and standards (sev 3): chip row here, spine on timeline
  (finding 6); also licence links here vs source links on timeline, which
  carry `aria-label="Source for <heading>"` there
  (`2026-12-28-timeline-spine-design.md:55-56`).
- Aesthetic and minimalist design (sev 3): portrait photographs dwarf the
  text they illustrate (finding 2).
- Flexibility and efficiency (sev 2): 35 undifferentiated tab stops in
  `<main>`, licence links mid-reading-path (finding 5); no shortcut from
  an entry's foot to the next entry.
- Visibility of system status (sev 2): clicking the `1965 and 1969` chip
  lands on the Speedmaster with no visible marker of where you are — the
  chip row gives no current-entry state. The spine's dot on the current
  panel partially answers this when combined with `:target` styling; see
  the proposal.
- No issues found under error prevention, error recovery, help, or
  match-with-the-real-world. The copy's plain, attributed voice is right.

## Approaches considered

**A. Spine plus restructured entry (recommended).** Adopt the timeline's
spine container and gutter dates, cap portrait figures, move
credit/licence into the entry footer with qualified link text, make the
index name-aware, and style standfirst/Facts/footer as three distinct
roles. Trade-off: it is the largest change of the three, and it partially
duplicates timeline CSS — but that duplication is already the site's
pattern (each page carries its own styles in this codebase), and the two
history pages become one visual language. Every element reuses an
existing token or an existing timeline value.

**B. Polish only, no spine.** Fix the chip box-sizing (finding 8),
caption/footer link restructure (findings 4, 5, 9), image cap (finding 2)
and hierarchy (finding 10), but leave the chip row and disconnected
panels. Trade-off: cheaper and lower risk, but the two history pages keep
diverging — the exact inconsistency the timeline redesign was done to
remove. Rejected as the final state; acceptable as a fallback if the
spine work slips.

**C. Two-column entries on the full 72rem shell** (sticky photograph
beside the story). Rejected: it breaks the 44rem read measure that
DESIGN.md reserves for reading pages, contradicts the timeline spec's
explicit "the measure itself does not change", and introduces sticky
media behaviour this codebase has never shipped on a reading page. The
width cap in approach A gets most of the benefit (photograph no longer
dominates) at a fraction of the risk.

## Proposed overhaul (approach A, precise)

All changes are in `src/pages/learn/timepieces.astro` unless stated.
Tokens only; no new colours, fonts, shadows or radii. Anchor ids
(`#harrison-h4` … `#seiko-quartz-astron-35sq`), heading text, entry order,
sources and related links do not change — inbound deep links from the
landing page, Learn index, timeline closing line, sitemap and (once it
lands) header search results keep working untouched.

### Page top

1. Keep eyebrow, h1 and lead exactly as they are (copy doc §11).
2. Add the layout note under the lead, copying the timeline's pattern and
   its CSS values (`timeline.astro:35`, note style at `:190-194`):
   "Entries are in date order. The spacing is even, not to scale." This
   is new shipped copy and needs a copy-spec update first (see below).
3. Replace the year-only chip row with a name-and-date index list. Each
   item is a link whose text is "`<name>` (`<dateLabel>`)" — the same
   string as the target heading, e.g. "Omega Speedmaster (1965 and 1969)".
   This reuses existing fields only; no new words are invented.
   Style: keep the boxed chip look and 44px minimum height**, with
   `box-sizing: border-box`** so the rendered height is actually 44px
   (finding 8). At 1440px the eight labelled chips will wrap to roughly
   three rows; that is acceptable because they now carry the navigation
   the spine does not, and each is identifiable without recall. (If the
   human decision below is "spine only, like timeline", delete this block
   and its CSS entirely, as timeline did — the rest of the proposal is
   unaffected.)

### Entry structure (all eight entries, same order)

DOM order per entry becomes:

1. Gutter date label — new `<p class="entry-date">` rendered from
   `dateLabel`, positioned exactly as timeline positions its own
   (`timeline.astro:222-235` values: absolute, `left: -6.75rem`,
   `width: 4.25rem`, right-aligned, `--muted`, 0.9rem, tabular nums).
   Hidden below 900px with `display: none` (timeline's approach, so
   screen readers never hear the date twice — the h2 already carries it).
   Note the longest label is "25 December 1969" (17 chars); timeline's
   4.25rem gutter wraps its labels over two lines, which is acceptable
   and already the shipped behaviour there.
2. `<h2 id="<slug>">` — unchanged text, unchanged id, unchanged
   `scroll-margin-top` (6rem / 10.5rem). The spine container must not
   move this: scroll targets stay on the headings.
3. `<figure>` — photograph plus figcaption. Figcaption now contains only
   the descriptive caption sentence (`image.caption`). The credit name
   stays as plain text inside the figcaption for attribution legibility
   ("…not the 1904 watch itself. Daderot."). No link inside the
   figcaption. Image sizing: landscape sources (only Harrison H4,
   declared 1200×900) render full panel width; portrait sources render
   at `width: min(100%, 24rem)` centred with the existing
   `margin: 0 auto 1rem` on the figure. Implementation: a
   `figure--portrait` class chosen from the existing `IMAGE_DIMENSIONS`
   map (`width < height`), no schema change. Estimated effect at
   1440px: the Rolex photograph drops from ~1,109px to ~665px tall
   (384px wide × 1200/674), and total page height falls by roughly
   3,500–4,000px.
4. Standfirst (`.entry-lead`) — unchanged text; new presentation:
   `border-inline-start: 2px solid var(--brass); padding-inline-start: 0.75rem;`
   keeping 1.075rem `--text`. A lede with a marker, not a bigger font.
5. Story paragraphs (`.entry-content`) — unchanged. The final
   `**Facts:**` paragraph gets footer-meta presentation:
   `margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.95rem;`
   applied via `.entry-content :global(p:last-of-type)` is **not**
   sufficient alone, so scope it as
   `.entry-content :global(p:has(> strong:first-child))` and add a test
   asserting every rendered entry's last content paragraph begins
   "Facts:" — if a future content edit breaks the pattern, the test
   fails instead of the styling silently vanishing.
6. Entry footer — one grouped block, separated from the story by the
   existing spacing, containing in this order:
   - Sources list (unchanged `Source: <label>` links, 44px targets).
   - Photograph credit line, one line, `--muted` at 0.95rem:
     "Photograph: \<a href=image.sourceUrl\>\<credit\></a\>,
     \<a href=image.licenceUrl\>\<licence\> licence for this
     photograph\></a\>." The credit links to the Commons file page that
     `sourceUrl` already stores; the licence words are qualified by
     frame ("licence for this photograph") so no two entries share
     identical link text unless they also share the credit, which none
     do. Both links keep `rel="noopener"` and get explicit
     `:focus-visible` rules matching the page's existing pattern
     (the global rule already covers them; the page-local rules on
     sources/related links stay as they are).
   - Related-part and related links (unchanged text and targets).

   The footer block gets `border-top: 1px solid var(--border);
   padding-top: 1rem; margin-top: 1.25rem;` so sources, credit and
   related read as one "sources and links" group per entry.

### Spine container

Copy timeline's shipped values verbatim (`timeline.astro:195-219` and
its ≤899px overrides at `:319-336`): container `margin-left: 7rem`
desktop / `1.75rem` mobile; `::before` brass rule 2px wide at `left: -2rem`
/ `-1rem`; each panel `::before` dot 0.625rem, 2px brass border,
`--bg` fill, `border-radius: 50%`, `top: 1.4rem`. Panels keep
`margin-top: 1.25rem` and padding 1.25rem / 1rem. The rule and dots are
CSS decoration only — never focusable, no accessible names needed.

Additionally style the `:target` panel's dot as filled brass
(`.timeline-spine .panel.entry:target::before { background: var(--brass); }`)
plus a brass-inline-start cue on the panel is **not** proposed (colour
alone is banned by DESIGN.md's Border Is Silent rule for state; the
filled dot carries state alongside position, and the heading the user
lands on is the primary cue). If this reads ambiguously in the new
screenshots, the fallback is to drop the `:target` rule entirely — the
spine works without it.

Measure safety: in the 44rem `read` shell (704px), the 7rem gutter at
desktop leaves the panel column at ~592px. The timeline page already
ships exactly this geometry, so it is proven at 1440px and 1024px. At
≤899px the gutter label hides and margin-left drops to 1.75rem, matching
timeline. The portrait cap (24rem = 384px) fits inside the narrower
panel column with room to spare.

### Responsive behaviour

- **1440px and 1024px:** spine with gutter dates; name-aware index chips
  wrapped; portrait photographs centred at 384px wide; landscape full
  width; story measure unchanged. No horizontal scroll (timeline geometry
  already proven at these widths).
- **390px:** gutter labels hidden; spine rule and dots remain at the
  1.75rem offset; headings carry the date as today. Portrait cap is
  inert (panel inner width ~326px < 384px) so photographs render full
  column width, as now. Index chips wrap to as many rows as they need;
  each chip is a full name-plus-date label, so rows will be taller than
  today's year chips — acceptable, and the box-sizing fix keeps each
  chip at 44px. Anchor landing keeps the 10.5rem scroll-margin against
  the 116px mobile header (measured headroom: 52px).
- **320px:** identical stacking; verified no horizontal scroll in the
  current render and the spine adds no fixed widths below 900px beyond
  timeline's proven values. Re-verify after implementation.
- **200% zoom:** the layout is fluid (percentages and rem), gutter labels
  wrap rather than clip (`overflow-wrap: break-word` copied from
  timeline). Verify at 200% equivalent (720px CSS width at 1440px screen)
  during implementation.

### Keyboard and screen-reader flow after the change

Tab order through `<main>` becomes: Learn eyebrow link → eight
name-and-date index links (each announces its full heading text, no
duplicates) → per entry: source link(s) → photograph credit link →
licence link → related link(s). The figure contributes no tab stop.
Estimated stops in `<main>`: 1 + 8 + (8×2 sources avg) ≈ 33, but every
stop is now uniquely named and ordered after the text it supports.
Heading navigation (h2 list) is unchanged in content and order.
Skip-link behaviour is untouched (shared layout). Focus visibility is
unchanged (global brass ring); no new interactive elements are
introduced, so no new focus cases exist. The only new focusable-adjacent
markup is none — spine dots and gutter labels are non-interactive text
and CSS. Gutter dates are `display: none` below 900px, so they are not
read twice on mobile; on desktop they duplicate the h2's year, which is
the same accepted trade-off the timeline spec already shipped
(`2026-12-28-timeline-spine-design.md:75-81`) — if the screenshots read
badly, `aria-hidden="true"` on the label is the one-line fix there too.

### Motion

The redesigned page introduces no new motion. Hover states keep the
existing `@media (hover: hover)` gating already in the page CSS. The one
motion item is the inherited header fix (finding 1), which is a shared
layout change, not a timepieces change.

## Copy changes and their required spec updates first

No historical facts, dates, names, source labels or URLs change. Three
template/copy items are new shipped wording and each needs its copy-doc
section updated **before** implementation, in
`docs/superpowers/specs/2026-12-25-timepiece-copy.md`:

1. **Layout note** — "Entries are in date order. The spacing is even, not
   to scale." Add to §11 intro block (after line 1246). Same wording as
   timeline's shipped note, so the two pages match word for word.
2. **Photograph credit line template** — the footer pattern
   "Photograph: \<credit\>, \<licence\> licence for this photograph."
   Add to §11 as the image credit line pattern (compare the "Image
   credit line pattern" subsection under §10, used on the types pages).
   The words "licence for this
   photograph" are the qualification that fixes finding 4; the credits
   and licences themselves are existing frontmatter values.
3. **Index link text rule** — index links reuse heading text
   (`<name> (<dateLabel>)`). Record in §11 that the date index now reads
   by name and date, replacing the year-only chips. No new strings, but
   the change should be written down where the page's copy contract lives.

Note: the working copy of the copy doc currently has uncommitted changes
from another session (see Coordination). Whoever implements this plan
must rebase the §11 additions onto that state, not overwrite it.

## Sequenced implementation steps

Each step is independently reviewable. Steps 1–3 are the core overhaul;
step 4 is the inherited-header fix (coordinate, do not bundle silently);
step 5 is tests/baselines; step 6 is optional payload work.

1. **Spine and gutter dates** — `src/pages/learn/timepieces.astro` only.
   Wrap the mapped sections in `<div class="timeline-spine">`; add
   `.entry-date` paragraph per entry rendered from `dateLabel`; copy
   timeline spine CSS values (cite `timeline.astro:190-235,319-336` in
   the commit message). No other markup moves in this step.
2. **Index, figures and footer restructure** —
   `src/pages/learn/timepieces.astro` only.
   - Index items: link text becomes name + dateLabel; add
     `box-sizing: border-box` to `.date-chip`.
   - Figure: add portrait class from `IMAGE_DIMENSIONS`
     (`width < height` → `figure--portrait`); CSS
     `.entry figure--portrait img { width: min(100%, 24rem); margin-inline: auto; }`
     (figure itself centred via `margin-inline: auto` on a block with
     `width: fit-content` is an alternative — pick one in implementation
     and screenshot it; the requirement is a centred 384px-max portrait
     with the caption aligned under it at the same width).
   - Figcaption: caption sentence + credit text only; licence link out.
   - Footer: sources list, then photograph credit line (credit linked
     to `image.sourceUrl`, qualified licence link to `image.licenceUrl`),
     then related links; footer group styling as specified above.
   - Standfirst start-border; Facts paragraph footer-meta styling.
3. **Layout note** — one line plus `.spine-note` CSS copied from
   timeline. Lands only after the copy-doc §11 update (copy changes
   section, item 1). If approval for new shipped copy is withheld, this
   step drops out cleanly; nothing else depends on it.
4. **Reduced-motion gate for shared header transitions** —
   `src/layouts/BaseLayout.astro`: wrap the `.nav-link` colour/background
   transition and the `::after` transform transition in
   `@media (prefers-reduced-motion: no-preference)`. This touches shared
   chrome while another session is actively editing that file (header
   search) — schedule it after that work lands or coordinate explicitly.
   It is listed here because this page inherits the trigger, not because
   the timepieces overhaul owns the header.
5. **Tests and baselines** (no test *logic* changes expected except where
   noted):
   - `tests/site.test.ts` notable-timepieces block: assertions are
     heading/id/order/image/source based and should pass unedited.
     Two extensions are needed: (a) the figcaption test at
     `tests/site.test.ts:382-392` currently asserts a
     `creativecommons.org` licence link *inside* each figcaption — the
     licence link moves to the footer, so this assertion must be
     updated to look per-entry-segment (anchor to next anchor) for the
     licence URL and the `sourceUrl` credit link; (b) add the Facts
     guard from the proposal (last content paragraph of each entry
     begins "Facts:"). Update the e2e date-chip test name lookup in
     `tests/e2e/timepieces.spec.ts:28-39`: the Omega chip link text is
     no longer bare "1965 and 1969" but "Omega Speedmaster (1965 and
     1969)" — `getByRole('link', { name: /omega speedmaster/i })` works,
     but check it does not also match anything else (it should not).
   - `tests/a11y/axe.spec.ts:84-89` timepieces case must stay free of
     serious/critical violations (unchanged expectations).
   - Visual baselines in `tests/visual/simulator.spec.ts:161-195,238-245`:
     regenerate `learn-timepieces.png`,
     `learn-timepieces-cartier-santos.png` and
     `learn-timepieces-mobile.png` and eyeball all three diffs. The
     desktop top-of-page baseline will change substantially (shorter
     first photograph, spine gutter). The first-image lazy-load wait in
     the desktop test should be kept.
   - Run: `npm run validate:content`, `npm run check`, `npm test`,
     `npm run test:a11y`, `npm run test:e2e`, `npm run test:visual`.
   - Manual captures at 1440, 1024, 390 and 320px plus a 200%-zoom
     equivalent, checking: no horizontal scroll, anchor landing clears
     the sticky header (target: heading top ≥ header bottom + 24px),
     gutter label for "25 December 1969" wraps without clipping, and
     portrait captions align under centred portraits.
6. **Optional, later: responsive image derivatives.** Generate sized
   variants of the eight WebPs under `public/assets/timepieces/`, update
   `docs/qa/timepieces-image-record.md` with the new derivative
   dimensions, extend `IMAGE_DIMENSIONS` in the template, and add
   `srcset`/`sizes`. Deliberately separate: it changes the asset set and
   the QA record, and finding 2's cap already removes most of the visual
   harm. Do not bundle it into step 2.

## Coordination points with concurrent work

Another session is concurrently editing this checkout (timeline cards,
Learn hub, header search and nav). Observed during this audit and left
completely alone: uncommitted changes to `src/layouts/BaseLayout.astro`,
`src/pages/learn/index.astro`, `src/pages/learn/parts/index.astro`,
`src/pages/learn/types/index.astro` and
`docs/superpowers/specs/2026-12-25-timepiece-copy.md`, plus new untracked
`public/scripts/site-search.js` and `src/pages/search-index.json.ts`.
The dev-server renders during the audit already showed a Search control
in the header and the de-emphasised Simulation nav item, so that work is
live in the working tree even though it is not committed. (The timeline
spine itself is already committed in HEAD — merged branch — so the
timeline comparison above is against shipped behaviour, not the other
session's drafts.)

How this plan composes with that work:

- **Search:** the plan changes no ids, slugs, names or dateLabels, so
  search index entries for the eight timepieces keep deep-linking to the
  same `#<slug>` anchors. No coordination needed beyond "do not rename
  slugs or headings in either piece of work".
- **Shared "More information" details pattern on timeline cards:** this
  plan deliberately keeps sources visible rather than introducing a
  second disclosure pattern on timepieces. If the timeline work settles
  on a native `<details>` "More information" footer for its cards, do
  **not** copy it here by default: the timepieces page's founding promise
  (copy doc §11, closing note) is that every entry visibly carries its
  source, and the site tests assert visible `Source:` links. If the
  human decision below flips that, the details pattern should be the
  shared one — one pattern, two pages — and the site test's per-segment
  source assertion should be re-checked (the HTML would still contain
  the links inside `<details>`, but the visibility claim would change).
- **Header:** step 4 (reduced-motion gate) edits `BaseLayout.astro`,
  the same file the header-search work is editing. Sequence it after
  that work lands, or hand the whole header file to one owner per round.
- **Copy doc:** §11 additions must be rebased onto the other session's
  uncommitted copy-doc edits.

## Risks and mitigations

- **Spine gutter overflows the 44rem shell at intermediate widths.**
  Mitigation: timeline already ships this geometry; ≤899px hides gutter
  labels. Verify at 1024px and at 900px boundary during implementation.
- **`:has()` selector for Facts styling.** Supported in all evergreen
  browsers since 2023; degradation is graceful (unstyled paragraph, not
  broken layout). Guarded by the new test assertion.
- **Portrait cap makes captions orphaned** if the figure is centred but
  the figcaption is not constrained to the same width. Mitigation: the
  figure element itself is width-constrained and centred; screenshot
  check at 1440px for Breguet and Rolex (the two tallest portraits).
- **Baseline churn hides a regression.** The three visual baselines will
  change a lot. Mitigation: eyeball full-page captures before accepting
  baselines, not just the diff percentage.
- **Concurrent edits collide.** Mitigation: steps are confined to
  `timepieces.astro` (steps 1–3, 5) plus one sequenced shared-file edit
  (step 4); rebase copy and header edits as noted.
- **Losing the fast jump-to-entry that chips gave timeline up.** Accepted
  trade-off only if the human chooses spine-only; the recommended
  name-aware index keeps it. Either way, inbound deep links are
  unaffected.

## Explicit non-goals

- No copy rewrites: no story text, standfirst, heading, source label or
  URL changes. The three template-level wording items above are the
  complete list, each gated on a copy-spec update.
- No new routes, no per-timepiece pages, no content schema changes.
  (`image.sourceUrl` is already in the schema and merely starts being
  rendered.)
- No design-language changes: no new accent colour, no shadows, no new
  fonts, no radius changes, no raw hex in page CSS. Brass remains the
  sole accent; Silkscreen headings stay.
- No JavaScript on this page. Everything proposed is HTML/CSS.
- No changes to the timeline page, Learn hub, header search behaviour or
  simulator chrome. Step 4 is the single shared-layout exception and is
  flagged as such.
- No image re-cropping and no `object-fit` cropping of photographs.
  Responsive derivatives are step 6, optional and separate.

## Open questions for the human

Decisions only a human should make, in impact order:

1. **Index row or spine only?** Timeline dropped its chips for the spine
   and accepted losing one-click jumps (`2026-12-28-timeline-spine-design.md:62-71`).
   This plan recommends keeping a name-aware index *with* the spine
   because timepieces has 8 entries (not 17), is a deep-link target from
   four other places, and the duplicate-`1931` problem is solvable by
   labelling. But "one pattern for both history pages" is a defensible
   stricter reading. Which way?
2. **Sources visible, or inside a shared "More information" disclosure?**
   The plan keeps them visible, per the page's founding promise and the
   existing tests. If the concurrent timeline details pattern is meant
   to become the site-wide footer pattern, say so now — it changes step 2
   and the test updates.
3. **Approve the three small copy-spec additions** (layout note,
   photograph credit line template, index link text rule) listed above?
   The layout note is the only new sentence; the other two are templates
   reusing existing words.
4. **Portrait cap at 24rem (384px)?** Smaller (20rem) makes the page
   scannier still but shrinks the evidence photographs; larger (28rem)
   keeps more presence. 24rem is the recommended middle, but it is a
   judgement call about how much the photographs should dominate.
5. **Is step 6 (responsive image derivatives) wanted at all**, given the
   width cap removes most of its visual benefit? It is a payload saving
   (~656KB total today) bought with asset-pipeline churn.

## Builder-call assumptions (made here, correctable in review)

- Spine CSS values are copied verbatim from the shipped timeline page;
  no new spacing values are invented for this page.
- The `:target` filled-dot rule is included but disposable (see
  proposal) — a builder may drop it after screenshot review without
  reopening the design.
- Facts-paragraph styling uses `:has(> strong:first-child)` plus a test
  guard, rather than a schema change to extract a `facts` field. If a
  reviewer prefers the schema change, it is a contained alternative:
  add `facts: zod.string().optional()` to the timepieces schema in
  `src/content.config.ts:67-98`, move the eight `**Facts:**` lines into
  frontmatter, and render them directly. Not recommended here because it
  touches eight content files and the copy doc's "facts line" contract
  for a presentational gain.
- The character-per-line estimate in finding 11 is from rendered box
  width, not a character count; step 2's implementer should confirm or
  dismiss it with a real count and record the outcome.
- Header reduced-motion gating (step 4) is assumed welcome — it follows
  the better-accessibility trigger with no visual change for
  no-preference users — but it is sequenced last among the core steps
  because of the concurrent header edits, and it may legitimately be
  owned by the header work instead.

## Verification evidence gathered for this plan

- `curl http://127.0.0.1:4321/learn/timepieces/` returned 200 on the
  already-running dev server; no new server was started and none was
  stopped.
- Playwright (repo's own `playwright` package) captures at 1440×900,
  1024×900, 390×844 and 320×700, plus a `#omega-speedmaster` anchor
  capture and a Cartier caption capture at 1440px, and a timeline
  comparison capture at 1440px. Key numbers quoted above: document
  height 12,891px (1440px) / 12,592px (390px) / 13,486px (320px); panel
  heights 1,166–1,760px at desktop; portrait images 624×644–1,109px at
  desktop, 326px wide at 390px; chips 58.8px tall at every width;
  figcaption blocks 44–136px; anchor gaps 32px (desktop) and 51–52px
  (390/320px) below the sticky header; zero horizontal overflow at 320px;
  35 links inside `<main>` in DOM order as listed in the findings.
- Contrast computed in Python from the declared token hex pairs
  (`#f0e6f5`, `#b094c4`, `#a583ba`, `#d9b26a` on `#1a1120`, `#120b16`,
  `#0d0714`): values in the preserve list. These match DESIGN.md's
  verified table (DESIGN.md:130-135), which was treated as corroboration,
  not as the measurement.
- Not verified: screen-reader announcement order with a real screen
  reader (inferred from DOM order and the accessibility tree structure);
  200% zoom rendering (no capture taken); focus-ring visibility in a
  screenshot (verified in CSS and by computed colour contrast instead);
  character-counted measure (finding 11 is an estimate from box width).
  All four are in the implementation verification list (step 5).
