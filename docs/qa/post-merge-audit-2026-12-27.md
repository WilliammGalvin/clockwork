# Post-Merge Coherence Audit (2026-12-27)

Scope: the integrated site after the Learn two-paths, ISO standards,
timeline (PR #1), notable timepieces (PR #2), and timekeeping-devices
(PR #3) merges landed on `develop` — landing, Learn reference + guided
paths, timeline, types, timepieces, standards, simulator. Grounding:
`CONTRIBUTING.md`, `DESIGN.md`, copy/design specs, and prior audits
(`ui-ux-audit/unified-report.md`, cycle 1 and cycle 2 findings).

## Verdict

Coherent. No HIGH findings and no escalation triggers. The merged
application reads as one product: same tokens, header, 44rem read
measure, Silkscreen headings, panel language, sourced-claim discipline,
and simulator deep-link contract across all four lanes. Two MEDIUM
documentation/contract drifts were found and fixed in this audit; the
remaining items are LOW or pre-existing and listed separately.

## Evidence

- Full gates on the merged tree: `validate:content` ok (13 parts,
  17 timeline, 7 types, 8 timepieces, 14 guided steps), `astro check`
  0 errors, `npm test` 256/256, e2e 23/23, axe 12/12 with zero
  serious/critical violations, visual 13/13. Browser suites ran on an
  alternate port (4341) via a temporary config because other lanes held
  4321; the config was deleted after the run.
- Built-output crawl of all 43 pages: 0 broken internal links, unique
  titles, exactly one H1 per page, alt text on every image, no em
  dashes in rendered text, one uniform header link set, sitemap covers
  every public route (42 locs + simulator). American spellings: none.
- Screenshot sweep (types index/detail, timepieces, standards at
  1440x900 and 390x844, eyeballed): same measure, eyebrow, heading and
  panel system as existing Learn pages; no horizontal overflow.
- Prior audit regression check: cycle-2 fixes C2-01 to C2-05 still hold
  (their e2e/a11y/unit coverage passes unchanged); unified-report
  minors (--border contrast by design, hero scanline raw rgb, verbose
  part-link names) are unchanged and remain accepted/documented.

## Findings fixed in this audit

1. **MEDIUM (pre-existing doc drift, not a merge regression) —
   DESIGN.md described a footer and boxed nav that no longer exist.**
   No page renders a footer (removed in b4be39b); nav is threaded text
   links with a brass underline rule plus a filled simulator pill.
   DESIGN.md updated: footer claims removed, header/nav section
   rewritten to match `BaseLayout.astro`, mobile-nav and elevation
   lines corrected, landing Persuade note updated (no status line or
   numbered steps), stale "landing steps" panel clause removed.
2. **MEDIUM (pre-existing duplication risk, amplified by guided steps)
   — `READING_ORDER` exists in two copies** (`src/data/learn.ts` and
   `scripts/build-captions.mjs`) with no equality guard, so simulator
   caption order and Learn navigation order could drift silently.
   Added a guard test in `src/data/__tests__/learn.test.ts` parsing
   the script copy and asserting equality. (The script is plain ESM
   and cannot import the TS module; text extraction is the pin.)

## Remaining issues (not fixed here)

- **LOW — timeline/part-page dual texts.** Timeline entries and part
  history items describe the same events in different words by design
  (fuller on the timeline, shorter on part pages, cross-linked by
  anchor). The validator checks anchors and sources exist, not text
  parity, so the two can drift. Fixing properly means generating one
  from the other — a shared content-system change. Left for a future
  decision; flagged here rather than changed silently.
- **LOW — standards page has a single inbound link** (the Learn hub).
  It is discoverable and correct, but fragile. A future copy pass could
  cross-link it from the relevant type pages (divers, quartz).
- **LOW/pre-existing — CI visual baselines fail in the CI rendering
  environment** on all pages including untouched ones (documented on
  PRs #1-#3); local visual suites are green. Infrastructure issue,
  unrelated to these merges.
- **Accepted as intentional:** photographic imagery with licence
  credits on types/timepieces vs rendered illustrations on part pages
  (real devices vs simulator parts); `timepiece` vs `watch` wording
  follows section scope (devices wider than watches).

## Not verified

- Real-device GPU frame time and the 3-of-4 user test (manual gates in
  `docs/qa/launch-checklist.md`, unchanged by this audit).
- 200% zoom reflow beyond the existing responsive suites.
