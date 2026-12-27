# Notable timepieces: image licence and verification record

Task 3 of `docs/superpowers/plans/2026-12-27-notable-timepieces.md`. Every
accepted image below was verified by reading its actual Wikimedia Commons
file page (author, exact licence name and licence URL, native resolution)
and then visually checked as a derivative. No brand press or marketing image
was used. No rights-reserved image was downloaded to fill a gap.

Derivatives were made with ffmpeg from the downloaded originals, scaled so
the long edge is at most 1200px, and are all under the 250KB target. The
repo copy of each derivative is the only image file committed; originals
stayed outside the repo.

## Summary

| Slug | Result | Licence |
| --- | --- | --- |
| harrison-h4 | Pass | CC BY-SA 4.0 |
| breguet-tourbillon | Pass (1801 patent drawing, not a photograph) | Public domain |
| cartier-santos | Pass with later-model caption (see entry) | CC0 |
| rolex-oyster | Pass | CC BY-SA 4.0 |
| jaeger-lecoultre-reverso | Pass with later-model caption (see entry) | CC BY-SA 4.0 |
| longines-hour-angle | Pass (museum example) | CC BY-SA 2.0 France |
| omega-speedmaster | Pass (Apollo-era example, not Aldrin's own watch) | CC BY-SA 2.0 |
| seiko-quartz-astron-35sq | Pass | CC BY-SA 4.0 |

No entry is left unfilled. Two entries (Santos and Reverso) are usable only
with the later-model caption stated in their sections, and that wording must
carry into the `alt` text and `figcaption` when the frontmatter is filled in.

## harrison-h4

- Accepted file page: https://commons.wikimedia.org/wiki/File:H4_timekeeper.jpg
- Author / credit: Jordiferrer
- Licence: Creative Commons Attribution-Share Alike 4.0 International
  (CC BY-SA 4.0), https://creativecommons.org/licenses/by-sa/4.0
- Native resolution: 2592 x 1944 px
- What the photo actually shows: H4 on display at the Royal Observatory,
  Greenwich (file page description). The white Roman-numeral dial in its
  silver case is at right and fills much of the frame height; the gilt
  movement, removed for display, is at left.
- Subject verdict: Pass. This is H4 itself, not a replica.
- Suggested alt: "John Harrison's H4 marine timekeeper on display at
  Greenwich, white Roman numeral dial in its silver case beside the gilt
  movement"
- Derivative: `public/assets/timepieces/harrison-h4.webp`
  (1200 x 900 px, 62088 bytes)

## breguet-tourbillon

- Accepted file page:
  https://commons.wikimedia.org/wiki/File:Tourbillon,_original_drawing,_Abraham-Louis_Breguet.jpg
- Author / credit: Abraham-Louis Breguet (1801 patent drawing)
- Licence: Public domain (PD-old; Commons Public Domain Mark 1.0),
  https://creativecommons.org/publicdomain/mark/1.0/
- Native resolution: 1800 x 2916 px
- What the image actually shows: Breguet's original hand-drawn patent
  plate for the tourbillon regulator, in elevation and plan, with his
  lettered key. It is a drawing, not a photograph of a watch.
- Subject verdict: Pass for the 1801 patent entry, provided the caption
  and alt call it the patent drawing. The file page lists a Tourneau blog
  page as the source of the reproduction; the drawing itself is public
  domain (Breguet died in 1823).
- Suggested alt: "Breguet's 1801 patent drawing of a tourbillon regulator,
  showing the rotating cage in elevation and plan"
- Derivative: `public/assets/timepieces/breguet-tourbillon.webp`
  (740 x 1200 px, 133822 bytes)

## cartier-santos

- Accepted file page:
  https://commons.wikimedia.org/wiki/File:Santos_de_Cartier_Galbee,_designed_by_Louis_Cartier,_1904_-_Design_Museum,_Kensington_-_London_-_DSC01585.jpg
- Author / credit: Daderot
- Licence: Creative Commons CC0 1.0 Universal Public Domain Dedication
  (CC0), https://creativecommons.org/publicdomain/zero/1.0/
- Native resolution: 3142 x 4539 px
- What the photo actually shows: A steel Santos de Cartier Galbee on a
  plain background at the Design Museum, London. The dial reads
  "AUTOMATIC" and shows a date aperture at 4, and the case and bracelet
  are the later Galbee form. The watch fills the frame and the full dial
  is visible.
- Subject verdict: Pass only as a later model. This is not a 1904
  original Santos. The caption must say it is a later Santos Galbee
  showing the 1904 design (square case, exposed bezel screws), not the
  1904 watch itself.
- Suggested alt: "A later Santos de Cartier Galbee automatic wristwatch
  with a white Roman numeral dial, date aperture and steel bracelet, in
  the square-case design of 1904"
- Derivative: `public/assets/timepieces/cartier-santos.webp`
  (830 x 1200 px, 25308 bytes)
- Checked and rejected for this entry: `File:Santos-Dumont and the
  wristwatch.jpg` (Lorenzo Tlacaelel, CC BY 2.0). It shows a bust of
  Santos-Dumont in Washington, D.C., not a watch, so it fails the subject
  and framing checks.

## rolex-oyster

- Accepted file page:
  https://commons.wikimedia.org/wiki/File:Rolex_Oyster_del_1926,_il_primo_orologio_impermeabile_della_storia.jpg
- Author / credit: Clyde94
- Licence: Creative Commons Attribution-Share Alike 4.0 International
  (CC BY-SA 4.0), https://creativecommons.org/licenses/by-sa/4.0
- Native resolution: 1149 x 2048 px
- What the photo actually shows: An octagonal-case Rolex Oyster with a
  white Roman-numeral dial, a small seconds subdial at 6, a large screw
  crown at 3 and a black leather strap. The dial reads "ROLEX OYSTER" and
  the watch fills the frame. The file page describes it as a Rolex Oyster
  of 1926, and the octagonal case, screw-down crown and subseconds layout
  are consistent with the first Oyster.
- Subject verdict: Pass on the file page description plus the visible
  dial lettering and early Oyster features.
- Suggested alt: "A Rolex Oyster wristwatch with an octagonal gold-toned
  case, white Roman numeral dial, small seconds dial and black leather
  strap"
- Derivative: `public/assets/timepieces/rolex-oyster.webp`
  (674 x 1200 px, 52994 bytes)

## jaeger-lecoultre-reverso

- Accepted file page:
  https://commons.wikimedia.org/wiki/File:Jaeger-LeCoultre_Reverso,_anni_2000.jpg
- Author / credit: Clyde94
- Licence: Creative Commons Attribution-Share Alike 4.0 International
  (CC BY-SA 4.0), https://creativecommons.org/licenses/by-sa/4.0
- Native resolution: 1726 x 2475 px
- What the photo actually shows: A rectangular steel Reverso worn on a
  wrist, dial facing the camera and filling much of the frame. The dial
  reads "JAEGER-LECOULTRE" and "REVERSO". The file page titles it
  "Jaeger-LeCoultre Reverso, anni 2000" (2000s), so it is a later model,
  not a 1931 watch.
- Subject verdict: Pass only as a later model. The caption must say it is
  a later (2000s) Reverso showing the reversible rectangular case of the
  1931 design, not a 1931 original.
- Suggested alt: "A later 2000s Jaeger-LeCoultre Reverso wristwatch with
  a rectangular steel case and white dial, worn on a wrist"
- Derivative: `public/assets/timepieces/jaeger-lecoultre-reverso.webp`
  (836 x 1200 px, 65892 bytes)
- Checked and not used: `File:Jaeger-LeCoultre-Reverso.jpg` (Tiberido,
  CC BY-SA 4.0, 3024 x 4032 px). The file page describes a Reverso
  Duoface, and the derivative is a black-and-white wrist shot in a car
  with the dial angled and small in the frame. It would also need a
  later-model caption, and the accepted colour close-up reads better at
  page width.

## longines-hour-angle

- Accepted file page:
  https://commons.wikimedia.org/wiki/File:MIH-film101jpg.jpg
- Author / credit: Rama (the current Commons file is a 2013 crop of
  Rama's 2006 photograph by Soerfm)
- Licence: Creative Commons Attribution-Share Alike 2.0 France
  (CC BY-SA 2.0 fr), https://creativecommons.org/licenses/by-sa/2.0/fr/deed.en
  (the file page also offers the same work under CeCILL; the CC BY-SA
  licence above is the one used here)
- Native resolution: 1279 x 1320 px (current cropped file)
- What the photo actually shows: A Longines Hour Angle watch on display
  at the Musée International d'Horlogerie, La Chaux-de-Fonds, filling the
  frame. The dial shows Roman numerals with degree markings (15 to 180),
  a central hour-angle scale, and the graduated rotating bezel. No
  "AUTOMATIC" lettering is visible.
- Subject verdict: Pass as a museum Hour Angle example on the file page
  description ("Lindbergh Hour Angle watch by Longines, Musée
  International d'Horlogerie").
- Suggested alt: "A Longines Hour Angle navigation wristwatch at the
  Musée International d'Horlogerie, with Roman numerals, degree markings
  and a graduated rotating bezel"
- Derivative: `public/assets/timepieces/longines-hour-angle.webp`
  (1162 x 1200 px, 182394 bytes)
- Checked and rejected for this entry: `File:Longines Hour Angle.jpg`
  (KRaikkonen01, CC BY-SA 4.0, 3641 x 2048 px). Its description presents
  it as the watch Lindbergh used, but the derivative shows a dial
  lettered "AUTOMATIC" with a modern seconds hand. That is a later
  automatic reissue, not the 1931 watch, so the description overclaims
  and the file was rejected rather than captioned around.
- The Smithsonian object image named in the plan was not downloaded. The
  plan flags usage conditions on it, and the Commons museum photograph
  above avoids the question entirely.

## omega-speedmaster

- Accepted file page:
  https://commons.wikimedia.org/wiki/File:Vintage_Omega_Speedmaster_%22Pre-moon%22.jpg
- Author / credit: Shane Lin
- Licence: Creative Commons Attribution-Share Alike 2.0 Generic
  (CC BY-SA 2.0), https://creativecommons.org/licenses/by-sa/2.0
- Native resolution: 1792 x 2400 px
- What the photo actually shows: A vintage Omega Speedmaster Professional
  chronograph against a white background, filling the frame with the full
  black dial, three subdials, tachymeter bezel and steel bracelet visible.
  The file page identifies it as reference 145.012-67, the Apollo-era
  "Pre-moon" Speedmaster.
- Subject verdict: Pass as an Apollo-era Speedmaster example. It is not
  Aldrin's own watch and must not be captioned as the watch worn on the
  Moon. Caption wording such as "a Speedmaster of the Apollo era
  (reference 145.012-67)" is accurate.
- Suggested alt: "A vintage Omega Speedmaster Professional chronograph,
  reference 145.012-67, with a black dial, three subdials and steel
  bracelet"
- Derivative: `public/assets/timepieces/omega-speedmaster.webp`
  (896 x 1200 px, 85578 bytes)
- Checked and not used: NASA photograph AS11-40-5903, `File:AS11-40-5903 -
  Buzz Aldrin by Neil Armstrong (full frame).jpg` (Neil Armstrong / NASA,
  public domain, 4400 x 4600 px,
  https://commons.wikimedia.org/wiki/File:AS11-40-5903_-_Buzz_Aldrin_by_Neil_Armstrong_(full_frame).jpg).
  Licence and subject are sound, but a derivative was made and viewed:
  Aldrin stands full-length in his suit and the Speedmaster on his wrist
  is not readable at page width, so it fails the Task 3 visual gate (the
  watch must fill enough of the frame to read). The close-up above was
  used instead. If a future version of the page wants lunar context, this
  NASA frame works as a secondary image, not as the entry's watch photo.

## seiko-quartz-astron-35sq

- Accepted file page: https://commons.wikimedia.org/wiki/File:Seiko_Astron.jpg
- Author / credit: Deutsches-uhrenmuseum (Deutsches Uhrenmuseum)
- Licence: Creative Commons Attribution-Share Alike 4.0 International
  (CC BY-SA 4.0), https://creativecommons.org/licenses/by-sa/4.0
- Native resolution: 1200 x 1563 px
- What the photo actually shows: A gold-toned Seiko Quartz-Astron on a
  brown leather strap on a museum stand. The pale dial reads "SEIKO" and
  "Quartz-Astron" and is fully visible. The file page identifies it as
  Astron calibre 35A, Japan, 1969, Deutsches Uhrenmuseum inventory
  2012-047, one of the first 100 sold.
- Subject verdict: Pass. This is a 1969 first-generation Quartz Astron,
  not a modern Astron reissue.
- Suggested alt: "A gold-toned Seiko Quartz-Astron wristwatch of 1969 on
  a brown leather strap, with a pale dial reading Quartz-Astron"
- Derivative: `public/assets/timepieces/seiko-quartz-astron-35sq.webp`
  (922 x 1200 px, 48384 bytes)
- Checked and rejected for this entry: `File:Seiko Astron GPS watches.JPG`
  (Danrok). It shows modern GPS Astron watches in a shop window, which is
  a different product line and the wrong subject for the 1969 entry.

## Notes for the frontmatter step

- `licenceUrl` values above are the canonical https licence deeds. The
  Santos file page prints the CC0 deed with an `http://` prefix; the https
  address is the same deed.
- The Longines licence is the France port, CC BY-SA 2.0 fr. The plan's
  validator allowlist pattern (`CC BY-SA [0-9.]*`) will need to accept the
  "fr" suffix, or the frontmatter licence string should be recorded as
  "CC BY-SA 2.0" with the France deed URL. Decide in Task 2, not here.
- Santos and Reverso alt text and figcaptions must keep the later-model
  wording recorded above. The Speedmaster caption must keep the
  Apollo-era example wording and must not claim Aldrin's watch.
- CC BY-SA and CC BY derivatives carry their own licences inside this
  MIT codebase, as the font already does. The figcaption credit plus
  licence link on the page discharges attribution.
