# Test strategy

How the suites fit together, where each runs, and how the visual
baselines are maintained. Extended by the docs task; the visual
baseline procedure below is the contract from the visual-regression
task.

## Suites

| Suite | Command | Runs where |
|---|---|---|
| Content gate | `npm run validate:content` | CI `verify` job |
| Headless unit/property (Vitest) | `npm test` | CI `verify` job (with coverage) |
| Browser flows (Playwright `e2e` project) | `npm run test:e2e` | CI `e2e` job, against `astro preview` |
| Visual regression (Playwright `visual` project) | `npm run test:visual` | CI `visual` job, against `astro preview` |
| Accessibility (Playwright `a11y` project: axe-core + keyboard flows) | `npm run test:a11y` (+ `tests/e2e/keyboard.spec.ts` in the `e2e` project) | CI `a11y` job, against `astro preview` |
| Dependency audit (informational) | `npm audit --audit-level=high` | CI `audit` job (`continue-on-error` while the transitive domutils advisories clear) |

All browser suites use the pinned Chromium from the lockfile
(`npm ci`, then `npx playwright install --with-deps chromium`) at the
spec's named 1440×900 viewport with SwiftShader software WebGL.
SwiftShader is **not** reference GPU hardware: the frame-time p95
perf gate stays manual on reference-class hardware per
`docs/qa/launch-checklist.md`, and no CI job asserts it.

## Accessibility automation

`tests/a11y/axe.spec.ts` runs the pinned axe-core (injected from the
lockfile copy) against `/`, `/learn`, `/learn/parts/pallet-fork/`, and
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
