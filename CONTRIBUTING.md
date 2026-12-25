# Contributing

Thanks for helping with the timepiece simulator. This project is a calm,
hands-on horology learning site; please keep changes in that spirit.

## Development loop

```sh
npm ci
npm run dev          # local dev server
npm run validate:content   # copy/content gates (must pass)
npm test             # rebuilds the site, then runs every test suite
npx astro check      # type/template check
```

Run all four gates before opening a pull request — CI runs the same set.

## Testing

- Headless suites live next to the code (`src/**/__tests__/`) and in
  `tests/` (build-output, responsive, Vercel config). `npm test` is the
  whole local suite today.
- The full test-suite plan (property/fuzz solver tests, Playwright E2E,
  visual baselines, accessibility automation, coverage gates) is
  `docs/qa/test-strategy.md` once Task 8 lands; until then follow
  `docs/superpowers/plans/2026-12-25-test-suite-ci-docs.md`.
- Manual gates that automation cannot cover (GPU frame-time on reference
  hardware, the 3-of-4 user test) are recorded in
  `docs/qa/launch-checklist.md` and `docs/qa/user-test-protocol.md` —
  update them when you run them, with the date and commit.

## Copy rules (non-negotiable)

All app copy lives in `docs/superpowers/specs/2026-12-25-timepiece-copy.md`
and is transcribed, never paraphrased in code. If you change a word,
change it there first, then in code, then run `validate:content`.

- Sentence case everywhere, including labels. No ALL-CAPS headings.
- Calm register; full stops over exclamation marks (never in errors).
- British English (centre, neighbours, off-centre).
- Horizontal facts (dates, tooth counts, periods) must trace to the
  audit docs in `docs/superpowers/specs/` — do not invent numbers.

## Commits

Short imperative summaries, matching history style
(`add escapement kinematics and sim clock`). One task per commit where
practical; include test evidence in the PR description.

## Pull requests

Fill in the PR template checklist, including screenshots for any visual
change (previews are the acceptance environment) and a note that no
`innerHTML` sinks were introduced for URL parameters or instance names.
