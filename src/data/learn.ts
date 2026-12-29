import { PART_BY_SLUG } from './parts';
import type { PartDef } from './types';

/** Teaching order of the 7 timekeeping device types (by regulator). Transcribed from copy doc section 10. */
export const TYPES_ORDER = [
  'sundials',
  'water-clocks',
  'mechanical-verge',
  'pendulum-clocks',
  'balance-wheel',
  'quartz-clocks',
  'atomic-clocks',
] as const;

/** Reading order of the watch types by function (copy doc section 19). */
export const WATCH_TYPES_ORDER = [
  'dive-watches',
  'gmt',
  'chronographs',
  'pilot-field',
  'reversible',
] as const;

/** Reading order of the 13 Learn pages (power flow). Mirrors READING_ORDER in scripts/build-captions.mjs. */
export const READING_ORDER = [
  'mainspring-barrel',
  'centre-wheel',
  'third-wheel',
  'fourth-wheel',
  'going-train',
  'escape-wheel',
  'pallet-fork',
  'balance-wheel',
  'hairspring',
  'bridges-and-cocks',
  'mainplate-and-jewels',
  'dial',
  'hands',
] as const;

export interface LearnGroup {
  heading: string;
  intro: string;
  slugs: string[];
}

/** Learn index groups and one-line intros, transcribed from the copy doc §2. */
export const LEARN_GROUPS: LearnGroup[] = [
  {
    heading: 'Power',
    intro: 'Where the energy comes from, and how it lasts.',
    slugs: ['mainspring-barrel'],
  },
  {
    heading: 'Going train',
    intro: 'The wheels that turn slow power into fast counting.',
    slugs: ['centre-wheel', 'third-wheel', 'fourth-wheel', 'going-train'],
  },
  {
    heading: 'Escapement',
    intro: 'The part that lets the power through, one beat at a time.',
    slugs: ['escape-wheel', 'pallet-fork'],
  },
  {
    heading: 'Regulating',
    intro: 'The balance wheel, and the hairspring that sets its pace.',
    slugs: ['balance-wheel', 'hairspring'],
  },
  {
    heading: 'Structure',
    intro: 'The frame that holds every pivot in its place.',
    slugs: ['bridges-and-cocks', 'mainplate-and-jewels'],
  },
  {
    heading: 'Dial and hands',
    intro: 'The part you actually read.',
    slugs: ['dial', 'hands'],
  },
];

/** "Try it" link texts, transcribed from copy doc §3 (one per part). */
export const TRY_IT_TEXT: Record<string, string> = {
  'mainspring-barrel': 'Open the mainspring barrel in the sandbox',
  'centre-wheel': 'Open the centre wheel in the sandbox',
  'third-wheel': 'Open the third wheel in the sandbox',
  'fourth-wheel': 'Open the fourth wheel in the sandbox',
  'going-train': 'Load the example train and watch it count',
  'escape-wheel': 'Open the escape wheel in the sandbox',
  'pallet-fork': 'Open the pallet fork in the sandbox',
  'balance-wheel': 'Open the balance wheel in the sandbox',
  hairspring: 'Open the hairspring in the sandbox',
  'bridges-and-cocks': 'Open bridges and cocks in the sandbox',
  'mainplate-and-jewels': 'Open the mainplate in the sandbox',
  dial: 'Open the dial in the sandbox',
  hands: 'Open the hands in the sandbox',
};

export interface GuidedStep {
  /** 'overview', or a slug from READING_ORDER. */
  slug: string;
  /** Lesson headline, sentence case. */
  title: string;
  /** 1-2 sentences, at most 25 words. One idea. First-use terms explained. */
  intro: string;
  /** Retrieval prompt shown collapsed; answer revealed in place. */
  recallQuestion: string;
  recallAnswer: string;
}

/**
 * Guided overview sandbox panel, transcribed from copy doc §16
 * (2026-12-28): teaches building in the sandbox — placing, meshing,
 * coupling, playing, the runtime diagnostics, the colour legend,
 * session ephemerality and the keyboard shortcuts — so the operate
 * surface needs no proactive teaching tips of its own.
 */
export const OVERVIEW_SANDBOX_PANEL = {
  heading: 'Building in the sandbox',
  paragraphs: [
    'The sandbox opens on an empty plate. Add parts from the tray: drag one onto the plate, or select it and press Enter. A wheel meshes with a pinion when the teeth are the same size and the pitch circles meet at the right distance. The escape wheel, pallet fork and balance couple when both escapement distances are right: each reach ring turns green when its distance is within tolerance. Press Play to run the train. Study speed runs ten times slower than real time, Slow three times slower, and Real time keeps watch pace. Fit view shows the whole plate, and Ctrl+Z undoes the last change.',
    'If the train will not run, the sandbox names the first missing link in power order, from barrel to escape pinion, then fork and balance. A loop of gears that asks for two speeds at once locks: remove one link in the red loop to free it. Removing the balance while the fork is engaged leaves the train locked at the pallets. The plate holds 64 parts, and two shafts cannot sit in one place.',
    'Green and brighter means a distance is in tolerance. A lit path means power is flowing. Your build lives in this tab: refresh and it clears, and Learn pages open in a new tab so the build survives. Hiding the tab pauses the movement, and it does not resume on its own. Press ? in the sandbox for the keyboard shortcuts: Space plays or pauses, the arrow keys nudge the selected part, Delete sends it back to the tray, F fits the plate, and Esc deselects.',
  ],
} as const;

/**
 * Guided curriculum steps, transcribed from copy doc §3.14: an overview
 * step, then one step per READING_ORDER slug in that order. Intros restate
 * only facts already in the part content files or PartDef numbers.
 */
export const GUIDED_STEPS: GuidedStep[] = [
  {
    slug: 'overview',
    title: 'Start with the whole movement',
    intro: 'Power starts in the mainspring barrel and ends at the dial. Each step follows that flow and names one part in turn.',
    recallQuestion: 'Where does power start, and where does it end?',
    recallAnswer: 'Power starts in the mainspring barrel. It ends at the dial and hands.',
  },
  {
    slug: 'mainspring-barrel',
    title: 'Start with the barrel',
    intro: 'Inside the barrel, a wound spring pushes the great wheel around. Its teeth drive the next pinion, a small gear on a shaft.',
    recallQuestion: 'What drives the centre wheel pinion?',
    recallAnswer: 'The teeth on the outside of the barrel, called the great wheel.',
  },
  {
    slug: 'centre-wheel',
    title: 'Meet the centre wheel',
    intro: 'The centre wheel turns seven times for each barrel turn. Its shaft is called an arbor, and it carries the minute hand.',
    recallQuestion: 'How many times does the centre arbor turn per barrel turn?',
    recallAnswer: 'Seven times. The barrel has 84 teeth and the pinion has 12 leaves.',
  },
  {
    slug: 'third-wheel',
    title: 'Continue to the third wheel',
    intro: 'The third wheel does the same job one stage further on. The centre wheel drives its pinion, and its wheel drives the fourth pinion.',
    recallQuestion: 'What does the third wheel drive?',
    recallAnswer: 'Its wheel drives the fourth wheel pinion. Its pinion is driven by the centre wheel.',
  },
  {
    slug: 'fourth-wheel',
    title: 'Reach one turn a minute',
    intro: 'The fourth wheel turns exactly once a minute. It carries the seconds hand and drives the escape wheel pinion.',
    recallQuestion: 'How long does the fourth wheel take for one turn?',
    recallAnswer: 'Exactly one minute, which is 60 seconds. That rate carries the seconds hand.',
  },
  {
    slug: 'going-train',
    title: 'See the whole going train',
    intro: 'Each stage multiplies speed by a wheel and the next pinion. Together they multiply roughly five thousandfold, from barrel to escape wheel.',
    recallQuestion: 'Why does no single pair of gears span the whole multiplication?',
    recallAnswer: 'No single pair can span it, so the stages share the work and multiply together.',
  },
  {
    slug: 'escape-wheel',
    title: 'Meet the escape wheel',
    intro: 'The escape wheel has fifteen hooked teeth and turns in steps. It advances half a tooth per beat, then rests locked.',
    recallQuestion: 'What does the escape wheel do once per beat?',
    recallAnswer: 'It advances half a tooth and locks against a pallet stone.',
  },
  {
    slug: 'pallet-fork',
    title: 'Follow the pallet fork',
    intro: 'The pallet fork rocks ten degrees, catching and releasing escape teeth. Its slot meets a jewel on the balance staff, an arbor carrying a roller.',
    recallQuestion: 'How far does the pallet fork swing?',
    recallAnswer: 'About ten degrees in total, limited by the banking pins.',
  },
  {
    slug: 'balance-wheel',
    title: 'Meet the balance wheel',
    intro: 'The balance wheel swings back and forth at a steady rate. The fork touches it only near the centre of each swing.',
    recallQuestion: 'About how much of each swing is the balance free?',
    recallAnswer: 'Most of it. The fork touches it for about a tenth of the time.',
  },
  {
    slug: 'hairspring',
    title: 'Add the hairspring',
    intro: 'The hairspring is a flat spiral pinned to the balance staff. As the balance turns, its coils wind tighter one way and open the other.',
    recallQuestion: 'What fixes the beat rate with the balance?',
    recallAnswer: 'The hairspring stiffness against the balance inertia fixes the rate.',
  },
  {
    slug: 'bridges-and-cocks',
    title: 'Look at the bridges and cocks',
    intro: 'Bridges span the movement and cap the train from above. Each bears a jewel hole over a pivot end, and the arbors spin in them.',
    recallQuestion: 'What do bridges hold in place?',
    recallAnswer: 'They hold pivot ends in jewel holes. Removing one would leave pivots unsupported in a real watch.',
  },
  {
    slug: 'mainplate-and-jewels',
    title: 'Stand back at the mainplate',
    intro: 'The mainplate is the foundation every lower pivot runs in. The gear train sits in its wells, and bridges cap it from above.',
    recallQuestion: 'Where does every lower pivot run?',
    recallAnswer: 'In a jewel bearing in the mainplate. The plate itself never moves.',
  },
  {
    slug: 'dial',
    title: 'Read the result on the dial',
    intro: 'The dial hides the movement and presents twelve hours around its edge. Hands turn above it, and it drives nothing itself.',
    recallQuestion: 'Does the dial drive anything?',
    recallAnswer: 'No. It sits above the train and shows the result while the train runs underneath.',
  },
  {
    slug: 'hands',
    title: 'Put the hands on their arbors',
    intro: 'A hand follows the arbor it sits on. The minute hand rides the centre arbor, and the seconds hand rides the fourth arbor.',
    recallQuestion: 'What decides each hand rate?',
    recallAnswer: 'Where the hand sits. The minute hand turns once an hour, the seconds hand once a minute.',
  },
];

/** Guided step for a slug ('overview' included), or undefined when absent. */
export function guidedStepForSlug(slug: string): GuidedStep | undefined {
  return GUIDED_STEPS.find((s) => s.slug === slug);
}

/**
 * 0-based index over the part steps of GUIDED_STEPS (the READING_ORDER
 * index), or -1 when absent, including for the 'overview' step.
 */
export function guidedIndexForSlug(slug: string): number {
  return READING_ORDER.indexOf(slug as (typeof READING_ORDER)[number]);
}

/**
 * Key-number lines for parts whose PartDef carries no geared numbers.
 * Transcribed from copy doc §3 "Key numbers" for those parts; geared
 * parts never use this — their numbers are generated from PartDef.
 */
export const NON_GEARED_KEY_NUMBERS: Record<string, string> = {
  'pallet-fork':
    'Pallet span 60° (2½ teeth) · fork travel ≈10° · lift angle ≈52° · locking faces sit at ≈12° of draw.',
  'balance-wheel':
    '21,600 beats an hour · 3 oscillations a second · healthy amplitude ≈290° (peak, one side) · lift angle ≈52°.',
  hairspring:
    'Flat spiral (this simulator) · overcoil invented 1795 · beat rate 21,600 an hour with our balance.',
  'bridges-and-cocks':
    'None geared. Finishing (not included here): Geneva stripes, polished sinks and bevels.',
  'mainplate-and-jewels':
    'None geared. A jewel bearing at every pivot. Ours is illustrative, not a count.',
  dial: 'None. Sits on the Dial and hands layer.',
  hands:
    'Minute 1 turn/hour · seconds 1 turn/minute (canonical train; here both sweep continuously. A real seconds hand at this beat rate steps).',
};

/** Pages that also offer the example-train deep link (plan Task 4: escapement pages). */
export const EXAMPLE_TRAIN_PART_SLUGS = ['escape-wheel', 'pallet-fork'];

const trimNumber = (n: number): string =>
  Number.isInteger(n) ? String(n) : String(Math.round(n * 1000) / 1000);

/** Human period for a canonical period in seconds, e.g. "1 hour", "7.5 minutes", "5 seconds". */
export function formatPeriod(totalSeconds: number): string {
  if (totalSeconds >= 3600 && Number.isInteger(totalSeconds / 3600)) {
    const h = totalSeconds / 3600;
    return `${h} hour${h === 1 ? '' : 's'}`;
  }
  if (totalSeconds >= 3600) {
    return `${trimNumber(totalSeconds / 60)} minutes`;
  }
  if (totalSeconds >= 60 && Number.isInteger(totalSeconds / 60)) {
    return `${totalSeconds / 60} minute${totalSeconds === 60 ? '' : 's'}`;
  }
  if (totalSeconds >= 60) {
    return `${trimNumber(totalSeconds / 60)} minutes`;
  }
  return `${trimNumber(totalSeconds)} seconds`;
}

/**
 * "Key numbers" lines for a part page, generated from its PartDef (never
 * hand-typed in content files). Returns [] only for the LearnPage-only
 * going-train overview, whose chain ratios are derived in goingTrainKeyNumbers.
 */
export function keyNumbersFor(def: PartDef): string[] {
  if (!def.geared) {
    const line = NON_GEARED_KEY_NUMBERS[def.slug];
    return line ? [line] : [];
  }
  const lines: string[] = [];
  const moduleMm = (def.greatWheel ?? def.wheel ?? def.pinion)?.moduleMm;
  if (def.greatWheel) {
    lines.push(`Great wheel ${def.greatWheel.teeth} teeth`);
  }
  if (def.wheel) {
    lines.push(
      def.clubTeeth
        ? `Wheel ${def.wheel.teeth} club teeth`
        : `Wheel ${def.wheel.teeth} teeth`,
    );
  }
  if (def.pinion) {
    lines.push(`Pinion ${def.pinion.teeth} leaves`);
  }
  if (moduleMm !== undefined) {
    lines.push(`Module ${trimNumber(moduleMm)} mm`);
  }
  const elements = [def.greatWheel, def.wheel, def.pinion].filter(Boolean);
  for (const el of elements) {
    const label = el === def.greatWheel ? 'Great wheel' : el === def.wheel ? 'Wheel' : 'Pinion';
    lines.push(`${label} pitch radius ${trimNumber(el!.pitchRadiusMm)} mm`);
  }
  if (def.clubTeeth && def.wheel) {
    lines.push(`${trimNumber(180 / def.wheel.teeth)}° per beat`);
  }
  if (def.canonicalPeriodS !== undefined) {
    if (def.slug === 'mainspring-barrel') {
      lines.push(`One turn ≈${formatPeriod(def.canonicalPeriodS)} (canonical train)`);
    } else {
      lines.push(`${formatPeriod(def.canonicalPeriodS)} per turn (canonical)`);
    }
  }
  return lines;
}

/** Canonical chain ratios for the going-train overview, derived from PartDefs. */
export function goingTrainKeyNumbers(): string[] {
  const barrel = PART_BY_SLUG.get('mainspring-barrel')!;
  const centre = PART_BY_SLUG.get('centre-wheel')!;
  const third = PART_BY_SLUG.get('third-wheel')!;
  const fourth = PART_BY_SLUG.get('fourth-wheel')!;
  const escape = PART_BY_SLUG.get('escape-wheel')!;
  const stages = [
    barrel.greatWheel!.teeth / centre.pinion!.teeth,
    centre.wheel!.teeth / third.pinion!.teeth,
    third.wheel!.teeth / fourth.pinion!.teeth,
    fourth.wheel!.teeth / escape.pinion!.teeth,
  ];
  const overall = stages.reduce((a, b) => a * b, 1);
  const centreToEscape = centre.canonicalPeriodS! / escape.canonicalPeriodS!;
  const fmt = (n: number) => trimNumber(Math.round(n * 100) / 100);
  return [
    `Stage ratios (canonical): ${stages.map(fmt).join(' × ')}`,
    `Overall ${fmt(overall).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}:1 barrel→escape`,
    `${fmt(centreToEscape)}:1 centre→escape`,
  ];
}

export interface KeyNumberRow {
  label: string;
  value: string;
}

/** Leading numeric token of a number-first segment, with optional ratio, degree sign or time unit. */
const NUMBER_LEADING_VALUE =
  /^(\d[\d,]*(?:\.\d+)?(?::1)?°?(?:\s+(?:hours?|minutes?|seconds?))?)\s+(.+)$/;

/**
 * Parse one key-numbers segment into a label/value row, preserving every
 * number and word exactly. Handles label-first lines ("Wheel 80 teeth"),
 * colon lines ("Stage ratios (canonical): 7 × …"), and number-first lines
 * ("1 hour per turn (canonical)" → label "per turn (canonical)", value
 * "1 hour"). A trailing "≈" on the label moves to the value. Returns null
 * when the segment carries no number or no label can be separated.
 */
export function parseKeyNumberSegment(segment: string): KeyNumberRow | null {
  const s = segment.trim();
  if (!s) return null;
  const colon = s.indexOf(': ');
  if (colon > 0) {
    const label = s.slice(0, colon).trim();
    const value = s.slice(colon + 2).trim();
    // A colon only separates a label from a key number when the value side
    // actually carries one; prose lines with a colon stay unparseable.
    return label && value && /\d/.test(value) ? { label, value } : null;
  }
  const digit = s.search(/\d/);
  if (digit === -1) return null;
  if (digit === 0) {
    const match = s.match(NUMBER_LEADING_VALUE);
    if (!match) return null;
    return { label: match[2].trim(), value: match[1].trim() };
  }
  let label = s.slice(0, digit).trim();
  let value = s.slice(digit).trim();
  if (label.endsWith('≈')) {
    label = label.slice(0, -1).trim();
    value = `≈${value}`;
  }
  return label && value ? { label, value } : null;
}

/**
 * Parse generated key-number lines into table rows. Lines are split on
 * " · " (the non-geared parts pack several numbers into one line); the
 * final segment of each line drops its sentence-closing period. Returns
 * null if any segment cannot be parsed, so callers can fall back to the
 * original list rendering without losing data.
 */
export function parseKeyNumberRows(lines: string[]): KeyNumberRow[] | null {
  const rows: KeyNumberRow[] = [];
  for (const line of lines) {
    const segments = line.split(' · ');
    for (const [index, raw] of segments.entries()) {
      const segment =
        index === segments.length - 1 ? raw.trim().replace(/\.$/, '') : raw;
      const row = parseKeyNumberSegment(segment);
      if (!row) return null;
      rows.push(row);
    }
  }
  return rows.length > 0 ? rows : null;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Timeline anchor for a history item, derived from its date + part slug. Mirrors scripts/build-captions.mjs. */
export function historyAnchor(slug: string, date: string): string {
  return `${slugify(date)}-${slug}`;
}

export type StandardKind = 'Standard' | 'Certification' | 'Law';

export interface StandardEntry {
  id: string;
  /** Full name, including edition year where the issuer publishes one. */
  name: string;
  kind: StandardKind;
  /** What the standard, certification or law judges: a movement, a whole watch, or a claim of origin. */
  appliesTo: string;
  summary: string;
  requirements: string[];
  /** Authoritative source (issuer or official text), as required by the Learn content rules. */
  sourceUrl: string;
  sourceLabel: string;
  /** Optional cross-links to related entries (watch types, sibling standards, brands). */
  related?: { label: string; href: string }[];
}

/**
 * Standards and certifications page content. Every requirement below traces
 * to the entry's sourceUrl (ISO catalogue pages, COSC, the Swiss federal
 * ordinance, the Poinçon de Genève, or Omega's METAS certification page).
 * A standard is a testable specification. A certification is an independent
 * check that one watch or movement met a specification. A law governs a
 * marking by origin. The three are not interchangeable.
 */
export const STANDARD_ENTRIES: StandardEntry[] = [
  {
    id: 'iso-6425',
    name: "ISO 6425:2018, divers' watches",
    kind: 'Standard',
    appliesTo: 'A whole watch sold for diving with breathing apparatus.',
    summary:
      'This is the standard behind the words divers\' watch. Water resistance is only one part of it. The watch must also let a diver read elapsed dive time and the time itself in total darkness, and keep working after cold, salt water, knocks and magnetic fields.',
    requirements: [
      'Designed for diving to at least 100 m.',
      'A secured diving time indicator, protected against accidental rotation or handling. A rotating bezel must show a scale to 60 minutes with clear markings every 5 minutes.',
      'Luminous elements on the elements needed to read the time, and a running indication visible in total darkness.',
      'Every watch is pressure tested in production at 125% of its rated depth. Other checks, such as magnetism, temperature cycling, shock and salt spray, are type tests on the design.',
      'Resistance to magnetism under ISO 764, to thermal shock, to a salt spray test, and to shock under ISO 1413. The strap or bracelet attachment is strength tested.',
      'Marking follows the form DIVER\'S WATCH followed by the rated depth in metres, or DIVER\'S followed by the depth.',
    ],
    sourceUrl: 'https://www.iso.org/standard/66517.html',
    sourceLabel: 'ISO 6425:2018 catalogue page',
    related: [
      { label: 'What makes a watch a dive watch', href: '/learn/watch-types/#dive-watches' },
      { label: 'ISO 764:2002, magnetic-resistant watches', href: '/learn/standards/knocks-and-magnets/#entry-iso-764' },
      { label: 'ISO 1413:2016, shock-resistant wrist watches', href: '/learn/standards/knocks-and-magnets/#entry-iso-1413' },
    ],
  },
  {
    id: 'iso-22810',
    name: 'ISO 22810:2010, water-resistant watches',
    kind: 'Standard',
    appliesTo: 'The water resistance marking on any watch that is not a divers\' watch under ISO 6425.',
    summary:
      'ISO 22810 replaced ISO 2281:1990 in 2010. It sets the requirements and test methods for verifying water resistance, and the marking a maker may apply. It leaves production testing to the maker, within their own expertise, and specifies the tests to use if a claim is disputed. So a metres figure on a case is a laboratory pressure figure for a new, stationary watch, not a promise about a depth you can swim to.',
    requirements: [
      'Pass criterion: no condensation on the inside of the crystal after the specified tests.',
      'Water overpressure test to at least 2 bar held for 10 minutes when no higher figure is marked. A higher marked figure means a higher test pressure.',
      'Further tests cover immersion, thermal shock and air overpressure, with methods for a dispute.',
      'The maker states which activities a given watch is suitable for. The standard itself does not assign uses to figures such as 30 m or 50 m.',
    ],
    sourceUrl: 'https://www.iso.org/standard/45334.html',
    sourceLabel: 'ISO 22810:2010 catalogue page',
    related: [
      { label: 'What makes a watch a dive watch', href: '/learn/watch-types/#dive-watches' },
    ],
  },
  {
    id: 'iso-3159',
    name: 'ISO 3159:2009, wrist chronometers',
    kind: 'Standard',
    appliesTo: 'The definition of the word chronometer for a wristwatch with a spring balance.',
    summary:
      'ISO 3159 defines what a wrist chronometer is, its categories, its test programme and its minimum requirements. On its own it certifies nothing. Certification bodies, COSC in Switzerland, test against it.',
    requirements: [
      'Rate limits, positions and temperatures for the acceptance test are set by the standard.',
      'The current edition is the second edition, published in 2009. It replaced the 1976 edition.',
    ],
    sourceUrl: 'https://www.iso.org/standard/54804.html',
    sourceLabel: 'ISO 3159:2009 catalogue page',
    related: [
      { label: 'COSC Chronometer Certified', href: '#entry-cosc' },
    ],
  },
  {
    id: 'cosc',
    name: 'COSC Chronometer Certified',
    kind: 'Certification',
    appliesTo: 'Usually a bare movement, before it is cased up. A finished watch can behave differently.',
    summary:
      'The Contrôle officiel suisse des chronomètres has certified movements against ISO 3159 since 1976. Each certified movement carries a number and a certificate. COSC also offers a newer Excellence level, tested on the finished watch in conditions closer to wear.',
    requirements: [
      'Chronometer Certified: average rate between −4 and +6 seconds a day.',
      'Tested in 5 positions and at 3 temperatures: 8°C, 23°C and 38°C, over about two weeks of measurements.',
      'Excellence Chronometer Certified: between −2 and +4 seconds a day on the finished watch, in 6 semi-dynamic positions, with magnetic resistance tested at 200 gauss and the stated power reserve checked.',
    ],
    sourceUrl: 'https://www.cosc.swiss/cosc-certifications',
    sourceLabel: 'COSC certifications page',
    related: [
      { label: 'ISO 3159:2009, wrist chronometers', href: '#entry-iso-3159' },
    ],
  },
  {
    id: 'iso-764',
    name: 'ISO 764:2002, magnetic-resistant watches',
    kind: 'Standard',
    appliesTo: 'The whole watch, exposed to a defined magnetic field.',
    summary:
      'ISO 764 sets the minimum requirement for a watch to be called magnetic resistant. It is a modest field by modern standards. Watches that pass a far stronger field usually say so separately, with their own figure.',
    requirements: [
      'Exposed three times to a direct current magnetic field of 4,800 A/m, about 60 gauss.',
      'The rate after exposure must stay within ±30 seconds a day of the rate before it.',
    ],
    sourceUrl: 'https://www.iso.org/standard/23033.html',
    sourceLabel: 'ISO 764:2002 catalogue page',
    related: [
      { label: "ISO 6425:2018, divers' watches", href: '/learn/standards/in-the-water/#entry-iso-6425' },
    ],
  },
  {
    id: 'iso-1413',
    name: 'ISO 1413:2016, shock-resistant wrist watches',
    kind: 'Standard',
    appliesTo: 'The whole watch, struck and dropped under set conditions.',
    summary:
      'ISO 1413:2016 specifies the minimum requirements and the test method for a watch to be called shock resistant. ISO 6425 relies on it for the shock part of a divers\' watch test.',
    requirements: [
      'Set impacts to the case side and to the crystal, delivered by a swinging hammer of set mass and speed.',
      'A free fall test onto a hard horizontal surface.',
      'The watch must keep time within the limits the standard sets after these shocks.',
    ],
    sourceUrl: 'https://www.iso.org/standard/62753.html',
    sourceLabel: 'ISO 1413:2016 catalogue page',
    related: [
      { label: "ISO 6425:2018, divers' watches", href: '/learn/standards/in-the-water/#entry-iso-6425' },
    ],
  },
  {
    id: 'swiss-made',
    name: 'Swiss Made',
    kind: 'Law',
    appliesTo: 'A claim of origin, judged on the watch as a whole. It is not a precision test.',
    summary:
      'The words Swiss or Switzerland on a watch are governed by a Swiss federal ordinance, first issued in 1971 and tightened with effect from 2017. It sets where development, casing up and final inspection happen, and where the money is spent.',
    requirements: [
      'Technical development of the watch as a whole is carried out in Switzerland.',
      'Its movement is Swiss, it is cased up in Switzerland, and the manufacturer inspects the finished watch in Switzerland.',
      'At least 60% of manufacturing costs are incurred in Switzerland.',
      'A Swiss movement must also be assembled and inspected in Switzerland, meet the 60% cost rule, and have Swiss-made constituent parts worth at least 50% of the value of all its parts, assembly excluded.',
    ],
    sourceUrl: 'https://www.fedlex.admin.ch/eli/cc/1971/1908_1915_1915/en',
    sourceLabel: 'Swiss federal ordinance SR 232.119 (Fedlex)',
    related: [
      { label: 'Brands', href: '/brands/' },
    ],
  },
  {
    id: 'geneva-seal',
    name: 'Poinçon de Genève (Geneva Seal)',
    kind: 'Certification',
    appliesTo: 'A finished watch whose movement was made, assembled and regulated in the canton of Geneva. The hallmark dates to 1886.',
    summary:
      'A voluntary, cantonal certification. It covers where the watch was finished, how the movement is finished, and how the finished watch performs. Precision is tested on the cased watch, not on a bare movement.',
    requirements: [
      'Assembled, adjusted, cased up and inspected in the canton of Geneva, with strict finishing criteria for every movement component, visible or hidden.',
      'Accuracy: tested for seven days under simulated wearing conditions. Total rate deviation must not exceed one minute over that period, or the maker\'s stated specification if that is tighter.',
      'Water resistance verified by dry pressure and vacuum tests, power reserve at least the value the maker states, and every function tested over a complete cycle.',
    ],
    sourceUrl: 'https://www.poincondegeneve.ch/en/performance',
    sourceLabel: 'Poinçon de Genève, performance criteria',
  },
  {
    id: 'metas',
    name: 'METAS Master Chronometer',
    kind: 'Certification',
    appliesTo: 'A finished watch and its movement, tested separately and together.',
    summary:
      'Introduced by Omega with the Swiss Federal Institute of Metrology (METAS) in 2015, and used by Omega for most of its mechanical watches. It goes beyond a COSC movement test by testing the cased watch, including resistance to strong magnetic fields.',
    requirements: [
      'Eight tests over 10 days, covering accuracy, water resistance, power reserve and temperature fluctuation.',
      'Magnetic resistance tested to 15,000 gauss, about 250 times the field in ISO 764.',
      'Accuracy criteria tighter than the COSC movement limits, applied to the watch as worn.',
    ],
    sourceUrl: 'https://www.omegawatches.com/en-us/world-of-omega/watchmaking/the-master-chronometer-certification/',
    sourceLabel: 'Omega, the Master Chronometer certification',
    related: [
      { label: 'Brand: Omega', href: '/brands/omega/' },
    ],
  },
];

export interface StandardCategory {
  /** Route segment under /learn/standards/. */
  slug: string;
  heading: string;
  /** One-line scope shown on the hub card. */
  scope: string;
  intro: string;
  ids: string[];
}

/**
 * Standards categories, in reading order (copy spec section 18). Adding a
 * category is one row here; the hub cards, category routes, sitemap paths,
 * search hrefs and the legacy-anchor redirect all derive from this array.
 */
export const STANDARD_GROUPS: StandardCategory[] = [
  {
    slug: 'in-the-water',
    heading: 'In the water',
    scope: "Water-resistance markings, and the standard for a divers' watch.",
    intro: 'Two different standards. One is about a pressure figure. The other is about a tool for diving.',
    ids: ['iso-22810', 'iso-6425'],
  },
  {
    slug: 'keeping-time',
    heading: 'Keeping time',
    scope: 'The chronometer definition, and the certifications that test against it.',
    intro: 'A standard defines the word chronometer. A certification body checks one movement, or one watch, against it.',
    ids: ['iso-3159', 'cosc', 'metas'],
  },
  {
    slug: 'knocks-and-magnets',
    heading: 'Knocks and magnets',
    scope: 'Shock resistance and magnetic resistance.',
    intro: 'Small standards with narrow jobs. Each one says what field or what blow a watch survived, and what still had to hold afterwards.',
    ids: ['iso-764', 'iso-1413'],
  },
  {
    slug: 'where-it-was-made',
    heading: 'Where it was made, and how well it was finished',
    scope: 'Swiss Made by law, and the Geneva Seal as a voluntary certification.',
    intro: 'Origin is a matter of law in Switzerland. Finishing and provenance can also be certified, voluntarily.',
    ids: ['swiss-made', 'geneva-seal'],
  },
];

/** Category slug for each standard entry id, derived from STANDARD_GROUPS. */
export const STANDARD_CATEGORY_BY_ENTRY_ID: ReadonlyMap<string, string> = new Map(
  STANDARD_GROUPS.flatMap((group) => group.ids.map((id) => [id, group.slug] as const)),
);

/** Canonical deep link to one standard entry on its category page. */
export function standardEntryHref(entryId: string): string {
  const category = STANDARD_CATEGORY_BY_ENTRY_ID.get(entryId);
  return category
    ? `/learn/standards/${category}/#entry-${entryId}`
    : `/learn/standards/#entry-${entryId}`;
}

/** First sentence of a piece of prose (up to and including the first full stop). */
export function firstSentence(text: string): string {
  const normalised = text.replace(/\s+/g, ' ').trim();
  const match = normalised.match(/^[^.!?]*[.!?]/);
  return match ? match[0].trim() : normalised;
}

/** Truncate at a word boundary to at most `max` characters (no trailing ellipsis added). */
export function truncateAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trim();
}
