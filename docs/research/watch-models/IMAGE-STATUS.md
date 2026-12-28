# Watch-model image status

Coordination record for the licensed watch-model image set on
`feat/watch-model-encyclopedia` (worktree `clockwork/enc-images`).

Generated: 2026-12-28. Scope: the 15 research drafts present when work
started, plus 5 drafts that landed mid-run (Citizen, Longines, Seiko);
all 20 drafts now present are recorded below. No draft files were edited.

## Method and gates

- Read the image block and gaps from each draft under
  `encyclopedia/docs/research/watch-models/`.
- Read Commons file metadata (`imageinfo`/`extmetadata` and file-page
  wikitext where provenance mattered) with User-Agent
  `Clockwork/1.0 (contact via GitHub issue)`.
- Downloaded Wikimedia thumbnails at ~900px wide (Wikimedia served
  960px thumbs), spacing Commons requests by at least 3 seconds and
  retrying 429 responses with backoff.
- Converted with:
  `magick input -resize 900x -quality 82 public/assets/models/<brand>/<model>.webp`
- Viewed every downloaded candidate with the file-read image viewer
  before accepting it.
- Output check: 16 WebP assets, all 900px wide, `magick identify`
  verified (dimensions below).

## Downloaded assets (16)

All paths are relative to this worktree. Dimensions are the final WebP
dimensions; the source original size is in parentheses. All licence
URLs are in the corresponding draft and repeated in the detailed notes
where a draft still needs updating.

| Model | File | Dimensions | Licence | Author | Source file page |
| --- | --- | --- | --- | --- | --- |
| Audemars Piguet Royal Oak | `public/assets/models/audemars-piguet/royal-oak.webp` | 900×1200 (3024×4032) | CC BY-SA 4.0 | OpaleHorse | https://commons.wikimedia.org/wiki/File:Audemars_Piguet_Royal_Oak_ref._15202.jpg |
| Breguet Type XX | `public/assets/models/breguet/type-xx.webp` | 900×902 (2043×2048) | CC BY-SA 4.0 | EMore98 | https://commons.wikimedia.org/wiki/File:Breguet_Type_XX_ref._3820_risalente_al_2016.jpg |
| Cartier Santos | `public/assets/models/cartier/santos.webp` | 900×1300 (3142×4539) | CC0 | Daderot | https://commons.wikimedia.org/wiki/File:Santos_de_Cartier_Galbee,_designed_by_Louis_Cartier,_1904_-_Design_Museum,_Kensington_-_London_-_DSC01585.jpg |
| Cartier Tank | `public/assets/models/cartier/tank.webp` | 900×600 (2726×1817) | CC BY-SA 2.0 | Guy Sie | https://commons.wikimedia.org/wiki/File:Cartier_Tank.jpg |
| Citizen Eco-Drive | `public/assets/models/citizen/eco-drive.webp` | 900×1213 (1519×2048) | CC BY-SA 4.0 | Clyde94 | https://commons.wikimedia.org/wiki/File:Citizen_Eco-Drive.jpg |
| Jaeger-LeCoultre Reverso | `public/assets/models/jaeger-lecoultre/reverso.webp` | 900×1291 (1726×2475) | CC BY-SA 4.0 | Clyde94 | https://commons.wikimedia.org/wiki/File:Jaeger-LeCoultre_Reverso,_anni_2000.jpg |
| Longines Legend Diver | `public/assets/models/longines/legend-diver.webp` | 900×1286 (1024×1463) | CC BY-SA 4.0 | Minzoblate | https://commons.wikimedia.org/wiki/File:Wikipedia-DE-Longines-Legend-Diver-Bronze-1024.jpg |
| Longines Spirit Zulu Time | `public/assets/models/longines/spirit-zulu-time.webp` | 900×996 (1446×1600) | CC BY-SA 4.0 | Clyde94 | https://commons.wikimedia.org/wiki/File:Longines_Spirit_Zulu_Time.jpg |
| Omega Seamaster Diver 300M | `public/assets/models/omega/seamaster-diver-300m.webp` | 900×1200 (1200×1600) | CC BY 4.0 | Saptarshi2005 | https://commons.wikimedia.org/wiki/File:Omega_Seamaster_Co-Axial.jpg |
| Omega Speedmaster Professional | `public/assets/models/omega/speedmaster-professional.webp` | 900×1206 (1792×2400) | CC BY-SA 2.0 | Shane Lin | https://commons.wikimedia.org/wiki/File:Vintage_Omega_Speedmaster_%22Pre-moon%22.jpg |
| Patek Philippe Calatrava | `public/assets/models/patek-philippe/calatrava.webp` | 900×1284 (1249×1782) | CC BY-SA 4.0 | EMore98 | https://commons.wikimedia.org/wiki/File:Patek_Philippe_Calatrava_ref._96,_fine_anni_Trenta.jpg |
| Rolex Cosmograph Daytona | `public/assets/models/rolex/daytona.webp` | 900×1115 (1382×1712) | CC BY-SA 4.0 | Shuntfield | https://commons.wikimedia.org/wiki/File:Rolex_Cosmograph_Daytona_Panda.jpg |
| Rolex GMT-Master II | `public/assets/models/rolex/gmt-master-ii.webp` | 900×1200 (3024×4032) | CC BY-SA 4.0 | OpaleHorse | https://commons.wikimedia.org/wiki/File:Rolex_GMT_Master_II_Pepsi.jpg |
| Rolex Submariner | `public/assets/models/rolex/submariner.webp` | 900×675 (2592×1944) | CC BY-SA 3.0 | Dr.K. (Tasoskessaris) | https://commons.wikimedia.org/wiki/File:Rolex_Submariner_Professional.JPG |
| Seiko Astron | `public/assets/models/seiko/astron.webp` | 900×1172 (1200×1563) | CC BY-SA 4.0 | Deutsches-uhrenmuseum (Deutsches Uhrenmuseum) | https://commons.wikimedia.org/wiki/File:Seiko_Astron.jpg |
| TAG Heuer Carrera | `public/assets/models/tag-heuer/carrera.webp` | 900×954 (665×705) | Public domain | Jeff Stein (Commons user Jeff stein) | https://commons.wikimedia.org/wiki/File:Heuer_Carrera_1964.jpg |

### Visual verification and migration notes

- **Audemars Piguet Royal Oak** — matches draft. Steel Royal Oak ref.
  15202 with blue tapisserie dial, octagonal bezel with eight exposed
  screws and integrated bracelet; the watch is worn on a wrist, date at
  3, no replica tells observed. Draft metadata is complete.
- **Breguet Type XX** — replacement for draft's TBD image block, found
  by fresh Commons category search (`Category:Breguet (watch)`). The
  photo shows a steel Breguet Type XX Transatlantique ref. 3820
  (third generation, with date) on a black leather strap, 2016-era
  watch. Licence URL: https://creativecommons.org/licenses/by-sa/4.0/.
  Source uploader EMore98, own work, CC BY-SA 4.0. **Draft image block
  still has all TBD fields and must be filled from this record.** It is
  not a current 2067 fourth-generation watch; caption should say so.
  Another cleared historical file was found but not used (dark close-up
  with flash glare): `File:Breguet Type XX watch Aéronautique navale-3972-IMG 6201.JPG`
  (Rama, CC BY-SA 3.0 FR, Musée national de la Marine, 1960 French Navy
  Type XX serial 3972, 3744×5616).
- **Cartier Santos** — matches draft. Steel Santos de Cartier Galbee
  with white Roman-numeral dial, date at 3, exposed bezel screws and
  steel bracelet, photographed at the Design Museum. Draft metadata is
  complete (CC0, no attribution required but credit retained).
- **Cartier Tank** — matches the named model (Must de Cartier Tank) and
  source description "Les Must de Cartier Tank", but **the draft `alt`
  text is wrong**: the image shows a gold-tone/vermeil case and a
  cream/champagne dial with black leather strap, not a "rectangular
  steel case, white Roman numeral dial". The draft caption ("A Must de
  Cartier Tank") is accurate. Data migration must correct the alt text
  to match the photograph. Licence URL:
  https://creativecommons.org/licenses/by-sa/2.0/ (Flickr source
  https://www.flickr.com/photos/guysie/8708191767, Flickr review
  passed).
- **Citizen Eco-Drive** — draft arrived mid-run. Photo shows a steel
  Citizen Eco-Drive wristwatch on a wrist, blue sunburst dial with date
  at 3 and "Eco-Drive" text. Exact model/reference is not identifiable;
  draft alt and caption correctly keep it generic and do not call it
  the 1976 Crystron Solar Cell. Draft metadata matches Commons.
- **Jaeger-LeCoultre Reverso** — matches draft. Later 2000s Reverso with
  steel rectangular case, white dial with Arabic numerals, on wrist with
  brown leather strap ("REVERSO" on dial). Draft alt/caption correctly
  identify it as a later watch, not a 1931 original.
- **Longines Legend Diver** — draft arrived mid-run. Bronze Legend Diver
  with green dial, internal rotating bezel and two crowns, on brown
  leather strap in a Longines presentation box; matches ref.
  L3.774.1.50.2 bronze variant as captioned, not the current 39mm steel
  model. Draft metadata matches Commons.
- **Longines Spirit Zulu Time** — draft arrived mid-run. Steel Spirit
  Zulu Time with blue dial, 24-hour bezel, date at 6 and leather strap;
  Commons description is generic (no exact reference), matching the
  draft caption. Draft metadata matches Commons.
- **Omega Seamaster Diver 300M** — **draft candidate rejected**:
  `File:Omega Seamaster Diver chronograph watch (300 m water resistance).jpg`
  (Thomas Quine, CC BY 2.0) visibly shows a two-subdial chronograph with
  date at 6, not the three-hand calibre 8800 Diver 300M described in
  the draft. Replaced with the verified three-hand
  `File:Omega Seamaster Co-Axial.jpg` (2024 Seamaster Co-Axial Master
  Chronometer, white dial, black/grey ceramic bezel, date at 6, 300m /
  1000ft, steel bracelet), author Saptarshi2005, own work, CC BY 4.0,
  licence URL https://creativecommons.org/licenses/by/4.0/. **Draft
  image block still points at the rejected chronograph (credit Thomas
  Quine, CC BY 2.0, old caption/alt) and must be updated for the
  replacement.**
- **Omega Speedmaster Professional** — matches draft. Vintage Speedmaster
  Professional ref. 145.012-67 "Pre-moon", black dial, three subdials,
  tachymetre bezel, applied logo, steel bracelet; not a current 3861
  and not Aldrin's own watch, as the caption already states.
- **Patek Philippe Calatrava** — matches draft. Late-1930s-style round
  Calatrava ref. 96 with silvered/cream dial, applied baton markers,
  small seconds at 6 and black leather strap.
- **Rolex Cosmograph Daytona** — matches draft and resolves its open
  reference question: Commons description identifies a Rolex 126500LN
  Cosmograph Daytona (Panda dial, white dial with black subdial rings,
  black Cerachrom bezel with steel rim, Oyster bracelet). Visually
  consistent with a 126500LN; attribution Shuntfield, own work, CC
  BY-SA 4.0.
- **Rolex GMT-Master II** — matches draft. Rolex GMT-Master II ref.
  16710 Pepsi (blue/red bezel, black dial, date with Cyclops, Jubilee
  bracelet) on wrist; Commons description states ref. 16710 from 1989.
- **Rolex Submariner** — downloaded from draft candidate and visually
  an earlier steel Submariner with black dial/bezel and Oyster bracelet.
  **Reference caveat:** the Commons description says "Rolex 6610
  Submariner", but this photograph visibly shows a Submariner Date with
  Cyclops lens and date at 3 (likely a 1680/16800/16610-era Date model),
  so the "6610" label in the Commons description is probably wrong.
  The draft alt/caption already hedge with "described on Commons as";
  do not promote "6610" to a factual claim. If an unambiguous earlier
  non-date reference is preferred, `File:Rolex Submariner ref. 14060M,
  metà anni 2000.jpg` (Clyde94, CC BY-SA 4.0, 2976×3968) is a cleared
  alternative found in `Category:Rolex Submariner`, not used here.
- **Seiko Astron** — draft arrived mid-run. Gold-toned 1969
  Seiko Quartz-Astron Cal. 35A on brown leather strap, with "Quartz-Astron"
  on dial, on museum stand; Deutsches Uhrenmuseum, own work, CC BY-SA
  4.0. Matches first-generation 1969 Astron caption, not a modern
  reissue.
- **TAG Heuer Carrera** — matches draft. Vintage Heuer Carrera ref.
  2447S circa 1964, silver dial, three registers, Heuer shield, steel
  case, black strap. Public domain on Commons (author Jeff stein, own
  work; attribution not required). **Metadata note:** the draft has
  `licenceUrl: "TBD"`. Public domain does not require a licence URL, but
  data migration should either set the Public Domain Mark URL
  (https://creativecommons.org/publicdomain/mark/1.0/) or intentionally
  leave it empty. Source original is only 665×705; the prescribed
  `magick -resize 900x` pipeline upscaled it to 900×954.

## Blocked / rejected (4)

| Model | Outcome | Reason and what was tried | Source considered |
| --- | --- | --- | --- |
| Jaeger-LeCoultre Polaris | blocked | No cleared Commons photo found. Commons API CirrusSearch returned `cirrussearch-too-busy-error` on retries; browsed `Category:Jaeger-LeCoultre` and `Category:Jaeger-LeCoultre wristwatches` (35 files: Reverso, Master, Memovox, etc., no Polaris); `list=allimages` prefix queries for `Jaeger-LeCoultre Polaris` and `JLC Polaris` returned 0 files; Exa `site:commons.wikimedia.org` search found no Polaris photo. Did not substitute brand press images. | none |
| Patek Philippe Nautilus | blocked; draft candidate rejected | Candidate `File:Patek-Philippe-Nautilus-5711-1A-010-1.jpg` visually matched a 5711/1A blue-dial studio shot, but provenance fails: uploaded by third-party user `Mechanicalnerd`, source/author claimed as "Patek Philippe SA" with CC BY-SA 4.0 and empty permission (no VRT/licence review), and the same uploader's sibling `File:Patek-Philippe-Nautilus-3700-1A.jpg` has description "Super Clone Watches" (also `File:Patek-Philippe-Nautilus-5711.jpg` is the same Patek SA/Mechanicalnerd upload). Treat as replica-seller/unauthorised press image, not a cleared licence. Rejected and no asset written. **Draft image block still references this rejected file (Patek Philippe SA, CC BY-SA 4.0) and must be replaced/cleared.** Valid own-work Patek Nautilus files exist but are different references, so not substituted into the draft's 5711/1A slot: `File:Patek_Philippe_Nautilus_Perpetual_Calendar_ref._5740_in_oro_bianco_del_2018.jpg` (EMore98, CC BY-SA 4.0, white-gold perpetual calendar 5740, 1536×1791), `File:Patek_Philippe_Nautilus_cronografo_flyback_ref._5980_del_2015.jpg` (EMore98, CC BY-SA 4.0, gold flyback chronograph 5980, 1331×2035), and `File:Patek_Philippe_Nautilus,_qui_in_versione_femminile_in_oro_e_acciaio_e_con_movimento_al_quarzo,_risalente_ai_primi_anni_Novanta.jpg` (Clyde94, CC BY-SA 4.0, early-1990s quartz ladies Nautilus, 1576×2048). | https://commons.wikimedia.org/wiki/File:Patek-Philippe-Nautilus-5711-1A-010-1.jpg |
| Vacheron Constantin Overseas | blocked | No cleared full-watch Commons photo found. Commons API search returned `cirrussearch-too-busy-error`; browsed `Category:Vacheron Constantin`, `Category:Vacheron Constantin watches` and `Category:Vacheron Constantin wristwatches` (19 wristwatches: Historique 222 predecessor, Patrimony, Malte, etc.; no Overseas); `list=allimages` prefix queries for `Vacheron Constantin Overseas`, `Vacheron Constantin 4500V`, and `Vacheron Overseas` returned 0 files; Exa search found only `File:Decorazione del fondello del Vacheron Constantin Overseas prima generazione, fine anni Novanta.jpg` (EMore98, own work, CC BY-SA 4.0, 810×824), which is a first-generation caseback-decoration detail, not a full-watch hero photo. Left blocked rather than substituting a dealer/press image. | none |
| Seiko Diver 1965 (62MAS) | blocked | Draft arrived mid-run with no candidate (`credit: TBD`, `licence: TBD-none-cleared`). Exa search of Commons found only later Seiko divers (SKX007/013, 7002, 7548, SBBN007, SBDX001, Prospex SPB143J1 reissue, etc.), no original 1965 6217-8001/62MAS or dated 62MAS photo. Do not use reissue product photos without a clear licence. | none |

## Licence-metadata audit

- All 16 downloaded assets have licence, author/credit and source URL
  recorded above (and in the draft for the 14 draft-matched files).
- Drafts with complete image metadata matching the asset: 13 of the 14
  draft-matched files (all except TAG Heuer Carrera, which has
  `licenceUrl: "TBD"` but is Public domain; see note above).
- Data-migration actions required because drafts were read-only and
  could not be edited:
  1. **Breguet Type XX** — fill image block (was TBD) with EMore98,
     CC BY-SA 4.0, `https://commons.wikimedia.org/wiki/File:Breguet_Type_XX_ref._3820_risalente_al_2016.jpg`,
     and caption/alt noting ref. 3820 third generation, not current 2067.
  2. **Omega Seamaster Diver 300M** — replace rejected chronograph
     metadata with Saptarshi2005, CC BY 4.0, `https://commons.wikimedia.org/wiki/File:Omega_Seamaster_Co-Axial.jpg`,
     and update alt/caption to the white-dial three-hand 2024 Seamaster
     Co-Axial Diver 300M.
  3. **Cartier Tank** — correct alt text: gold-tone/vermeil case and
     cream dial (Must de Cartier Tank), not steel/white.
  4. **TAG Heuer Carrera** — resolve `licenceUrl: TBD` (Public domain;
     optional Public Domain Mark URL).
  5. **Patek Philippe Nautilus** — remove/replace rejected Patek
     Philippe SA/Mechanicalnerd candidate; page remains blocked unless
     an editor approves another Nautilus reference (alternatives listed
     above) and updates alt/caption accordingly.
  6. **Rolex Submariner** — keep Commons "6610" hedged; do not assert
     ref. 6610 as fact (photo is a Submariner Date).
- Drafts still carrying TBD image blocks because blocked: JLC Polaris,
  Vacheron Constantin Overseas, Seiko Diver 1965.
- **Mid-run drafts:** Seiko, Citizen and Longines drafts were not present
  at start; the five files (Citizen Eco-Drive, Longines Legend Diver,
  Longines Spirit Zulu Time, Seiko Astron, Seiko Diver 1965) landed
  during the task and are included above. No known watch-model draft is
  left unexamined.
