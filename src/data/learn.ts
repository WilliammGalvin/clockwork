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
  'mainspring-barrel': 'Open the mainspring barrel in the simulator',
  'centre-wheel': 'Open the centre wheel in the simulator',
  'third-wheel': 'Open the third wheel in the simulator',
  'fourth-wheel': 'Open the fourth wheel in the simulator',
  'going-train': 'Load the example train and watch it count',
  'escape-wheel': 'Open the escape wheel in the simulator',
  'pallet-fork': 'Open the pallet fork in the simulator',
  'balance-wheel': 'Open the balance wheel in the simulator',
  hairspring: 'Open the hairspring in the simulator',
  'bridges-and-cocks': 'Open bridges and cocks in the simulator',
  'mainplate-and-jewels': 'Open the mainplate in the simulator',
  dial: 'Open the dial in the simulator',
  hands: 'Open the hands in the simulator',
};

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
