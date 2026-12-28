# Timeline spine redesign — design

Date: 2026-12-28
Status: awaiting approval
Route affected: `/learn/timeline/` (`src/pages/learn/timeline.astro` only)

## Intent

Visitors meet a cluster of 17 date chips at the top, then a stack of
disconnected cards. Replace that with one continuous vertical timeline:
a spine running down the page that connects every entry in date order,
so the span of the history (late 13th century to 2006) and the long
quiet stretches between entries read at a glance while scrolling.

## Approach chosen

**A2 from the mockup round: vertical spine only, no top graphic.**
The graphic is the thread connecting the panels themselves. Each
entry's existing `dateLabel` sits on the spine in the left gutter at
desktop widths, like an axis label. Chosen over a labelled top node
line (A1) and a combined top-line-plus-spine (A3) because it adds no
duplicate control row and no second set of labels to keep in sync.

## What changes

- Remove the `.date-index` chip navigation block from `timeline.astro`
  (markup and its CSS). Nothing else on the site references these
  classes on this page (`timepieces.astro` has its own local copies and
  is untouched).
- Wrap the entry panels in one spine container. The spine is CSS only:
  a vertical brass rule on the container's left edge plus a dot on the
  rule at each panel. No new elements need accessible names; the rule
  and dots are decoration (`::before`/`::after`, never focusable).
- Each panel gains a gutter date label rendered from the entry's
  existing `dateLabel` field. No new dates, no new facts, no content
  collection changes. Panels sit in an indented column inside the
  existing 44rem `read` measure (the measure itself does not change).
- One short layout note under the lead, plain copy-doc voice:
  "Entries are in date order. The spacing is even, not to scale."
  This is a statement about the layout, not a historical claim.
- Responsive: below 900px the gutter labels are hidden (`display:
  none`, so screen readers do not hear the date twice) and each
  panel's heading carries the date as it does today. The spine rule
  and dots remain. Panels keep today's mobile padding and the
  existing `scroll-margin-top` values (6rem / 10.5rem at ≤899px) on
  every anchor target, legacy span anchors included.

## What does not change

- Route, all 17 legacy anchor ids, and the newer slug ids (e.g.
  `1801-breguet-tourbillon`): headings keep their `id`s, secondary
  legacy ids stay as spans inside `.entry-refs`.
- Entry order (chronological by `sortYear`), texts, kinds, figures
  (simulator renders and the three SVG diagrams with their captions),
  part links, and every source link including its
  `aria-label="Source for <heading>"`.
- The collection schema, `src/content/timeline/*.md`, and
  `scripts/validate-content.mjs` gates: all untouched.
- No JavaScript, no new routes, no new assets, design tokens only
  (`--brass` spine, `--muted`/`--brass` labels at ≥4.5:1 on `--bg`).

## Trade-off, stated plainly

Removing the chip row removes fast jump-to-date navigation from the
top of the page. Inbound deep links (from part pages, timepieces,
the sitemap) still land on the right entry, and keyboard users still
tab through part and source links in reading order, but hopping from
1275 to 2006 now means scrolling the spine rather than one click.
That is the deliberate cost of the calmer layout the mockup round
picked; if it feels wrong in review, the fallback is A1's labelled
node line, which slots into the same container.

## Unresolved assumptions (builder calls, flagged for approval)

1. Gutter labels duplicate the heading year on entries whose heading
   is the year itself (e.g. axis "1902" beside heading "1902"). Kept
   for axis consistency; hidden below 900px and from assistive tech
   at every width is **not** proposed — labels stay real text on
   desktop so they are read once as part of the panel. If duplication
   reads badly in screenshots, the fix is `aria-hidden` on the label
   (heading already announces the date) — a one-line change.
2. The layout note ("spacing is even, not to scale") is new shipped
   copy. It follows copy-doc rules (sentence case, full stop, no em
   dash) and claims nothing historical.
3. `tests/visual/__snapshots__/learn-timeline.png` is regenerated and
   reviewed as part of the change; the axe timeline case and the
   `site.test.ts` anchor/source assertions must pass unedited.

## Verification

- `npm run validate:content` (unchanged gates, still green)
- `npm run check` (0 errors)
- `npm test` (anchor, source-count and full-history assertions)
- `npm run test:a11y` (timeline case, no serious/critical)
- `npm run test:visual` after regenerating and eyeballing the new
  `learn-timeline.png` baseline at desktop width
- Manual 390px capture: no horizontal scroll, panels stack, anchored
  headings clear the sticky header (same check as the 2026-12-27
  plan's Task 5)
