# Changelog

## 1.0.0-beta.1 (2026-12-27)

First beta. The site is developed and verified locally and in CI;
production deployment is still pending (see README, Production on
Vercel).

### Added

- Simulator overhaul: accumulated shaft motion with ungated spin-down,
  machined plate and deeper materials, 0.85x pixelation base with MSAA,
  hands that seat coaxially on centre and fourth arbors, balance flick
  phase continuity, and a lit power path in the overlay.
- Learn now offers two paths: a guided walk through a complete movement
  at `/learn/guided/` (14 steps with recall prompts and simulator
  practice per step) alongside the grouped part reference.
- Learn hub lists every way to learn up front: guided path, part
  reference, timeline, types of timekeeping device, notable timepieces,
  and standards and certifications.
- Timeline as its own sourced content collection with diagrams and
  part cross-links.
- Types of timekeeping device pages, organised by regulator.
- Notable timepieces pages with credited images and sources.
- Standards and certifications page (ISO 6425, ISO 22810, COSC,
  Swiss Made).
- Post-merge coherence audit (`docs/qa/post-merge-audit-2026-12-27.md`).

### Changed

- Landing hero rebranded around Horology and learning watches.
- Site copy simplified throughout: em dashes removed, filler cut,
  sentences shortened. Copy spec amended to match.
- Simulator graphics sharpened (pixelation base raised over successive
  passes, legibility over chunk).

### Known issues

- Visual baselines fail in the CI rendering environment on all pages;
  local visual suites pass (see launch checklist).
- Frame-time p95 on reference hardware and the 3-of-4 user test remain
  manual gates before a full launch.
