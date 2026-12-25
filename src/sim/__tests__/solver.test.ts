import { describe, expect, test } from 'vitest';
import { EXAMPLE_TRAIN, PART_BY_SLUG } from '../../data/parts';
import type { ElementDef, PartDef } from '../../data/types';
import { solveTrain } from '../solver';
import type { Instance } from '../types';

const inst = (id: string, slug: string, x: number, y: number): Instance => ({
  id,
  slug,
  x,
  y,
  shaftAngle: 0,
});

const el = (teeth: number, planeY: number, moduleMm = 0.25): ElementDef => ({
  teeth,
  moduleMm,
  pitchRadiusMm: (moduleMm * teeth) / 2,
  planeY,
});

const def = (slug: string, wheelTeeth: number, pinionTeeth: number, planeY = 0): PartDef => ({
  slug,
  geared: true,
  wheel: el(wheelTeeth, planeY),
  pinion: el(pinionTeeth, planeY),
  homeLayer: 'gear-train',
  trayGroup: 'Test',
  trayLabel: 'test part',
});

const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number =>
  Math.hypot(a.x - b.x, a.y - b.y);

/** Canonical example-train placements as instances, optionally swapping one slug/def. */
function canonicalInstances(
  swapSlug?: string,
  swapDef?: PartDef,
): { instances: Instance[]; defs: Map<string, PartDef> } {
  const defs = new Map(PART_BY_SLUG);
  if (swapSlug && swapDef) defs.set(swapSlug, swapDef);
  // Recompute chain coordinates from pitch radii (same bearings as parts.ts),
  // so a swapped-in element sits at its true mesh distance.
  const chain: { slug: string; bearingDeg: number }[] = [
    { slug: 'centre-wheel', bearingDeg: 20 },
    { slug: 'third-wheel', bearingDeg: 100 },
    { slug: swapSlug === 'fourth-wheel-spare' ? 'fourth-wheel-spare' : 'fourth-wheel', bearingDeg: 10 },
    { slug: 'escape-wheel', bearingDeg: 110 },
  ];
  const radius = (slug: string, kind: 'wheel' | 'pinion' | 'greatWheel'): number => {
    const d = defs.get(slug)!;
    return (kind === 'greatWheel' ? d.greatWheel : kind === 'wheel' ? d.wheel : d.pinion)!
      .pitchRadiusMm;
  };
  const driverRadius = (slug: string): number =>
    defs.get(slug)!.greatWheel ? radius(slug, 'greatWheel') : radius(slug, 'wheel');
  const instances: Instance[] = [inst('mainspring-barrel', 'mainspring-barrel', 0, 0)];
  let prevSlug = 'mainspring-barrel';
  for (const step of chain) {
    const d = driverRadius(prevSlug) + radius(step.slug, 'pinion');
    const b = (step.bearingDeg * Math.PI) / 180;
    const from = instances[instances.length - 1];
    instances.push(inst(step.slug, step.slug, from.x + d * Math.cos(b), from.y + d * Math.sin(b)));
    prevSlug = step.slug;
  }
  return { instances, defs };
}

describe('solveTrain', () => {
  test('canonicalTrainPeriods', () => {
    const instances = EXAMPLE_TRAIN.map((p) => inst(p.slug, p.slug, p.x, p.y));
    const result = solveTrain(instances, 'escape-wheel');
    expect(result.conflicts).toEqual([]);
    expect(result.firstMissingLink).toBeUndefined();
    for (const { id, periodS } of [
      { id: 'escape-wheel', periodS: 5 },
      { id: 'fourth-wheel', periodS: 60 },
      { id: 'third-wheel', periodS: 450 },
      { id: 'centre-wheel', periodS: 3600 },
      { id: 'mainspring-barrel', periodS: 25200 },
    ]) {
      const shaft = result.shafts.get(id);
      expect(shaft, id).toBeDefined();
      expect(shaft?.state, id).toBe('running');
      expect(shaft?.periodS, id).toBe(periodS);
      expect(shaft?.inConflictCycle, id).toBe(false);
    }
    // Exact signed velocity ratios to the escape shaft.
    expect(result.shafts.get('escape-wheel')?.ratioToEscape).toEqual({ num: 1, den: 1 });
    expect(result.shafts.get('fourth-wheel')?.ratioToEscape).toEqual({ num: -1, den: 12 });
    expect(result.shafts.get('third-wheel')?.ratioToEscape).toEqual({ num: 1, den: 90 });
    expect(result.shafts.get('centre-wheel')?.ratioToEscape).toEqual({ num: -1, den: 720 });
    expect(result.shafts.get('mainspring-barrel')?.ratioToEscape).toEqual({ num: 1, den: 5040 });
  });

  test('wrongSpareStillRuns', () => {
    // 96T fourth-wheel spare (same module) in place of the canonical 120T.
    // Note: plan/audit quote 75 s / 4500 s, which inverts the ratio; with the
    // escape period fixed at 5 s, 96/10 gives 48 s (centre 2880 s) — the train
    // still runs and every implied period drifts, which is the B7 behaviour.
    const spare: PartDef = {
      slug: 'fourth-wheel-spare',
      geared: true,
      pinion: el(8, 2),
      wheel: el(96, 3),
      homeLayer: 'gear-train',
      trayGroup: 'Going train',
      trayLabel: '96-tooth spare wheel',
    };
    const { instances, defs } = canonicalInstances('fourth-wheel-spare', spare);
    const result = solveTrain(instances, 'escape-wheel', defs);
    expect(result.conflicts).toEqual([]);
    const spareShaft = result.shafts.get('fourth-wheel-spare');
    expect(spareShaft?.state).toBe('running');
    expect(spareShaft?.periodS).toBe(48);
    expect(result.shafts.get('centre-wheel')?.state).toBe('running');
    expect(result.shafts.get('centre-wheel')?.periodS).toBe(2880);
    expect(result.shafts.get('escape-wheel')?.periodS).toBe(5);
  });

  test('oddCycleLocks', () => {
    // Distinct wheel/pinion spreads so each pair meshes in exactly one
    // orientation: a.wheel20-b.pinion12, b.wheel30-c.pinion14, c.wheel26-a.pinion10.
    const defs = new Map<string, PartDef>([
      ['cycle-a', def('cycle-a', 20, 10)],
      ['cycle-b', def('cycle-b', 30, 12)],
      ['cycle-c', def('cycle-c', 26, 14)],
      ...PART_BY_SLUG,
    ]);
    // Triangle sides are the three mesh centre distances: 4, 5.5, 4.5 mm.
    const instances = [
      inst('a', 'cycle-a', 0, 0),
      inst('b', 'cycle-b', 4, 0),
      inst('c', 'cycle-c', 0.75, Math.sqrt(4.5 * 4.5 - 0.75 * 0.75)),
    ];
    const result = solveTrain(instances, 'a', defs);
    expect(result.conflicts).toHaveLength(1);
    expect(new Set(result.conflicts[0])).toEqual(new Set(['a', 'b', 'c']));
    for (const id of ['a', 'b', 'c']) {
      expect(result.shafts.get(id)?.state, id).toBe('locked');
      expect(result.shafts.get(id)?.inConflictCycle, id).toBe(true);
      expect(result.shafts.get(id)?.periodS, id).toBeUndefined();
    }
  });

  test('evenCompatibleCycleRuns', () => {
    // Square loop whose signed ratio product is exactly 1:
    // factors -20/10, -10/20, -20/10, -10/20 around the loop.
    const defs = new Map<string, PartDef>([
      ['cycle-a', def('cycle-a', 20, 20)],
      ['cycle-b', def('cycle-b', 10, 10)],
      ['cycle-c', def('cycle-c', 20, 20)],
      ['cycle-d', def('cycle-d', 10, 10)],
      ...PART_BY_SLUG,
    ]);
    const side = 3.75; // every adjacent wheel+pinion pair sums to 2.5 + 1.25
    const instances = [
      inst('a', 'cycle-a', 0, 0),
      inst('b', 'cycle-b', side, 0),
      inst('c', 'cycle-c', side, side),
      inst('d', 'cycle-d', 0, side),
    ];
    const result = solveTrain(instances, 'a', defs);
    expect(result.conflicts).toEqual([]);
    for (const id of ['a', 'b', 'c', 'd']) {
      expect(result.shafts.get(id)?.state, id).toBe('running');
      expect(result.shafts.get(id)?.inConflictCycle, id).toBe(false);
      expect(result.shafts.get(id)?.periodS, id).toBeDefined();
    }
    expect(result.shafts.get('a')?.periodS).toBe(5);
  });

  test('twoBarrelsInTreeRun', () => {
    const at = (slug: string): { x: number; y: number } =>
      EXAMPLE_TRAIN.find((p) => p.slug === slug)!;
    const barrel = at('mainspring-barrel');
    const centre = at('centre-wheel');
    const instances = [
      ...EXAMPLE_TRAIN.map((p) => inst(p.slug, p.slug, p.x, p.y)),
      // Second barrel mirrored across the centre pinion: same true mesh distance.
      inst('barrel-2', 'mainspring-barrel', 2 * centre.x - barrel.x, 2 * centre.y - barrel.y),
    ];
    expect(dist(instances[instances.length - 1]!, instances[1]!)).toBeCloseTo(10.5 + 1.5, 9);
    const result = solveTrain(instances, 'escape-wheel');
    expect(result.conflicts).toEqual([]);
    for (const id of ['mainspring-barrel', 'barrel-2', 'centre-wheel', 'escape-wheel']) {
      expect(result.shafts.get(id)?.state, id).toBe('running');
    }
    expect(result.shafts.get('barrel-2')?.periodS).toBe(25200);
    expect(result.shafts.get('centre-wheel')?.periodS).toBe(3600);
  });

  test('moduleMismatchRefuses', () => {
    const defs = new Map<string, PartDef>([
      [
        'wide-wheel',
        {
          slug: 'wide-wheel',
          geared: true,
          wheel: el(20, 0, 0.25),
          homeLayer: 'gear-train',
          trayGroup: 'Test',
          trayLabel: 'test part',
        },
      ],
      [
        'coarse-pinion',
        {
          slug: 'coarse-pinion',
          geared: true,
          pinion: el(10, 0, 0.5),
          homeLayer: 'gear-train',
          trayGroup: 'Test',
          trayLabel: 'test part',
        },
      ],
      ...PART_BY_SLUG,
    ]);
    // Correct centre distance for the radii (2.5 + 2.5), wrong module pairing.
    const instances = [inst('w', 'wide-wheel', 0, 0), inst('p', 'coarse-pinion', 5, 0)];
    const result = solveTrain(instances, 'p', defs);
    expect(result.conflicts).toEqual([]);
    expect(result.shafts.get('w')?.state).toBe('still');
    expect(result.shafts.get('p')?.state).toBe('still');
    expect(result.shafts.get('w')?.periodS).toBeUndefined();
  });

  test('selfMeshRefused', () => {
    const result = solveTrain([inst('only', 'centre-wheel', 0, 0)], 'only');
    expect(result.conflicts).toEqual([]);
    expect(result.shafts.get('only')?.state).toBe('still');
  });

  test('disconnectedIslandsSolveIndependently', () => {
    const bySlug = new Map(EXAMPLE_TRAIN.map((p) => [p.slug, p]));
    const instances = [
      inst('barrel', 'mainspring-barrel', bySlug.get('mainspring-barrel')!.x, bySlug.get('mainspring-barrel')!.y),
      inst('centre', 'centre-wheel', bySlug.get('centre-wheel')!.x, bySlug.get('centre-wheel')!.y),
      inst('fourth', 'fourth-wheel', bySlug.get('fourth-wheel')!.x, bySlug.get('fourth-wheel')!.y),
      inst('escape', 'escape-wheel', bySlug.get('escape-wheel')!.x, bySlug.get('escape-wheel')!.y),
    ];
    const result = solveTrain(instances, 'escape');
    expect(result.conflicts).toEqual([]);
    // Seeded island runs with its own periods.
    expect(result.shafts.get('escape')?.state).toBe('running');
    expect(result.shafts.get('fourth')?.state).toBe('running');
    expect(result.shafts.get('fourth')?.periodS).toBe(60);
    // The barrel island is unaffected: powered but ungated, no derived period.
    expect(result.shafts.get('barrel')?.state).toBe('ungated');
    expect(result.shafts.get('centre')?.state).toBe('ungated');
    expect(result.shafts.get('barrel')?.periodS).toBeUndefined();
    expect(result.firstMissingLink).toBe('third-wheel');
  });
});
