# Internal linking audit (2026-12-28)

Base: `origin/develop` at `dc5883e9d859d4860699d99475ee99997bd31906`.
The watch-model encyclopedia is not on that base yet (only the plan and
research dataset landed, merge 2392947); the full model build-out is on
`origin/feat/watch-model-encyclopedia`. Model links below are therefore
deferred, ready to apply when the encyclopedia folds into develop.
Do not apply them before `/watches/...` routes exist on the base.

## Audit method and result on this base

- Inventoried 56 routes in `dist` (57 pages built incl. 404):
  home, simulator, learn hub, 13 part pages, guided index + 14 steps,
  timeline, types index + 7, timepieces (8 anchored entries), standards,
  brands index + 12, 404. Sitemap (56 URLs) matches the route set.
- Dist crawl: 1,953 internal hrefs checked before changes, 1,980 after.
  No dead internal page links, no broken `#anchor`s, no search-index
  breakage, and no orphan routes were found before changes either; the
  work was adding genuinely missing cross-links and fixing one
  wrong-target link (pendulum type, below).
- HTTP crawl of `astro preview` on port 4423 after changes: 56 routes
  visited, 0 responses >= 400.
- Simulator deep links in dist: `?part=` values are the 13 READING_ORDER
  slugs, `?train=example` only. All resolve.

## Links added on this base

See the copy-spec amendment (2026-12-28) in
`docs/superpowers/specs/2026-12-25-timepiece-copy.md` for the patterns.

- Timepieces -> brand (7): each entry whose maker is a brands-section
  brand links "Brand: {name}" to `/brands/{slug}/`. Harrison H4: none.
- Brands -> timepieces (7 brand pages): "Notable timepieces" panel
  listing that brand's entries, linking to `/learn/timepieces/#slug`.
- Timeline -> timepieces (3): 1759 H4, 1801 tourbillon and 1969 Astron
  entries link the timepiece name in entry-refs.
- Timepieces -> timeline (2 new): Harrison H4 and Seiko Astron gain
  `related` links to their timeline entries. Breguet tourbillon keeps
  its existing deliberate 1795 overcoil link (its body explains the
  two inventions are distinct); the new timeline -> timepiece link
  covers the reciprocal direction.
- Parts -> timepieces (reverse of `relatedPart`, 5 pages):
  balance-wheel -> Harrison H4; bridges-and-cocks -> Rolex Oyster;
  dial -> Cartier Santos and Jaeger-LeCoultre Reverso; hands ->
  Omega Speedmaster.
- Types: pendulum-clocks `seeAlso` fixed from `timeline#1675-balance-wheel`
  (the hairspring entry) to `timeline#1656-huygens-pendulum-clock`;
  quartz-clocks gains `timeline#1969-seiko-quartz-astron`;
  atomic-clocks gains `quartz-clocks` (its body states radio clocks
  keep time by quartz between syncs).
- Timeline page eyebrow is now a "Learn" link to `/learn/`, matching
  the timepieces page (was plain text).
- `scripts/validate-content.mjs`: type `seeAlso` timeline anchors are
  now checked against the full timeline id set (incl. slug-addressed
  entries), not only part-history anchors. This was required for the
  pendulum/quartz corrections to validate.

## Deferred model links (apply when encyclopedia lands on develop)

Already implemented on `origin/feat/watch-model-encyclopedia`
(verify, do not duplicate):

- Brand pages -> models: "Notable models" panels on `/brands/{slug}/`
  linking to `/watches/{brandSlug}/{modelSlug}/` (enc-links 060624c).
- Timepieces -> models: "Read the model entry: {name}" where a model's
  `relatedTimepieceSlug` resolves. Current mappings on that branch:
  - `/watches/cartier/santos/` <-> `/learn/timepieces/#cartier-santos`
  - `/watches/jaeger-lecoultre/reverso/` <-> `#jaeger-lecoultre-reverso`
  - `/watches/omega/speedmaster-professional/` <-> `#omega-speedmaster`
  - `/watches/seiko/astron/` <-> `#seiko-quartz-astron-35sq`

Still to add at fold-in (none exist on the encyclopedia branch today):

- Timeline 1969 Astron entry -> `/watches/seiko/astron/` (same event;
  add beside its timepiece link in entry-refs, or link the model only
  and keep timepiece link — pick one to stay sparse; linking both is
  defensible as they are different pages).
- Timeline 1801 tourbillon -> no tourbillon model exists (Breguet
  model is Type XX, unrelated). Do not link.
- Types quartz-clocks -> `/watches/seiko/astron/` and
  `/watches/citizen/eco-drive/` only if copy spec §10 is amended;
  currently quartz `seeAlso` links the 1969 timeline entry, which is
  enough. Recommended: skip, to avoid three links saying the same thing.
- Part pages -> models: no part-centric model link was justified on
  this base beyond the timepiece reverse links above; models are
  reached via brands and timepieces. Skip unless a model page gains a
  parts/features section that names specific parts.
- Learn hub "Ways to learn" and home "Learn more": add a watches row
  only when `/watches/` is on develop, reusing the encyclopedia's own
  index copy; requires a copy-spec amendment first.
- Search index: add model entries (the encyclopedia branch deferred
  this in `docs/qa/models-search-index-records.md`); new
  `tests/links.test.ts` will then automatically guard their hrefs.
- Sitemap: the encyclopedia branch already adds model URLs; verify
  against the route set after fold-in.

## Deliberately not linked

- Sundials and water-clocks types: no timeline entry or part exists
  for them; prev/next in TYPES_ORDER already connects them. Empty
  `seeAlso` is correct.
- Standards -> timepieces/brands: ISO 6425 (divers) has no diver
  timepiece on this base; Oyster (1926) predates ISO 22810. Skip.
- Home explore list -> guided/types/standards: header Learn menu and
  `/learn/` hub already cover these; adding rows would duplicate.
- Harrison H4 -> brand: no Harrison brand page exists.
- Breguet tourbillon timepiece -> 1801 timeline: its existing 1795
  link is intentional and explained in its body; changing it would
  lose that contrast. The timeline -> timepiece direction now exists.

## Permanent guard

`tests/links.test.ts` checks, over dist HTML only: every internal
href resolves to a page or file in dist, every `#anchor` resolves to
an existing id on the target page, simulator `?part=`/`?train=`
values are valid, every search-index href resolves, and every route
is reachable from home (no orphans).
