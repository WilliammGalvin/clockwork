# Learn two-paths screenshot sweep (2026-12-27)

Mobile (390x844) viewport screenshots captured with a temporary Playwright
probe spec against `astro preview` (deleted after capture; PNGs not committed).
All six pages eyeballed: no horizontal overflow (`scrollWidth <= innerWidth`
asserted in the probe), hub choice visible in the first screen with the
reference card heading peeking below it, power-flow strip wraps cleanly with
current/done states marked in text, step headings and intros readable.

| File | sha256 |
|---|---|
| learn.png | 93ad48356e1a3c3fe2ad67a8a7181a44aae4bbe356c3de9ece99fac6e9b02303 |
| guided-index.png | 7af9f6676c0c9475016bc5c8e22b075a1e2ae854371ac99c14d395a04d743146 |
| guided-overview.png | c5c282255e97642d1d687ead34088ba0d33c8f34bc5471a45765bcdfcc2099ca |
| guided-centre.png | 43d0aaa738828a02a1e0bb5e46a32718f25b0b2b2cf0189654b04a81b9c33f65 |
| guided-hands.png | eb4a3ea0a76ef54022b73f542bca2351785ce99bcb6f2bf329424dffea273901 |
| part-pallet.png | 8966c00d192805bd46db26732d1c33719fe6c365dce3d9736bc806cfd55fc120 |

Desktop (1440x900) coverage is the committed visual baselines:
`learn-hub.png`, `guided-index.png`, `guided-step-centre.png`,
`learn-part-pallet-fork.png` (regenerated for the guided cross-link line).
