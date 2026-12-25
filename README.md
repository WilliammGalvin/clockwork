# Timepiece simulator

A quiet, hands-on way to build a watch movement in the browser: place the
parts, mesh the gears, and watch the escapement cut time at your own pace.
The site is fully static — a prerendered landing and Learn pages, plus the
simulator at `/simulator`. Your build lives in this tab; nothing is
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
- **Status at Task 13:** not yet deployed. This checkout has no GitHub
  remote and no linked Vercel project, so there is no production or preview
  URL to record yet. This is the previews-only position until a human links
  the repository: when Git integration is connected, the first deployment
  from `main` becomes production, as noted above.
- **Domain:** `<custom-domain-TBD>` remains in the single config constant
  in `site.config.ts` (`SITE_DOMAIN`) until a human buys a domain. Until
  then the `*.vercel.app` address is production and all links in the site
  stay relative.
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
- that `site.config.ts` still holds `<custom-domain-TBD>` until a domain
  is chosen.

## User testing

Before launch, run `docs/qa/user-test-protocol.md`: 3 of 4 first-time
testers, unmoderated and remote, mesh the barrel to the centre wheel within
3 minutes using only the in-app captions. If fewer than 3 of 4 succeed,
that is a spec iteration note, not tester blame.
