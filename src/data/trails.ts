/**
 * Lookup trails (checked understanding Stage 3, copy spec "Lookup trails"):
 * one authored footer line on part pages, watch model pages and timeline
 * entries, linking the two pages that answer the natural next question.
 * Quality over coverage: a page with no genuinely apt pair has no entry
 * here and renders no trail. Every href reuses an existing page or anchor.
 */

export interface TrailLink {
  label: string;
  href: string;
}

const GEAR_RATIOS_TRAIL: TrailLink = {
  label: 'Gear ratios guide: how to calculate a whole train',
  href: '/learn/guides/gear-ratios/#how-do-you-calculate-a-whole-train',
};

function guidedStepTrail(step: number): TrailLink {
  return {
    label: `Guided step ${step}`,
    href: `/learn/guided/${guidedSlug(step)}/`,
  };
}

const GUIDED_SLUGS_BY_STEP: Record<number, string> = {
  1: 'mainspring-barrel',
  2: 'centre-wheel',
  3: 'third-wheel',
  4: 'fourth-wheel',
  5: 'going-train',
  6: 'escape-wheel',
  7: 'pallet-fork',
  8: 'balance-wheel',
  9: 'hairspring',
  11: 'mainplate-and-jewels',
  13: 'hands',
};

function guidedSlug(step: number): string {
  return GUIDED_SLUGS_BY_STEP[step] ?? '';
}

/** Trail by part slug (part reference pages). */
export const PART_TRAILS: Record<string, TrailLink[]> = {
  'mainspring-barrel': [GEAR_RATIOS_TRAIL, guidedStepTrail(1)],
  'centre-wheel': [GEAR_RATIOS_TRAIL, guidedStepTrail(2)],
  'third-wheel': [GEAR_RATIOS_TRAIL, guidedStepTrail(3)],
  'fourth-wheel': [GEAR_RATIOS_TRAIL, guidedStepTrail(4)],
  'going-train': [GEAR_RATIOS_TRAIL, guidedStepTrail(5)],
  'escape-wheel': [GEAR_RATIOS_TRAIL, guidedStepTrail(6)],
  'pallet-fork': [
    {
      label: 'Timeline: Mudge’s lever escapement',
      href: '/learn/timeline/#c-1754-1756-pallet-fork',
    },
    guidedStepTrail(7),
  ],
  'balance-wheel': [
    {
      label: 'Balance wheel clocks, in types of timekeeping',
      href: '/learn/types/balance-wheel/',
    },
    guidedStepTrail(8),
  ],
  hairspring: [
    {
      label: 'Timeline: the spiral hairspring, 1675',
      href: '/learn/timeline/#1675-hairspring',
    },
    guidedStepTrail(9),
  ],
  'mainplate-and-jewels': [
    {
      label: 'Timeline: pierced jewel bearings, 1704',
      href: '/learn/timeline/#1704-mainplate-and-jewels',
    },
    guidedStepTrail(11),
  ],
  hands: [
    {
      label: 'Timeline: the minute hand',
      href: '/learn/timeline/#late-17th-century-hands',
    },
    guidedStepTrail(13),
  ],
};

const DIVE_TRAIL: TrailLink[] = [
  {
    label: 'What makes a watch a dive watch',
    href: '/learn/watch-types/dive-watches/',
  },
  {
    label: 'ISO 6425, the divers’ watch standard',
    href: '/learn/standards/in-the-water/#entry-iso-6425',
  },
];

const GMT_TRAIL: TrailLink[] = [
  { label: 'GMT watches, by function', href: '/learn/watch-types/gmt/' },
  {
    label: 'Pilot and field watches, by function',
    href: '/learn/watch-types/pilot-field/',
  },
];

const PILOT_CHRONOGRAPH_TRAIL: TrailLink[] = [
  {
    label: 'Chronograph watches, by function',
    href: '/learn/watch-types/chronographs/',
  },
  {
    label: 'Pilot and field watches, by function',
    href: '/learn/watch-types/pilot-field/',
  },
];

/** Trail by `${brandSlug}/${modelSlug}` (watch model pages). */
export const MODEL_TRAILS: Record<string, TrailLink[]> = {
  'rolex/submariner': DIVE_TRAIL,
  'omega/seamaster-diver-300m': DIVE_TRAIL,
  'longines/legend-diver': DIVE_TRAIL,
  'rolex/gmt-master-ii': GMT_TRAIL,
  'longines/spirit-zulu-time': GMT_TRAIL,
  'omega/speedmaster-professional': PILOT_CHRONOGRAPH_TRAIL,
  'breguet/type-xx': PILOT_CHRONOGRAPH_TRAIL,
  'seiko/astron': [
    {
      label: 'Quartz clocks, in types of timekeeping',
      href: '/learn/types/quartz-clocks/',
    },
    {
      label: 'Timeline: the Seiko Quartz Astron, 1969',
      href: '/learn/timeline/#1969-seiko-quartz-astron',
    },
  ],
};

/** Trail by timeline entry slug (timeline page entries). */
export const TIMELINE_TRAILS: Record<string, TrailLink[]> = {
  'late-13th-century-verge-escapement': [
    {
      label: 'Mechanical verge clocks, in types of timekeeping',
      href: '/learn/types/mechanical-verge/',
    },
    guidedStepTrail(6),
  ],
  '1675-hairspring': [
    { label: 'The balance wheel', href: '/learn/parts/balance-wheel/' },
    guidedStepTrail(9),
  ],
  '1704-jewel-bearings': [
    {
      label: 'Mainplate and jewels',
      href: '/learn/parts/mainplate-and-jewels/',
    },
    guidedStepTrail(11),
  ],
  'c-1754-1756-lever-escapement': [
    { label: 'The pallet fork', href: '/learn/parts/pallet-fork/' },
    guidedStepTrail(7),
  ],
  '1801-breguet-tourbillon': [
    { label: 'The balance wheel', href: '/learn/parts/balance-wheel/' },
    guidedStepTrail(8),
  ],
  '1934-incabloc': [
    {
      label: 'ISO 1413, shock-resistant watches',
      href: '/learn/standards/knocks-and-magnets/#entry-iso-1413',
    },
    { label: 'The pallet fork', href: '/learn/parts/pallet-fork/' },
  ],
  '1969-seiko-quartz-astron': [
    {
      label: 'Quartz clocks, in types of timekeeping',
      href: '/learn/types/quartz-clocks/',
    },
    { label: 'The balance wheel', href: '/learn/parts/balance-wheel/' },
  ],
  '2006-silicon-hairspring': [
    { label: 'The hairspring', href: '/learn/parts/hairspring/' },
    {
      label: 'ISO 764, magnetic-resistant watches',
      href: '/learn/standards/knocks-and-magnets/#entry-iso-764',
    },
  ],
};
