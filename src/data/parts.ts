import type { ElementDef, PartDef } from './types';

/**
 * Canonical illustrative train (design spec, Global Constraints):
 * barrel great wheel 84T -> centre pinion 12 -> centre wheel 80T ->
 * third pinion 10 -> third wheel 60T -> fourth pinion 8 ->
 * fourth wheel 120T -> escape pinion 10 -> escape wheel 15T (club).
 * Periods: barrel 7 h, centre 1 h, third 7.5 min, fourth 60 s, escape 5 s.
 *
 * One shared module for every mating pair (module mismatch never meshes),
 * so pitchRadiusMm = moduleMm * teeth / 2 throughout. Sub-planes staircase
 * up the train: each compound part's pinion sits on the driver's wheel
 * plane, its own wheel one plane higher, so mates share a plane and no
 * two elements of one part do.
 */
const MODULE_MM = 0.25;

const element = (teeth: number, planeY: number): ElementDef => ({
  teeth,
  moduleMm: MODULE_MM,
  pitchRadiusMm: (MODULE_MM * teeth) / 2,
  planeY,
});

export const PART_DEFS: PartDef[] = [
  {
    slug: 'mainspring-barrel',
    geared: true,
    greatWheel: element(84, 0),
    homeLayer: 'gear-train',
    trayGroup: 'Power',
    trayLabel: '84-tooth great wheel',
    canonicalPeriodS: 7 * 3600,
  },
  {
    slug: 'centre-wheel',
    geared: true,
    pinion: element(12, 0),
    wheel: element(80, 1),
    homeLayer: 'gear-train',
    trayGroup: 'Going train',
    trayLabel: '80-tooth wheel · 12-leaf pinion',
    canonicalPeriodS: 3600,
  },
  {
    slug: 'third-wheel',
    geared: true,
    pinion: element(10, 1),
    wheel: element(60, 2),
    homeLayer: 'gear-train',
    trayGroup: 'Going train',
    trayLabel: '60-tooth wheel · 10-leaf pinion',
    canonicalPeriodS: 450,
  },
  {
    slug: 'fourth-wheel',
    geared: true,
    pinion: element(8, 2),
    wheel: element(120, 3),
    homeLayer: 'gear-train',
    trayGroup: 'Going train',
    trayLabel: '120-tooth wheel · 8-leaf pinion',
    canonicalPeriodS: 60,
  },
  {
    slug: 'escape-wheel',
    geared: true,
    pinion: element(10, 3),
    wheel: element(15, 4),
    clubTeeth: true,
    homeLayer: 'gear-train',
    trayGroup: 'Escapement',
    trayLabel: '15-tooth club wheel · 10-leaf pinion',
    canonicalPeriodS: 5,
  },
  {
    slug: 'pallet-fork',
    geared: false,
    homeLayer: 'gear-train',
    trayGroup: 'Escapement',
    trayLabel: 'On the Gear train layer',
  },
  {
    slug: 'balance-wheel',
    geared: false,
    homeLayer: 'gear-train',
    trayGroup: 'Regulating',
    trayLabel: 'On the Gear train layer',
  },
  {
    slug: 'hairspring',
    geared: false,
    homeLayer: 'gear-train',
    trayGroup: 'Regulating',
    trayLabel: 'On the Gear train layer',
  },
  {
    slug: 'bridges-and-cocks',
    geared: false,
    homeLayer: 'bridges',
    trayGroup: 'Structure',
    trayLabel: 'On the Bridges layer',
  },
  {
    slug: 'mainplate-and-jewels',
    geared: false,
    homeLayer: 'mainplate',
    trayGroup: 'Structure',
    trayLabel: 'On the Mainplate layer',
  },
  {
    slug: 'dial',
    geared: false,
    homeLayer: 'dial-hands',
    trayGroup: 'Dial and hands',
    trayLabel: 'On the Dial and hands layer',
  },
  {
    slug: 'hands',
    geared: false,
    homeLayer: 'dial-hands',
    trayGroup: 'Dial and hands',
    trayLabel: 'On the Dial and hands layer',
  },
];

export const PART_BY_SLUG: Map<string, PartDef> = new Map(
  PART_DEFS.map((def) => [def.slug, def]),
);

/** Derived sub-plane table: one row per PartDef, mirroring its elements. */
export function planeTable(): {
  slug: string;
  wheelPlaneY?: number;
  pinionPlaneY?: number;
}[] {
  return PART_DEFS.map((def) => ({
    slug: def.slug,
    wheelPlaneY: def.wheel?.planeY ?? def.greatWheel?.planeY,
    pinionPlaneY: def.pinion?.planeY,
  }));
}

/**
 * Canonical placements at true mesh distances, computed from the pitch
 * radii above (deterministic layout, not solver output). The barrel sits
 * at the origin; each next shaft is a centre distance away along its
 * segment bearing, so consecutive distances equal the sum of the mating
 * pitch radii exactly. The pallet fork and balance wheel follow east of
 * the escape wheel at the exact B3 coupling distances (below), so the
 * example train is a complete, coupled, runnable build.
 */
const CHAIN: { slug: string; bearingDeg: number }[] = [
  { slug: 'centre-wheel', bearingDeg: 20 },
  { slug: 'third-wheel', bearingDeg: 100 },
  { slug: 'fourth-wheel', bearingDeg: 10 },
  { slug: 'escape-wheel', bearingDeg: 110 },
];

export const EXAMPLE_TRAIN: { slug: string; x: number; y: number }[] = ((): {
  slug: string;
  x: number;
  y: number;
}[] => {
  const placements: { slug: string; x: number; y: number }[] = [
    { slug: 'mainspring-barrel', x: 0, y: 0 },
  ];
  let prevSlug = 'mainspring-barrel';
  for (const step of CHAIN) {
    const prev = PART_BY_SLUG.get(prevSlug)!;
    const next = PART_BY_SLUG.get(step.slug)!;
    const centreDistance =
      (prev.greatWheel ?? prev.wheel)!.pitchRadiusMm + next.pinion!.pitchRadiusMm;
    const bearing = (step.bearingDeg * Math.PI) / 180;
    const from = placements[placements.length - 1];
    placements.push({
      slug: step.slug,
      x: from.x + centreDistance * Math.cos(bearing),
      y: from.y + centreDistance * Math.sin(bearing),
    });
    prevSlug = step.slug;
  }
  // Coupled escapement east of the escape wheel, at the exact B3
  // distances from src/sim/session.ts (kept local here to avoid a
  // data→sim import cycle): escape centre → pallet arbor at 1.155R
  // (R = escape pitch radius; couplingState allows ±3% of R) and
  // pallet arbor → balance staff at fork length + roller jewel radius
  // (3.5 mm + 0.5 mm; tolerance ±0.15 mm).
  const escape = placements[placements.length - 1]!;
  const escapeR = PART_BY_SLUG.get('escape-wheel')!.wheel!.pitchRadiusMm;
  const palletDistanceMm = 1.155 * escapeR;
  const balanceDistanceMm = 3.5 + 0.5;
  const fork = { x: escape.x + palletDistanceMm, y: escape.y };
  placements.push({ slug: 'pallet-fork', x: fork.x, y: fork.y });
  placements.push({
    slug: 'balance-wheel',
    x: fork.x + balanceDistanceMm,
    y: fork.y,
  });
  return placements;
})();

export interface DemoPlacement {
  slug: string;
  x: number;
  y: number;
}

/**
 * Placements for an embedded isolated-part demo (simulator refactor
 * Phase 4): the canonical example train — a genuinely running build
 * through the real solver/motion — plus, for parts the example train
 * does not contain, that part at its canonical position (dial and
 * hands on the centre arbor they ride on, bridges and hairspring at
 * the balance they cap/anchor to, mainplate furniture at the plate
 * origin). Geared and escapement parts are already in the train.
 */
export function isolatedDemoPlacements(slug: string): DemoPlacement[] {
  const base = EXAMPLE_TRAIN.map((p) => ({ ...p }));
  const at = (s: string): DemoPlacement => base.find((p) => p.slug === s)!;
  switch (slug) {
    case 'dial': {
      const c = at('centre-wheel');
      return [...base, { slug: 'dial', x: c.x, y: c.y }];
    }
    case 'hands': {
      const c = at('centre-wheel');
      return [...base, { slug: 'hands', x: c.x, y: c.y }];
    }
    case 'bridges-and-cocks': {
      const b = at('balance-wheel');
      return [...base, { slug: 'bridges-and-cocks', x: b.x, y: b.y }];
    }
    case 'hairspring': {
      const b = at('balance-wheel');
      return [...base, { slug: 'hairspring', x: b.x, y: b.y }];
    }
    case 'mainplate-and-jewels':
      return [...base, { slug: 'mainplate-and-jewels', x: 0, y: 0 }];
    default:
      return base;
  }
}
