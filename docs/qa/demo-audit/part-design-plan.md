# Demo part audit & design plan

> How to regenerate these assets with identical quality/colours:
> see `ASSET-GENERATION-RECORD.md` (+ `asset-manifest.json`) in this folder.

Sources audited frame-by-frame (1 fps + close-ups, `docs/qa/demo-audit/frames/`,
contact sheets `contact-ap.jpg` / `contact-omega.jpg`):

- `demos/ap_demo.mp4` (30.1 s, 720×1280) — Audemars Piguet Royal Oak vs
  sledgehammer; movement cal. 2125 (on-screen text at 0:14).
- `demos/demo_omega.mp4` (21.4 s, 720×1280) — Omega Speedmaster Moonwatch,
  cal. 3861 (on-screen text at 0:02).

External references consulted (2026-12-25):

- AP Chronicles / audemarspiguet.com — Royal Oak: octagonal bezel with eight
  hexagonal screws, Tapisserie (T21) dial, integrated bracelet, tonneau case.
- Hodinkee + SJX reviews of the cal. 3861 Speedmaster; CaliberCorner cal. 3861
  (27 mm hand-wound, co-axial escapement, cam-operated lateral-clutch
  chronograph, silicon hairspring, 27 jewels, 50 h reserve); Omega product page
  (free-sprung balance, silicon balance spring, Geneva-wave bridges).
- Time+Tide / Monochrome movement-anatomy articles (pallet stones, guard pin,
  banking pins, balance roller/safety roller, bridges vs cocks, chatons).

Skills consulted via `npx skills find` (find-skills skill): threejs-3d-generator
(7K installs), threejs-fundamentals/geometry/asset-pipeline (cloudai-x, 28–50K).
None installed (per skill rules, install requires confirmation); the existing
procedural Three.js pipeline in `src/render/geometry.ts` already covers the
technique, so assets were built natively there instead of adding a dependency.

## Approach taken

All parts are procedural Three.js assets in local mm space, centred on the
arbor, extruded +z — the same conventions as `src/render/geometry.ts`.
Reusable library: **`src/render/part-assets.ts`** — `PART_ASSETS` registry,
`buildPartAsset(id) -> AssetComponent[]` (≤5 material-family components per
part, matching the simulator's draw-call cap), `assetBoundingRadius()`.
Canonical parts reuse the exact teeth/radii of `src/data/parts.ts` so they
mesh at true centre distances. Enhancements were also folded into
`geometry.ts` (used directly by the simulator, same draw-call counts):
tapered wheel crossings, balance-rim timing screws, sculpted finger bridge,
and a tube hairspring with Breguet overcoil replacing the 1 px line
(`buildHairspringGeometry`, now used by `renderer.ts`).
Saved GLB exports for every asset: `public/assets/parts/<id>.glb`.
Screenshots: `docs/qa/demo-audit/parts/<id>.png` (900×900), produced by
`scripts/audit-parts/shoot.mjs` against the Vite gallery
(`scripts/audit-parts/gallery.html`); review sheets `review-*.jpg`.

## Per-part plan

Legend — Asset id · demo timestamp · construction · current status.

### Power & going train

1. **Mainplate** — AP 0:03, Omega 0:03–0:07. Large rhodium disc everything
   pivots in; perlage circular-grain recesses (AP close-up 0:12), Geneva-wave
   striping on Omega bridges hides much of it. Asset `mainplate-and-jewels`:
   disc + perlage recess rings + 7 gold chatons with ruby pivots + perimeter
   screws. Status: done (simulator keeps its static plate disc; asset is the
   reusable close-up version).
2. **Mainspring barrel** — AP 0:07 (dark drum, "STORES THE POWER"), Omega
   0:04 (gold drum). Toothed drum whose great wheel (canonical 84T) drives the
   centre pinion; closed lid with three screws and a square-holed arbor.
   Asset `mainspring-barrel`: great wheel + lid drum above the teeth plane +
   lid screws + square inset + arbor. Review fix applied: lid moved above
   the gear face (first render hid it under the solid great wheel).
3. **Ratchet wheel** — Omega 0:04 gold winding discs (partially obscured).
   Asset `ratchet-wheel`: 36T saw teeth, bore, three blued screws. *Gap: only
   glimpsed; crown wheel/click spring not separately visible — not modelled.*
4. **Centre / third / fourth wheels** — AP 0:04, Omega train close-ups.
   Brass wheels (80T/60T/120T canonical) with 5 tapered crossings, blued
   leaf pinions (12/10/8-leaf) one plane below, shared arbor + gold collet.
   Assets `centre-wheel`, `third-wheel`, `fourth-wheel`. Review fix: first
   render wrongly used the steel club profile for all wheels; now brass
   plain profile, spokes per `gearRenderOptions`.
5. **Self-winding rotor** — AP 0:07, 0:10 ("GOLD ROTOR — 21K GOLD WEIGHT").
   Semicircular steel sector plate, engraved arc lines, 3 blued screws,
   heavy gold segment on the curved rim. Asset `rotor`. Omega cal. 3861 is
   hand-wound, so no rotor there (case-back shot at 0:19 confirms).

### Escapement & regulating organ

6. **Escape wheel (Swiss club)** — AP 0:05, labelled close-up 0:12 (black
   spiky wheel against pink stones). 15T canonical club teeth leaning ahead,
   4 crossings, 10-leaf pinion below. Asset `escape-wheel`.
7. **Pallet fork (Swiss lever)** — AP 0:08, 0:12. Arbor boss, arms to the
   ±30° ruby stones, tail lever, fork horns/slot, guard pin, banking pins —
   exact `forkStoneLayout()` geometry. Asset `pallet-fork`.
8. **Co-axial escape wheel** — Omega 0:05 ("CO-AXIAL — LESS FRICTION").
   Daniels stepped "castle" teeth (flat impulse face + radial step), 20T,
   4 crossings, pinion below. Asset `coaxial-escape-wheel`. *Gap: teeth are
   unresolved at demo resolution; 20T and stepped profile follow cal. 3861
   references, not a counted measurement.*
9. **Co-axial pallet fork** — Omega 0:05–0:08 (glimpsed under the cock).
   Twin-fork lever separating locking (upper) and impulse (lower) action.
   Asset `coaxial-pallet-fork`. *Gap: construction inferred from the
   co-axial principle; the demo never isolates it.*
10. **Balance wheel** — AP 0:09 ("6 BEATS PER SECOND"), Omega 0:08.
    Gilded rim, 3 crossings, hub, 4 rim timing screws (added in review),
    impulse roller + ruby jewel, safety roller. Asset `balance-wheel`;
    simulator geometry in `geometry.ts` gained the timing screws.
11. **Hairspring** — Omega 0:08 blue spiral close-up. Flat spiral tube with
    raised Breguet overcoil + collet + stud. Asset `hairspring`; simulator
    now renders `buildHairspringGeometry()` instead of a line (same count).
12. **Bridges & cocks** — AP train bridge 0:08; Omega sculpted bridges
    0:10–0:13 (Geneva waves, chatons, blued screws). Asset
    `bridges-and-cocks`: sculpted tapered finger bridge (new
    `buildBridgeGeometry` silhouette) + gold chatons + ruby endstones +
    slotted screws.

### Chronograph (Omega only)

13. **Chronograph wheel** — labelled 0:14. Large gold 72T wheel, 5 crossings.
    Asset `chronograph-wheel`.
14. **Clutch wheel** — labelled 0:14; START/STOP mesh sequence 0:14–0:15.
    Lateral-clutch wheel sliding into mesh. Asset `clutch-wheel`.
    *Note: cal. 3861 is cam-actuated lateral clutch (references), matching
    the demo's "CAM + HAMMER" caption — no column wheel is modelled.*
15. **Heart cam** — 0:11. True heart-profile reset cam on the chrono arbor.
    Asset `heart-cam`. Review fix: first polar-form attempt read as a plain
    disc; replaced with the parametric heart curve. *Gap: cam phase/orientation
    at zero unresolved in footage.*
16. **Hammer** — 0:11. Pivot boss, beak engaging the heart cam, striker head,
    spring tail. Asset `hammer`. *Gap: operating lever/return spring that
    drives it from the pushers is only glimpsed — folded into the tail here.*

### Dial side & exterior

17. **Dial (AP)** — 0:15 ("WAFFLE PATTERN"), 0:16. Dark-blue tapisserie
    relief rings, applied batons (double at 12 in review fix), date frame at
    3, minute track. Asset `dial`. *Gap: AP logo/text intentionally not
    reproduced (trademark); date numeral omitted.*
18. **Dial (Omega chronograph)** — 0:00, 0:16–0:18. Matte black, 3 recessed
    subdials (running seconds 9, 30-min 3, 12-h 6), batons, minute track.
    Asset `dial-chronograph`. *Gap: subdial numerals/OMEGA text omitted.*
19. **Hands** — AP 0:16, Omega 0:17. Dauphine hour/minute, needle seconds
    with round counterweight, gold boss; posed 10:10:30 in the asset so the
    set reads (review fix: unposed hands stacked into one needle).
    Assets `hands`, `hands-chronograph`. *Gap: subdial hands not modelled.*
20. **Case — Royal Oak** — AP 0:16 ("ONE SOLID PIECE OF STEEL"). Octagonal
    tonneau body, integrated bracelet shoulders. Asset `case-royal-oak`.
    Review fix: corner spikes replaced by top/bottom lug pairs.
21. **Case — Speedmaster** — Omega 0:00, 0:17–0:19. Round case, twisted
    splayed lugs. Asset `case-speedmaster`. Review fix: tangential lug
    spikes corrected to splayed pairs.
22. **Bezel — octagonal** — AP 0:17, screws driven 0:18–0:20 ("SCREW 2/8 …
    8/8"). Brushed octagon ring + 8 hexagonal gold screws at the vertices.
    Asset `bezel-octagonal`.
23. **Bezel — tachymeter** — Omega 0:18. Steel ring, black insert, tick
    marks, 12-o'clock triangle dot. Asset `bezel-tachymeter`. *Gap:
    tachymeter numerals omitted.*
24. **Screws** — throughout (bridge, plate, bezel screws driven by hand).
    Asset `screw`: domed pan head + straight slot, steel/blued variants.
25. **Jewels & chatons** — pink/red pivot bearings in every close-up.
    Asset `jewel-chaton`: ruby in polished gold chaton.
26. **Crown & pushers** — Omega 0:17–0:19 side profile; never isolated in
    either demo. Assets `crown` (knurled + cap + stem), `pusher` (pump cap,
    collar, stem). *Gap: AP crown shape unresolved; generic construction.*
27. **Bracelet** — AP 0:20 integrated, Omega 0:00/0:19 three-link.
    Asset `bracelet`: brushed outer / polished centre links, tapering.
    *Gap: clasp and end-link articulation not shown in footage.*

## Review/refinement log (screenshot-driven)

- Centre/third/fourth wheels rendered as steel club wheels → fixed to brass
  plain profile with pinions (review-1).
- Barrel lid hidden beneath solid great wheel → lid raised above teeth
  plane; screws + square arbor hole now visible (review-1b).
- Wheel crossings read as fan blades → tapered arc holes, narrower hub
  land in `buildGearShape`.
- Hands stacked as one needle → posed 10:10:30 set; dial indices enlarged,
  correct double baton at 12.
- Heart cam read as a disc → true parametric heart outline.
- Case lugs spiked sideways → integrated/splayed lug pairs.
- Fork/hammer framed off-centre and small → gallery now frames by bounding
  box of the actual asset.

## Remaining gaps / assumptions

- Brand text/logos, dial numerals and tachymeter numbers are deliberately
  not reproduced in geometry (would need texture text, also trademarked).
- Co-axial escapement tooth/stone counts and the ratchet/winding train are
  inferred from external references; the footage does not resolve them.
- Crown, pushers, bracelet clasp and subdial hands are glimpsed or absent;
  modelled generically and flagged above.
- Simulator integration is intentionally conservative: canonical parts keep
  their pinned draw-call counts (≤5/part budgets unchanged); the richer
  multi-material assets are the reusable library for hero/gallery use, and
  the simulator already benefits from the tapered crossings, timing screws,
  sculpted bridge and tube hairspring.
