# Security

## Surface

The site is fully static: no accounts, no database, no analytics, no
server functions, and no persistence beyond the browser tab. Builds live
in memory only and are never uploaded. The main risks are therefore
supply-chain (npm dependencies), anything that renders untrusted text as
HTML, and misleading links.

## Defences already in place

- Content-Security-Policy `default-src 'self'` (see `vercel.json`).
- URL parameters and instance names are rendered as text only, never via
  `innerHTML`; `tests/vercel.test.ts` enforces this on every run.
- External history links all carry `rel="noopener"`.
- Dependencies are pinned by `package-lock.json`; CI installs with
  `npm ci`. Dependabot proposes weekly npm and Actions updates.
- `npm audit` runs in CI as an informational job (see the workflow for
  the current, recorded advisory exception).
- `.env*` files are gitignored and a `git ls-files` guard in
  `tests/security-config.test.ts` fails if env, key, or credential files
  are ever tracked; the same suite asserts the exact CSP/cache headers
  in `vercel.json` and that `?debug=1` readout markers are absent from
  the production build output.

## Reporting

Until a public repository exists, please report suspected vulnerabilities
privately to the maintainer rather than opening a public issue with
exploit details. Once the repository is public, use GitHub private
vulnerability reporting if enabled, otherwise open an issue containing
only a summary (no exploit payload) and await maintainer contact. Please
do not test against any production deployment beyond normal browsing.
