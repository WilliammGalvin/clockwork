# Watch-model search-index records (deferred to develop integration)

`src/pages/search-index.json.ts` does not exist on this encyclopedia branch (the site-search feature lives on `develop`), so no endpoint was created here. When the encyclopedia branch integrates with develop, add the records below to the search builder in its final shape. `title` is each model entry's `name` field verbatim (it already carries the brand, e.g. "Rolex Submariner"); `snippet` is `"<Brand>, <dateLabel>. <summary first sentence>"` with the brand resolved from the brands collection.

Timeline note: no timeline links were added, because timeline entries carry no model slug in data (only `partSlugs`/`anchors`); the one overlapping entry (1969 Seiko Quartz Astron) has no data slug pointing at a model, so no link was invented. Timepieces entries link back only where a model's `relatedTimepieceSlug` resolves to that entry.

```json
[
  {
    "title": "Audemars Piguet Royal Oak",
    "href": "/watches/audemars-piguet/royal-oak/",
    "group": "Watch models",
    "snippet": "Audemars Piguet, 1972. A bold steel luxury sports watch launched at Basel in 1972, with octagonal bezel, exposed screws and tapisserie dial."
  },
  {
    "title": "Breguet Type XX",
    "href": "/watches/breguet/type-xx/",
    "group": "Watch models",
    "snippet": "Breguet, 1953 designation in Breguet registers; first deliveries followed from 1954. French aviation flyback chronograph lineage begun for military pilot use in the 1950s."
  },
  {
    "title": "Cartier Santos",
    "href": "/watches/cartier/santos/",
    "group": "Watch models",
    "snippet": "Cartier, 1904. A square wristwatch made in 1904 for aviator Alberto Santos-Dumont, with exposed bezel screws and a Roman numeral dial."
  },
  {
    "title": "Cartier Tank",
    "href": "/watches/cartier/tank/",
    "group": "Watch models",
    "snippet": "Cartier, 1917. A rectangular watch born in 1917 from a break with the round case, defined by brancards, Roman numerals and a railway minutes track."
  },
  {
    "title": "Citizen Eco-Drive",
    "href": "/watches/citizen/eco-drive/",
    "group": "Watch models",
    "snippet": "Citizen, 1976. Citizen released the Crystron Solar Cell in 1976, presented by Citizen as the world first light powered analogue quartz watch."
  },
  {
    "title": "Jaeger-LeCoultre Reverso",
    "href": "/watches/jaeger-lecoultre/reverso/",
    "group": "Watch models",
    "snippet": "Jaeger-LeCoultre, 1931. Rectangular reversible wristwatch answering a 1930 polo challenge in India."
  },
  {
    "title": "Longines Legend Diver",
    "href": "/watches/longines/legend-diver/",
    "group": "Watch models",
    "snippet": "Longines, 1959. Longines says the Legend Diver traces to its 1959 Super-Compressor diver with an internal rotating bezel."
  },
  {
    "title": "Longines Spirit Zulu Time",
    "href": "/watches/longines/spirit-zulu-time/",
    "group": "Watch models",
    "snippet": "Longines, 2022. Launched in 2022, the Spirit Zulu Time is a COSC certified GMT in the Spirit pilot line."
  },
  {
    "title": "Omega Seamaster Diver 300M",
    "href": "/watches/omega/seamaster-diver-300m/",
    "group": "Watch models",
    "snippet": "Omega, 1993 (Seamaster lineage: 1948). Omega dive watch in the Seamaster line from 1948, in Diver 300M form since 1993, now a 42 mm steel watch rated to 300 metres with Master Chronometer calibre 8800."
  },
  {
    "title": "Omega Speedmaster Professional",
    "href": "/watches/omega/speedmaster-professional/",
    "group": "Watch models",
    "snippet": "Omega, 1957 (Professional NASA qualification: 1965). Manual winding chronograph launched in 1957, flight qualified by NASA in 1965 and worn on the Moon from 1969, now updated with Master Chronometer calibre 3861."
  },
  {
    "title": "Patek Philippe Calatrava",
    "href": "/watches/patek-philippe/calatrava/",
    "group": "Watch models",
    "snippet": "Patek Philippe, 1932. The pure round dress watch launched with ref. 96 in 1932, defined by restrained lines and in current form a guilloched hobnail bezel."
  },
  {
    "title": "Rolex Cosmograph Daytona",
    "href": "/watches/rolex/daytona/",
    "group": "Watch models",
    "snippet": "Rolex, 1963. Racing chronograph launched in 1963 with tachymetric bezel scale, three counters, screw down pushers and a 40 mm Oyster case waterproof to 100 metres."
  },
  {
    "title": "Rolex GMT-Master II",
    "href": "/watches/rolex/gmt-master-ii/",
    "group": "Watch models",
    "snippet": "Rolex, 1982 (GMT-Master lineage: 1955). GMT watch with independently jumping local hour hand and 24 hour hand, introduced as GMT-Master II in 1982 after the GMT-Master lineage launched in 1955."
  },
  {
    "title": "Rolex Submariner",
    "href": "/watches/rolex/submariner/",
    "group": "Watch models",
    "snippet": "Rolex, 1953. Rolex dive watch launched in 1953, waterproof to 100 metres at launch and now rated to 300 metres in a 41 mm Oystersteel case with unidirectional 60 minute bezel."
  },
  {
    "title": "Seiko Astron",
    "href": "/watches/seiko/astron/",
    "group": "Watch models",
    "snippet": "Seiko, 1969. Seiko launched the Quartz Astron 35SQ on 25 December 1969."
  },
  {
    "title": "TAG Heuer Carrera",
    "href": "/watches/tag-heuer/carrera/",
    "group": "Watch models",
    "snippet": "TAG Heuer, 1963. Heuer racing chronograph introduced in 1963 and named for the Carrera Panamericana."
  }
]
```
