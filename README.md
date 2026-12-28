# Clockwork

**Live site:** https://clockwork.williamgalvin.me

A quiet, hands-on way to build a watch movement in the browser: place the
parts, mesh the gears, and watch the escapement cut time at your own pace.
The site is fully static — a prerendered landing and Learn pages, plus the
sandbox at `/sandbox` (also served at `/simulator`). Your build lives in this tab; nothing is
uploaded anywhere.

## Run it locally

```sh
npm ci
npm run validate:content
npm test
npm run build
npx astro check
```

`npm run dev` starts the local development server. `npm test` rebuilds the
site and runs the headless and build-output suites.

## How it is built

- **Site:** Astro + TypeScript, prerendered static pages (landing, Learn,
  timeline, 404) plus one sandbox page at `/sandbox` (aliased at
  `/simulator`) that lazily loads the Three.js chunk. No backend,
  accounts, or analytics.
- **Simulation core:** pure TypeScript in `src/sim/` (mesh-graph solver
  with exact-rational ratios seeded backwards from the escapement,
  phase-driven escapement kinematics, session edits with undo). It has
  no Three.js or DOM imports, so it is tested headlessly.
- **Renderer:** procedural gear/fork/balance geometry from the same part
  parameters the physics uses, rendered top-down and forced through a
  low-resolution pixelation pass to match the demo look.
- **Content:** part data in `src/data/parts.ts` is the single source for
  numbers; Learn prose and captions come from the content files under
  `src/content/parts/`, generated into a captions-only JSON for the
  simulator. All copy is specified in
  `docs/superpowers/specs/2026-12-25-timepiece-copy.md` — change it there
  first, then in code.

## Testing and CI

- `npm test` — headless core, solver fuzz/property invariants,
  session/B-matrix, determinism probe, captions, build-output,
  responsive, render-budget and Vercel/security-config suites. CI
  runs it as `npm test -- --coverage` with per-directory line
  thresholds (`src/sim/**`, `src/ui/**`, `src/render/**`) that
  ratchet only upward from the measured baseline.
- `npm run test:e2e` / `npm run test:visual` / `npm run test:a11y` —
  Playwright against `astro preview`: critical user flows, visual
  regression against committed baselines, and axe-core accessibility
  checks (the CI `a11y` job also runs the keyboard-flow spec).
- `npm run validate:content` — content and copy gates (slug parity,
  sourced history items, Tier-1 length, no ALL-CAPS app copy).
- CI (`.github/workflows/ci.yml`) runs five jobs on every pull
  request and push to `main`: `verify` (validate → check → test with
  coverage → build), `e2e`, `visual`, `a11y`, and an informational
  dependency-audit job. Dependabot proposes weekly npm/Actions
  updates.
- The suite map — what runs where, measured runtimes, coverage
  rationale, how to update visual baselines, and the manual gates
  automation cannot cover — is `docs/qa/test-strategy.md`. Build-out
  history: `docs/superpowers/plans/2026-12-25-test-suite-ci-docs.md`.

See `CONTRIBUTING.md` for the development loop and copy rules, and
`SECURITY.md` for the (small) security surface.

## Production on Vercel

Production project config, recorded for the person who links the project:

- **Git integration:** connect the GitHub repository to a Vercel project so
  every pull request gets a preview deployment. Previews are the acceptance
  environment for the screenshot and legibility checks.
- **Production branch:** `main`. Only `main` deploys to production.
- **Preview Deployment Protection:** off for previews, so testers can open
  a preview link without a Vercel seat. Turning it on would lock testers
  out, so the setting is stated here rather than left implicit. If the team
  later turns it on, testers need a bypass link or a seat — record that
  change here when it happens.
- **First deployment sequencing:** the first deployment of a new Vercel
  project is a production deployment regardless of branch. So link the
  project from `main` only once `main` is ready to be production, and make
  the first linked deploy deliberately. Preview deployments follow from
  pull requests after that.
- **Status at beta 1.0 (2026-12-28):** the repository is on GitHub and
  `develop` is the integration branch. The Vercel project `clockwork`
  (williammgalvin-projects) is linked from the developer's checkout.
  `develop` has now been merged into `main` (whose history was
  unrelated: it previously held only this README) and pushed, making
  the first deployment from `main` the production deployment, as
  noted above. Previews follow from pull requests, and merges to
  `develop` do not deploy.
- **Domain:** `clockwork.williamgalvin.me`, held in the single config
  constant in `site.config.ts` (`SITE_DOMAIN`). Canonical and Open Graph
  URLs are built from it; internal links in the site stay relative.
- **Static only:** no functions, database, accounts, or analytics in v1,
  and no environment variables are needed.

`vercel.json` carries the rest of the contract: `cleanUrls`, no trailing
slash, `Content-Security-Policy: default-src 'self'`, immutable caching for
hashed `/_astro/`, `/assets/` and `/fonts/` files, and validating caching
for HTML.

## Checks that guard this config

`tests/vercel.test.ts` asserts, on every `npm test`:

- the CSP header, clean URLs, and cache headers in `vercel.json`;
- that `src/` has no `innerHTML` sinks for parameters — URL parameters and
  instance names are rendered as text only, never as HTML (also a review
  item in the pull request template);
- that internal links in the built Learn pages are relative, and that the
  only external links are history source links carrying `rel="noopener"`;
- that this README keeps recording the production settings above;
- that `site.config.ts` holds `clockwork.williamgalvin.me` as the single
  domain source.

## Licence

MIT — see `LICENSE`. The pixel display font in `public/fonts/` is under
the SIL Open Font License (`public/fonts/OFL.txt`), which governs the
font only.

## User testing

Before launch, run `docs/qa/user-test-protocol.md`: 3 of 4 first-time
testers, unmoderated and remote, mesh the barrel to the centre wheel within
3 minutes using only the in-app captions. If fewer than 3 of 4 succeed,
that is a spec iteration note, not tester blame.
