# UI/UX Audit — Two-Cycle Audit and Fix

Date: 2026-12-25
Status: Approved by partner (global skill install; polish freely)

## Intent

A full UI/UX audit of Clockwork (Astro static site: landing, Learn/timeline,
404, and the Three.js simulator at `/simulator`), using both:

- `nextlevelbuilder/ui-ux-pro-max-skill@ui-ux-pro-max` (533.6K installs)
- `pbakaus/impeccable@impeccable` (510.9K installs)

installed globally (`-g`), followed by fixes, in two complete cycles:
Cycle 1 = audit → fix → verify; Cycle 2 = re-audit the fixed UI → fix
residuals/new issues → verify again.

## Goals

- Scored, evidence-backed findings across: visual hierarchy, typography,
  colour/contrast, spacing/layout, motion, simulator usability
  (tray, inspector, transport, onboarding, captions, help), responsive
  behaviour, and accessibility (keyboard, focus, ARIA, targets).
- Fixes applied in place; polish freely where the two skills'
  guidance supports improvement, not only where a defect is proven.
- Each cycle ends verified: build, existing test suites, a11y, and
  fresh screenshots compared against the prior cycle.

## Non-goals / anti-goals

- No simulation-core (`src/sim/**`) behaviour changes, no content/copy
  rewrites beyond what a UX fix strictly requires (copy source of truth:
  `docs/superpowers/specs/2026-12-25-timepiece-copy.md`).
- No new pages, frameworks, or dependencies.
- Anti-goal: fixes that break visual baselines, coverage thresholds, or
  the pixel/demo aesthetic without updating baselines deliberately.

## Constraints

- Static Astro + TypeScript + Three.js; no backend/analytics.
- Existing gates must stay green or be deliberately updated:
  `npm test`, `npm run check`, `validate:content`, e2e/visual/a11y
  Playwright suites (baselines updated only for intended changes).
- Skills installed globally only; repo stays clean of skill files.

## Approaches considered

1. **Two-cycle audit-fix-verify with both skills (chosen).** As above.
   Trades time for a checked second pass; catches regressions the
   first fix pass introduces.
2. Single audit + fix pass. Faster, but no re-audit of the result.
3. Report-only. Rejected by partner (chose "polish freely").

## Parts decided by partner

- Install scope: global (`-g`).
- Aggressiveness: polish freely within the existing aesthetic.

## Left to builder

- Exact findings, severities, and fix list per cycle (produced by the
  audit, recorded in the plan/report).
- Whether to use subagents for parallel audit slices (by surface).
- Screenshot/viewport set for verification.
