# Launch checklist — responsive, error states, screenshot + perf verification

Task 12 of `docs/superpowers/plans/2026-12-25-timepiece-simulator-implementation.md`.

- Date: 2026-12-25
- Verified against: commit `c3f5d5f` (Task 11) plus the Task 12 working tree;
  the commit containing this checklist is recorded in the Task 12 report.
- Environment: headless Chromium (ANGLE/SwiftShader software WebGL) driven
  over CDP against `astro dev` (127.0.0.1:4399), plus the production build
  (`npm run build`) for the stripped-debug grep. Screenshots were taken in
  `/tmp/opencode/` (qa-01…qa-09) and inspected directly.
- Suite map: `docs/qa/test-strategy.md` records what runs where
  (including the Playwright e2e/visual/a11y suites, coverage gates and
  security/config gates added after this checklist's gate counts
  below were recorded), measured runtimes, the baseline-update
  procedure, and which gates remain manual. The automated-gate
  counts in this checklist are the as-run record for the commit
  above; current counts live in the strategy doc and CI.

## Automated gates

- `npm test` — 15 files, 157 tests passed (includes the new
  `src/ui/__tests__/debug-readout.test.ts` and `tests/responsive.test.ts`).
- `npm run validate:content` — ok (13 content files, 13 Learn slugs).
- `npx astro check` — 0 errors, 0 warnings, 18 pre-existing hints.
- Production build grep — no `data-sim-debug-readout`, `sim-debug-readout`
  or `Frame p95` in `dist/_astro/*.js` or `dist/simulator/index.html`
  (asserted in `tests/responsive.test.ts`).

## (a) Screenshot checklist — 1440×900, example train, STUDY

- Default framing (qa-01): example train renders; meshed wheels' teeth are
  distinguishable at the rims; 2D pitch rings and reach lines are visible
  over the WebGL canvas (exempt from pixelation) at default framing.
- Escapement max zoom (qa-09, via
  `/simulator?train=example&part=escape-wheel&focus=escape-wheel&speed=study`
  then wheel-zoom): the 15 club teeth are clearly distinguishable and the
  escape pinion/fourth-wheel mesh shows interleaving teeth at the mesh
  point. Note: the example train places no pallet fork or balance, so
  pallet-stone action itself is carried over from the Task 9 screenshot
  gate, not re-verified here.

Result: pass for teeth legibility and overlay rings at fit/default framing.

## (b) Perf — example train at REAL with `?debug=1`

- Dev-server build readout after ~6 s at REAL: `Frame p95 33.4 ms · Beat 35 · Parts 5`.
- Renderer in this environment: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader
  Device))` — software rendering, not the reference integrated-GPU /
  M-series-class laptop named in the spec.

Result: **not met in this environment** (33.4 ms > 16.7 ms budget under
SwiftShader CPU rendering). The readout works; the p95 gate still needs a
run on reference-class hardware before launch. This is an environment
limit, not a measured pass.

## (c) Mobile viewport pass — 390×844

- Simulator (qa-02): tray becomes a bottom strip (flex row, horizontal
  scroll), inspector becomes a collapsed bottom sheet (8.5rem =
  136 px max-height, scrollable, gold top border), transport compacts to a
  single nowrap row. Stage and captions remain usable; nothing is blocked.
- Landing (qa-03): sub-copy switches to "Best on desktop — Learn works
  anywhere." and the primary CTA to "Start with Learn" (`/learn/`),
  exactly as copy doc §1 specifies; desktop variants are hidden below
  900 px (computed styles verified via CDP).
- Learn part page at 390 px (qa-04): renders fully, Try-it deep link
  present, no horizontal overflow (`scrollWidth` == `innerWidth` == 390).

Result: pass (sim is degraded-but-functional below 900 px, per spec;
fine touch meshing is not an acceptance criterion).

## (d) WebGL-disabled fallback

With `HTMLCanvasElement.getContext` stubbed to return null for `webgl*`
before load, `/simulator?train=example` shows the static fallback
(qa-07): heading "This simulator needs WebGL.", body copy from copy doc
§7, and a "Read the Learn pages" link to `/learn/`. No retry loop.

Result: pass.

## Resize-preserves-build protocol (manual, by construction)

State lives in the session store; the breakpoint is pure CSS, so a live
resize cannot lose instances or phase. Verified live over CDP: example
train loaded and Play pressed at 1440×900 (5 placed parts, transport
showing Pause), then the viewport was switched to 390×844 without reload
— placed-part count stayed 5, transport still showed Pause (still
playing), and the narrow layout applied (tray `flex`/`row`, inspector
max-height 136 px, transport `nowrap`).

## Debug readout note

`?debug=1` shows frame-time p95, beat count and part count in dev-server
builds only. The build-time gate is `import.meta.env.DEV` (true for the
dev server) plus preview mode (`MODE === 'preview'`); production builds
statically eliminate the readout (grep-verified above). `astro preview`
serves the production build, so the readout is absent there too — the
conservative direction, and the dev build is the measurement environment
named in the spec.

## Perf smoke budgets in CI (Task 6)

`src/render/__tests__/budgets.test.ts` asserts the budgets CI can actually
run headlessly, with no GPU dependence: distinct cached gear geometries
equal the distinct `(type, teeth, module)` variants used (8 for the current
registry; duplicate instances do not grow the cache), per-part draw-call
estimates stay within a stated cap of 5 (worst case at the 64-part soft cap:
3 static + 64 × 5 = 323 calls per frame), shadow maps stay disabled
(spec B12), and the overlay stays a single 2D canvas layer in the simulator
stage.

These CI budgets do **not** replace the frame-time gate above: p95 < 16.7 ms
at REAL remains a manual measurement on reference-class integrated-GPU /
M-series-class hardware via the dev-build `?debug=1` readout. CI runners and
SwiftShader software rendering are not representative hardware, so no
frame-time number from CI is an acceptance result.

## Still outstanding before launch

- Perf p95 < 16.7 ms at REAL on reference-class integrated-GPU hardware
  (item b above).
- Pallet-stone/jewel legibility at max zoom with a coupled fork + balance
  build (carried from Task 9; example train has no fork/balance).

## Beta 1.0 status (2026-12-27)

- Pallet legibility item above is closed: the example train now includes
  the coupled fork and balance, and the escapement max-zoom visual
  baseline (`tests/visual/__snapshots__/escapement-max-zoom.png`) shows
  the stones, fork and jewel distinguishably; it is eyeballed on every
  baseline regeneration.
- Still outstanding for a full launch (manual gates, not runnable in CI):
  the reference-hardware perf p95 run (item b) and the 3-of-4 unmoderated
  user test in `docs/qa/user-test-protocol.md`. Neither has been run for
  beta 1.0; do not record them as passed until they are.
- Known CI caveat carried from PRs #1 to #3: visual baselines fail in the
  CI rendering environment on all pages including untouched ones, while
  local visual suites pass. Content, type, axe, e2e and Vercel checks
  pass in CI. See `docs/qa/post-merge-audit-2026-12-27.md`.
