import { PART_BY_SLUG } from './parts';
import type { PartDef } from './types';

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
