## What changed

## Checks

- [ ] `npm run validate:content`, `npm test`, `npm run build`, and `npx astro check` pass.
- [ ] Test evidence recorded in this PR: exact commands run with pass/fail counts (including `npm test -- --coverage` when coverage thresholds are touched, and its measured baseline if a threshold changes).
- [ ] Browser suites run as applicable: `npm run test:e2e`, `npm run test:visual`, `npm run test:a11y` — or state why not.
- [ ] Screenshots attached for any visual change (per-PR preview is the acceptance environment); visual baseline updates are reviewed in this PR, never auto-committed from CI.
- [ ] Manual gates affected by this change were re-run or explicitly noted as outstanding (reference-hardware perf, user test — see `docs/qa/test-strategy.md`).
- [ ] No `innerHTML` sinks for URL parameters or instance names — params and names are rendered as text only.
- [ ] Any new app copy is calm sentence case from `docs/superpowers/specs/2026-12-25-timepiece-copy.md`, transcribed exactly, with no ALL-CAPS headings.
- [ ] Internal links are relative; external source links carry `rel="noopener"`.
