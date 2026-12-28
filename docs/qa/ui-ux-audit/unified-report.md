# Unified Experience — Final Verification Report (Task 5)

Date: 2026-12-25 · Branch: `develop` · Commits: `d75b8e7` (T1), `9f30632` (T2),
`f3661eb` (T3), `94f1434` (T4), `c9c259e` (T5 timeline fix), this commit (docs).

## Token contrast table

Tokens live in `src/layouts/BaseLayout.astro` `:root`: `--bg #120b16`,
`--panel #1a1120`, `--panel-deep #0d0714`, `--border #33203f`,
`--brass #d9b26a`, `--text #f0e6f5`, `--muted #b094c4`, `--faint #a583ba`.
Ratios computed in Task 1 (WCAG relative luminance) and recorded in
`task-1-report.md`; every text pair ≥4.5:1:

| Foreground | on `--bg` | on `--panel` | on `--panel-deep` |
|---|---|---|---|
| `--text #f0e6f5` | 15.98:1 | 15.15:1 | 16.40:1 |
| `--brass #d9b26a` | 9.70:1 | 9.19:1 | 9.95:1 |
| `--muted #b094c4` | 7.26:1 | 6.88:1 | 7.45:1 |
| `--faint #a583ba` | 6.04:1 | 5.73:1 | 6.20:1 |

Filled-brass pairs: `--panel-deep` on `--brass` 9.95:1; `--bg` on `--brass`
9.70:1. Simulator captions (text on panel-deep @85% over stage) ≥11.22:1
worst case (Task 3). `--border` on bg/panel is 1.31:1 / 1.24:1 — non-text
decoration only, never carries text or sole state meaning (known minor).

## Gate results (verbatim counts, this run)

- `npm run validate:content` — ok, 13 content files (13 Learn slugs).
- `npm run check` — 0 errors, 0 warnings, 22 hints (pre-existing
  `content.config.ts` deprecations, unrelated).
- `npm test` — 20 test files passed, 201 tests passed.
- `npm run test:e2e` — 16 passed.
- `npm run test:a11y` — 5 passed, zero axe violations (all impacts []) on
  landing, Learn index, part page, simulator empty + example.
- `npm run test:visual` — first run 4 failed / 0 passed (see baselines);
  after per-test updates re-run: **4 passed**.

## Visual baseline updates (each traced before update)

First visual run, diffs vs committed baselines:

| Baseline | Diff | Traces to |
|---|---|---|
| `example-train-default.png` | 139,829 px (11.0%) | T3 simulator chrome re-tokenized |
| `escapement-max-zoom.png` | 118,421 px (10%) | T3 simulator chrome around unchanged canvas |
| `learn-part-pallet-fork.png` | 43,072 px (4%) | T1 tokens/header + T2 part-page panels |
| `landing-desktop.png` | 66,922 px (6%) | T1 tokens/header + T4 landing rebuild (rail removed, hero in shell) |

Simulator and pallet-fork pixel counts match Task 3's report exactly,
confirming no new drift since T3. Actuals eyeballed before updating
(landing: boxed nav + hero band in shell; simulator: panel chrome, canvas
unchanged). Baselines updated individually with
`npx playwright test --project=visual -g "<test>" --update-snapshots`:
`landing-desktop.png`, `learn-part-pallet-fork.png`,
`example-train-default.png`, `escapement-max-zoom.png`. Re-run: 4 passed.
No unexpected diffs appeared; nothing blanket-updated.

## Screenshot sweep

`docs/qa/ui-ux-audit/unified-final/` (uncommitted working artifacts):
`home`, `learn-index`, `part-pallet-fork`, `timeline`, `404`,
`simulator-empty`, `simulator-meshed` × `1440x900` + `390x844`, plus
`home-reduced-motion-1440x900.png`. All 15 eyeballed. Simulator-meshed
used the keyboard flow from `tests/e2e/keyboard.spec.ts` (Tab → tray
item, Enter places at centre, 48× ArrowLeft/Right nudge to the 12mm mesh)
with inspector assertion "Meshed, waiting for the escapement" — true at
both viewports. (At 390px the post-nudge viewport sits on the tray; the
mesh state was asserted programmatically and is visible at 1440px.)

Eyeball findings:

- **Header format consistent on every page**: identical sticky band,
  wordmark left, boxed nav right, filled-brass Simulator CTA; current-page
  state correct per page (Home/Learn/Timeline/brass+ring+underline on
  Simulator). Header height 71px desktop / 123px mobile everywhere.
- **Hero band rhythm vs header**: hero is a `--panel-deep` band inside the
  72rem shell with the same 0.375rem radius and 1px border as header
  boxes/panels; one filled primary CTA per viewport. Reads as one system.
- **No horizontal scroll at 390px**: `scrollWidth == innerWidth` (390)
  on all seven pages at 390×844, and at 1440×900 on all five content pages.
- **Simulator button chips**: layer/tray/transport/inspector buttons with
  explicit `--panel` fill render as uniform dark chips with pale borders
  on the stage-adjacent panels — **ratified as intentional** (deterministic
  contrast, axe-green; the alternative transparent fill made contrast
  ancestor-dependent, see Task 3).
- **Sticky-header focus landing**: first Tab on home lands on the skip
  link; Enter focuses `main` with a visible 2px brass outline, main top
  (71px) exactly at the header bottom — landing clear of the sticky
  header. Subsequent Tabs proceed hero CTAs in visual order.
- **Reduced motion**: emulated `prefers-reduced-motion: reduce` on home —
  computed `animation-name: none` for both the wheel glyph and the
  `winding…` cursor; screenshot shows both at rest.
- Pinned h1s verified in-page at both sizes: "Build a watch, piece by
  piece.", "Learn — the parts of a watch movement", "Pallet fork",
  "Timeline — seven hundred years of keeping time",
  "This page has run down."

## Per-page before/after notes

- **Home**: old brown-black page + plain text header + duplicated rail
  menu → formatted sticky header, hero band integrated in the 72rem shell
  (rail deleted), numbered step panels + two CTA cards below. One filled
  CTA per viewport (T4).
- **Learn index**: brown `#171410` ad-hoc rows → 44rem read measure inside
  the shell, group panels with boxed part-link rows, current-nav state (T2).
- **Part pages**: same token/panel restyle; whole-row links; See-also
  timeline anchors now offset by the T5 scroll-margin fix (below) (T2+T5).
- **Timeline**: date-chip index + entry panels on tokens; secondary ref
  anchors (`<span id=historyAnchor(...)>`) gained `scroll-margin-top`
  (6rem desktop / 10.5rem ≤899px, matching the h2 rule) so part-page
  See-also jumps no longer land under the sticky header (T5 fix `c9c259e`).
- **404**: centred panel with boxed nav echoing the header (T2).
- **Simulator**: chrome colours re-tokenized only (T3); layout, tab order,
  captions, and behaviour unchanged — confirmed by e2e/keyboard suites and
  the meshed-flow sweep above. Canvas untouched.
- **Footer**: now mirrors the header everywhere (wordmark, tagline, same
  four boxed links) (T1).

## DESIGN.md

Generated at repo root. The impeccable launcher has no `document` verb
(`Unknown command: "document"`), so it was hand-written from the
`document` playbook (`reference/document.md`): YAML token frontmatter
(colors/typography/rounded/spacing/components from shipped code) + the
eight canonical sections, recording the token table, header/nav and panel
patterns, type scale, shell widths (72rem / 44rem read / 80rem simulator),
per-mode notes (Persuade landing / Read learn / Operate simulator),
focus/target/reduced-motion rules, and a contrast-table reference. The
optional `.impeccable/` sidecar was not written (out of this task's
declared file scope).

## Remaining known minors (unchanged, recorded not fixed)

1. `--border` contrast 1.24:1 on panel (1.31:1 on bg) — non-text
   decoration only; acceptable per WCAG non-text guidance as long as it
   never carries text/sole meaning. DESIGN.md codifies this rule.
2. Hero scanlines use raw `rgb(0 0 0 / 0.14)` instead of a token-derived
   colour (`color-mix` equivalent considered and **skipped** in T5 to
   avoid visual churn on an overlay-only, pointer-events-none effect).
3. Learn part-link accessible names include the tier-1 descriptive text
   (whole row is the link) — verbose but descriptive; no test pins them (T2).

## Scope proof

T5 source edit is only the timeline scroll-margin (`c9c259e`, 1 file).
Docs commit touches `DESIGN.md`, the four visual baselines, and this
report. No pinned strings changed; no `src/sim/**` edits; legacy
`--gold/--off-white/--background` aliases remain removed (0 grep matches
in `src/`).
