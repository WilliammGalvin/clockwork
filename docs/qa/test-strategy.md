# Test strategy

How the suites fit together, where each runs, how long they take,
how the coverage thresholds and visual baselines are maintained,
and which gates stay manual. This is the suite map for the
test-suite build-out in
`docs/superpowers/plans/2026-12-25-test-suite-ci-docs.md`
(Tasks 2–8); the manual gates it cannot automate are recorded in
`docs/qa/launch-checklist.md` and `docs/qa/user-test-protocol.md`.

## Suites

| Suite | Command | Runs where | Local runtime (measured) |
|---|---|---|---|
| Content/copy gate | `npm run validate:content` | CI `verify` job | ~0.1 s |
| Type/template check | `npx astro check` | CI `verify` job | ~3 s |
| Headless unit/property + build-output (Vitest) | `npm test` | CI `verify` job (with `--coverage`) | ~2 s wall including the `astro build` it runs first |
| Browser flows (Playwright `e2e` project) | `npm run test:e2e` | CI `e2e` job, against `astro preview` | 9 tests, ~29 s wall |
| Visual regression (Playwright `visual` project) | `npm run test:visual` | CI `visual` job, against `astro preview` | 4 tests, ~15 s wall |
| Accessibility (Playwright `a11y` project: axe-core) | `npm run test:a11y` | CI `a11y` job, against `astro preview` | 5 tests, ~7 s wall |
| Keyboard flows (Playwright `e2e` project) | `npx playwright test tests/e2e/keyboard.spec.ts --project=e2e` | CI `a11y` job (second step, after axe) | 2 tests, part of the `e2e` project's ~29 s |
| Dependency audit (informational) | `npm audit --audit-level=high` | CI `audit` job (`continue-on-error` while the transitive domutils advisories clear) | registry-dependent; informational only |

Runtimes measured locally on 2026-12-25 for the doc record,
including each browser suite's `astro preview` startup. CI runners
differ; the per-job `timeout-minutes: 20` in
`.github/workflows/ci.yml` is the ceiling, not an expectation.
Update this table when a suite's shape changes materially.

To run a browser suite locally, install the pinned browser once
(`npx playwright install chromium`; CI uses `--with-deps`). The
Playwright `webServer` builds the site and serves it with
`astro preview` on 127.0.0.1:4321. If an interrupted run leaves a
stale preview server holding that port, stop it with
`npx astro preview stop` and re-run.

All browser suites use the pinned Chromium from the lockfile
(`npm ci`, then `npx playwright install --with-deps chromium`) at the
spec's named 1440×900 viewport with SwiftShader software WebGL.
SwiftShader is **not** reference GPU hardware: the frame-time p95
perf gate stays manual on reference-class hardware per
`docs/qa/launch-checklist.md`, and no CI job asserts it.

## Coverage thresholds

The CI `verify` job runs `npm test -- --coverage`
(`@vitest/coverage-v8`, configured in `vitest.config.ts`) and uploads
the coverage report as a 7-day artifact; a threshold miss fails the
job. Thresholds are **lines, per directory**, set from the measured
baseline of 2026-12-25 and floored:

| Scope | Measured baseline (2026-12-25, re-measured at Task 8) | Threshold |
|---|---|---|
| `src/sim/**` | 95.48% | 95% |
| `src/ui/**` | 20.73% | 20% |
| `src/render/**` | 50.76% | 46% |

Rationale: `src/sim/` is the pure, DOM-free core the whole design
mandates headless testing for, so its bar is near-total and the
fuzz/B-matrix/determinism suites hold it there. `src/ui/` and
`src/render/` are exercised mainly through the browser suites
(E2E, keyboard, visual), which Vitest coverage does not see, so
their headless floors only guard against silent regression of the
unit-tested seams (geometry, budgets, debug readout).

Rules: thresholds **ratchet only upward** — raise a floor only
after measuring the new baseline on a green tree, and never set a
threshold the current tree fails. Re-measure with
`npm test -- --coverage` and record the new baseline here and in
the `vitest.config.ts` comment in the same change.

## Perf smoke budgets and security/config gates (in `npm test`)

Two suites run headlessly inside `npm test` (CI `verify` job) and
need no GPU or browser:

- `src/render/__tests__/budgets.test.ts` asserts the budgets CI can
  actually run: distinct cached gear geometries equal the distinct
  `(type, teeth, module)` variants used, per-part draw-call
  estimates stay within the stated cap, shadow maps stay disabled,
  and the overlay is a single 2D canvas layer. See
  `docs/qa/launch-checklist.md` for the numbers.
- `tests/security-config.test.ts` asserts the deployed-config
  contract: the exact CSP header value, immutable asset caching
  with HTML excluded, no `innerHTML`-family sinks in `src/`,
  `rel="noopener"` on external links, no secrets/env files tracked,
  and no `?debug=1` markers in production build output.

## Manual gates (not automated, by design)

Automation covers everything headless or browser-drivable. These
gates stay manual and are recorded in
`docs/qa/launch-checklist.md`:

- **Frame-time p95 < 16.7 ms at REAL speed on reference-class
  integrated-GPU / M-series-class hardware**, measured via the
  dev-build `?debug=1` readout. CI runners and SwiftShader software
  rendering are not representative hardware (the SwiftShader reading
  in the launch checklist was 33.4 ms p95 — an environment limit,
  not an acceptance result), so no CI number is ever a perf pass.
- **User test protocol**: 3 of 4 first-time testers, unmoderated
  and remote, mesh the barrel to the centre wheel within 3 minutes
  using only in-app captions; fewer than 3 of 4 is a spec iteration
  note, not tester blame. Protocol:
  `docs/qa/user-test-protocol.md`.
- **Screenshot legibility by eye** at the Vercel per-PR previews
  (the acceptance environment): the visual baselines catch pixel
  drift, but a human still judges whether teeth and pallet stones
  read well. Previews are the arbiter when block-size rules
  conflict, per the design spec.
- **Copy conformance**: all app copy is transcribed exactly from
  `docs/superpowers/specs/2026-12-25-timepiece-copy.md` (calm
  sentence case, no ALL-CAPS app copy), enforced by the
  `validate:content` gate and the PR template checklist — never
  paraphrased in code or tests.

## Accessibility automation

`tests/a11y/axe.spec.ts` runs the pinned axe-core (injected from the
lockfile copy) against `/`, `/learn`, `/learn/parts/pallet-fork/`,
`/learn/types/`, `/learn/types/atomic-clocks/`, and
`/simulator` in both the empty-plate and example-loaded states, and
fails on any serious or critical violation (WCAG 2.2 AA target).
`tests/e2e/keyboard.spec.ts` covers the keyboard-only path the mouse
cannot reach: Tab to a tray item → Enter places it at plate centre →
arrow keys nudge it into mesh → Space plays/pauses, plus the
`aria-live="polite"` captions region and the `:focus-visible` ring on
transport buttons. Both run in the CI `a11y` job.

Accepted-risk findings: none outstanding at introduction — the audited
pages report zero axe violations at every impact level. Revisit when
a new page or shell region lands; if a moderate/minor finding is
deliberately accepted, record it here with rationale instead of
silencing the rule in the spec.

## Visual regression baselines

Baselines live in `tests/visual/__snapshots__/` (flat PNGs, committed
to git) and are written by `tests/visual/simulator.spec.ts`:

- `example-train-default.png` — example train at the simulator's
  default framing, paused.
- `escapement-max-zoom.png` — escapement close-up where the escape
  wheel fills the stage (camera endpoint in the design spec, "zoom:
  whole plate → escapement fills screen"); the 15 club teeth, ruby
  pallet stones and fork must be legible in the frame.
- `landing-desktop.png` — landing page at 1440×900.
- `learn-part-pallet-fork.png` — Learn part page at 1440×900.
- `types-hub.png` — Learn types hub at 1440×900.
- `types-sundials.png` — sundials type page (photo layout) at 1440×900.

Comparison tolerance is `maxDiffPixelRatio: 0.001` (≤0.1% of pixels)
with CSS animations disabled; the visual project emulates
`prefers-reduced-motion` and simulator shots wait for the transient
example-train caption to expire, so frames are deterministic. In the
escapement shot the wheel-zoom is anchored from a saturated min-zoom
clamp plus a fixed wheel-in delta, so the framing does not depend on
boot-time stage size.

### Updating baselines (reviewed change, never automatic)

1. Run `npx playwright test tests/visual --update-snapshots`.
2. Inspect every changed PNG by eye. Reject mush or implausible
   renders (unreadable teeth, missing parts, wrong framing) — fix the
   app or the shot setup instead of committing a bad baseline.
3. Re-run `npm run test:visual` twice and confirm both runs are
   green (idempotent) with no baseline changes on the second run.
4. Commit the PNG changes in the same PR as the rendering change,
   with the before/after reason in the PR description.

CI never updates baselines: the `visual` job only compares against
the committed PNGs and uploads the Playwright `test-results/`
artifacts (expected/actual/diff images) on failure. A baseline
update is therefore always a reviewed, human-committed PR change.
Baselines are Linux-rendered; the CI job installs
`fonts-liberation` so DOM text renders with the same sans the
baselines were captured with.
