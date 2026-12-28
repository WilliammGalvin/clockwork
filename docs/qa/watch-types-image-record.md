# Watch types by function: image licence and verification record

Every accepted image below was verified by reading its Wikimedia Commons
file page (author, exact licence name and licence URL, native resolution)
or by reusing an already-verified derivative from the timepieces/models
records, and then visually checked as a derivative. No brand press or
marketing image was used.

Derivatives are ≤1200px on the long edge (most 900px) under
`public/assets/watch-types/<slug>.webp`.

## Summary

| Slug | Result | Licence |
| --- | --- | --- |
| dive-watches | Pass with later-model caption (substituted, see below) | CC BY-SA 4.0 |
| gmt | Pass with later-model caption | CC BY 2.0 |
| chronographs | Pass (reused timepieces derivative) | CC BY-SA 2.0 |
| pilot-field | Pass with uploader-dating caption | CC BY-SA 3.0 |
| reversible | Pass with later-model caption (reused timepieces derivative) | CC BY-SA 4.0 |

## dive-watches

- Plan candidate: `File:Rolex Submariner diving watch.jpg` (foeoc kannilc,
  CC BY 2.0, 1024×768). **Rejected on visual check:** a stock-site
  watermark ("nipic.com/tonghua2009") is burned into the frame.
- Substitute: the verified models derivative
  `public/assets/models/rolex/submariner.webp`, copied to
  `public/assets/watch-types/dive-watches.webp` (900×1200).
  Source file page: https://commons.wikimedia.org/wiki/File:Rolex_Submariner_ref._14060M%2C_met%C3%A0_anni_2000.jpg
  (Clyde94, CC BY-SA 4.0; see the models image record for its verification).
- What the photo actually shows: a Submariner ref. 14060M without a date
  window, black dial and bezel, on a steel bracelet, on a patterned cloth.
- Caption discipline: a mid-2000s watch showing the type, not a 1953 original.

## gmt

- Accepted file page: https://commons.wikimedia.org/wiki/File:Rolex_GMT_Master_II_(4657617812).jpg
- Author / credit: Håkan Dahlström
- Licence: CC BY 2.0, https://creativecommons.org/licenses/by/2.0
- Native resolution: 3290×3290 (Commons API imageinfo, verified 2026-12-28)
- What the photo actually shows: a front-on black-dial GMT-Master II with a
  black 24-hour bezel and steel bracelet on white; the bracelet is cropped
  top and bottom and the dial fills the frame.
- Subject verdict: Pass as a later model showing the type. The file page
  states no reference; the caption does not invent one.
- Rejected during research (plan section 4.2): a 1200×1200 CC0 file whose
  own description calls it a high-quality replica. Never use it.
- Derivative: `public/assets/watch-types/gmt.webp` (900×900).

## chronographs

- Reused verified derivative `public/assets/timepieces/omega-speedmaster.webp`
  (Shane Lin, CC BY-SA 2.0, 1792×2400 original; see
  `docs/qa/timepieces-image-record.md`), copied to
  `public/assets/watch-types/chronographs.webp` (896×1200).
- Caption discipline carried over: an Apollo-era ref. 145.012-67, not
  Aldrin's own watch.

## pilot-field

- Accepted file page: https://commons.wikimedia.org/wiki/File:Waltham_Type_A-11_Hack_Navigational,_1942.jpg
- Author / credit: Waltham International SA
- Licence: CC BY-SA 3.0, https://creativecommons.org/licenses/by-sa/3.0
- Native resolution: 2857×4294 (Commons API imageinfo, verified 2026-12-28)
- What the photo actually shows: a Waltham Type A-11 Hack Navigational with
  a black dial, large luminous numerals, subsidiary seconds at 6 and a
  fabric strap. The "1942" dating rests on the uploader/title only.
- Caption discipline: "described by the uploader as a 1942 example"; a U.S.
  navigational (hack) watch, not a German B-Muster.
- Derivative: `public/assets/watch-types/pilot-field.webp` (900×1352).

## reversible

- Reused verified derivative `public/assets/timepieces/jaeger-lecoultre-reverso.webp`
  (Clyde94, CC BY-SA 4.0, 1726×2475 original; see
  `docs/qa/timepieces-image-record.md`), copied to
  `public/assets/watch-types/reversible.webp` (836×1200).
- Caption discipline carried over: a later 2000s model, not a 1931 original.
