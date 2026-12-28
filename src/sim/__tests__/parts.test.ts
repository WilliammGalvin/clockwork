import { describe, expect, test } from 'vitest';
import {
  EXAMPLE_TRAIN,
  PART_BY_SLUG,
  PART_DEFS,
  planeTable,
} from '../../data/parts';
import type { ElementDef, PartDef } from '../../data/types';
import { chainState, couplingState } from '../session';
import { solveTrain } from '../solver';
import type { Instance } from '../types';

const bySlug = (slug: string): PartDef => {
  const def = PART_BY_SLUG.get(slug);
  if (!def) throw new Error(`missing PartDef: ${slug}`);
  return def;
};

const dist = (a: { x: number; y: number }, b: { x: number; y: number }): number =>
  Math.hypot(a.x - b.x, a.y - b.y);

const placement = (slug: string): { slug: string; x: number; y: number } => {
  const p = EXAMPLE_TRAIN.find((e) => e.slug === slug);
  if (!p) throw new Error(`missing EXAMPLE_TRAIN placement: ${slug}`);
  return p;
};

const elementsOf = (def: PartDef): ElementDef[] =>
  [def.greatWheel, def.wheel, def.pinion].filter(
    (e): e is ElementDef => e !== undefined,
  );

/** The four canonical mating pairs, in power order. */
const MATES: { from: string; fromEl: 'greatWheel' | 'wheel'; to: string }[] = [
  { from: 'mainspring-barrel', fromEl: 'greatWheel', to: 'centre-wheel' },
  { from: 'centre-wheel', fromEl: 'wheel', to: 'third-wheel' },
  { from: 'third-wheel', fromEl: 'wheel', to: 'fourth-wheel' },
  { from: 'fourth-wheel', fromEl: 'wheel', to: 'escape-wheel' },
];

describe('part registry', () => {
  test('12 placeable PartDefs: the 13 Learn slugs minus going-train', () => {
    expect(PART_DEFS).toHaveLength(12);
    expect(PART_BY_SLUG.size).toBe(12);
    expect(PART_BY_SLUG.has('going-train')).toBe(false);
    expect(new Set(PART_DEFS.map((d) => d.slug))).toEqual(
      new Set([
        'mainspring-barrel',
        'centre-wheel',
        'third-wheel',
        'fourth-wheel',
        'escape-wheel',
        'pallet-fork',
        'balance-wheel',
        'hairspring',
        'bridges-and-cocks',
        'mainplate-and-jewels',
        'dial',
        'hands',
      ]),
    );
    for (const def of PART_DEFS) expect(PART_BY_SLUG.get(def.slug)).toBe(def);
  });

  test('canonical tooth counts and leaves', () => {
    expect(bySlug('mainspring-barrel').greatWheel?.teeth).toBe(84);
    expect(bySlug('mainspring-barrel').pinion).toBeUndefined();
    expect(bySlug('mainspring-barrel').wheel).toBeUndefined();

    expect(bySlug('centre-wheel').pinion?.teeth).toBe(12);
    expect(bySlug('centre-wheel').wheel?.teeth).toBe(80);
    expect(bySlug('third-wheel').pinion?.teeth).toBe(10);
    expect(bySlug('third-wheel').wheel?.teeth).toBe(60);
    expect(bySlug('fourth-wheel').pinion?.teeth).toBe(8);
    expect(bySlug('fourth-wheel').wheel?.teeth).toBe(120);
    expect(bySlug('escape-wheel').pinion?.teeth).toBe(10);
    expect(bySlug('escape-wheel').wheel?.teeth).toBe(15);
    expect(bySlug('escape-wheel').clubTeeth).toBe(true);
  });

  test('structural and escapement furniture parts are not geared', () => {
    for (const slug of [
      'pallet-fork',
      'balance-wheel',
      'hairspring',
      'bridges-and-cocks',
      'mainplate-and-jewels',
      'dial',
      'hands',
    ]) {
      const def = bySlug(slug);
      expect(def.geared, slug).toBe(false);
      expect(def.wheel, slug).toBeUndefined();
      expect(def.pinion, slug).toBeUndefined();
      expect(def.greatWheel, slug).toBeUndefined();
      expect(def.clubTeeth, slug).toBeFalsy();
    }
    for (const slug of [
      'mainspring-barrel',
      'centre-wheel',
      'third-wheel',
      'fourth-wheel',
      'escape-wheel',
    ]) {
      expect(bySlug(slug).geared, slug).toBe(true);
    }
  });

  test('canonical periods in seconds', () => {
    expect(bySlug('mainspring-barrel').canonicalPeriodS).toBe(7 * 3600);
    expect(bySlug('centre-wheel').canonicalPeriodS).toBe(3600);
    expect(bySlug('third-wheel').canonicalPeriodS).toBe(450);
    expect(bySlug('fourth-wheel').canonicalPeriodS).toBe(60);
    expect(bySlug('escape-wheel').canonicalPeriodS).toBe(5);
  });

  test('every element pitch radius matches its module and tooth count', () => {
    for (const def of PART_DEFS) {
      for (const el of elementsOf(def)) {
        expect(el.pitchRadiusMm, `${def.slug}:${el.teeth}`).toBeCloseTo(
          (el.moduleMm * el.teeth) / 2,
          12,
        );
      }
    }
  });

  test('module is equal within each mating pair', () => {
    for (const mate of MATES) {
      const driver = bySlug(mate.from)[mate.fromEl];
      const driven = bySlug(mate.to).pinion;
      expect(driver, mate.from).toBeDefined();
      expect(driven, mate.to).toBeDefined();
      expect(driven?.moduleMm).toBe(driver?.moduleMm);
    }
  });

  test('EXAMPLE_TRAIN places the canonical chain at exact mesh distances', () => {
    expect(EXAMPLE_TRAIN.map((p) => p.slug)).toEqual([
      'mainspring-barrel',
      'centre-wheel',
      'third-wheel',
      'fourth-wheel',
      'escape-wheel',
      'pallet-fork',
      'balance-wheel',
    ]);
    for (const mate of MATES) {
      const driver = bySlug(mate.from)[mate.fromEl]!;
      const driven = bySlug(mate.to).pinion!;
      const expected = driver.pitchRadiusMm + driven.pitchRadiusMm;
      const actual = dist(placement(mate.from), placement(mate.to));
      expect(Math.abs(actual - expected), `${mate.from}->${mate.to}`).toBeLessThan(1e-9);
    }
  });

  test('EXAMPLE_TRAIN escapement is coupled and the solved train runs', () => {
    const instances: Instance[] = EXAMPLE_TRAIN.map((p) => ({
      id: `${p.slug}-1`,
      slug: p.slug,
      x: p.x,
      y: p.y,
      shaftAngle: 0,
    }));
    // B3 coupling distances hold (exact placements: zero distance error,
    // well inside the ±3% of R pallet and ±0.15 mm balance tolerances).
    const escapeR = bySlug('escape-wheel').wheel!.pitchRadiusMm;
    const palletActual = dist(placement('escape-wheel'), placement('pallet-fork'));
    expect(Math.abs(palletActual - 1.155 * escapeR)).toBeLessThan(0.03 * escapeR);
    const balanceActual = dist(placement('pallet-fork'), placement('balance-wheel'));
    expect(Math.abs(balanceActual - (3.5 + 0.5))).toBeLessThan(0.15);


    const coupling = couplingState(instances);
    expect(coupling.coupled).toBe(true);
    expect(coupling.palletOk).toBe(true);
    expect(coupling.balanceOk).toBe(true);

    const chain = chainState(instances);
    expect(chain.coupled).toBe(true);
    expect(chain.powered).toBe(true);
    expect(chain.eligible).toBe(true);

    const solved = solveTrain(instances, 'escape-wheel-1');
    expect(solved.conflicts).toEqual([]);
    for (const [slug, periodS] of [
      ['mainspring-barrel', 25200],
      ['centre-wheel', 3600],
      ['third-wheel', 450],
      ['fourth-wheel', 60],
      ['escape-wheel', 5],
    ] as const) {
      const shaft = solved.shafts.get(`${slug}-1`);
      expect(shaft?.state, slug).toBe('running');
      expect(shaft?.periodS, slug).toBe(periodS);
    }
  });

  test('no non-mating wheel/pinion pair sits within mesh tolerance in EXAMPLE_TRAIN', () => {
    const mates = new Set(
      MATES.map((m) => `${m.from}->${m.to}`).concat(
        MATES.map((m) => `${m.to}->${m.from}`),
      ),
    );
    const els: { slug: string; kind: string; el: ElementDef }[] = [];
    for (const def of PART_DEFS) {
      if (def.greatWheel) els.push({ slug: def.slug, kind: 'greatWheel', el: def.greatWheel });
      if (def.wheel) els.push({ slug: def.slug, kind: 'wheel', el: def.wheel });
      if (def.pinion) els.push({ slug: def.slug, kind: 'pinion', el: def.pinion });
    }
    for (const a of els) {
      for (const b of els) {
        if (a.slug >= b.slug) continue;
        const aIsWheel = a.kind !== 'pinion';
        const bIsWheel = b.kind !== 'pinion';
        if (aIsWheel === bIsWheel) continue; // wheel-wheel / pinion-pinion never mesh
        if (mates.has(`${a.slug}->${b.slug}`)) continue;
        const need = a.el.pitchRadiusMm + b.el.pitchRadiusMm;
        const actual = dist(placement(a.slug), placement(b.slug));
        expect(
          Math.abs(actual - need),
          `${a.slug}:${a.kind} vs ${b.slug}:${b.kind}`,
        ).toBeGreaterThan(0.02 * need);
      }
    }
  });

  test('sub-planes: wheel plane differs from pinion plane on every compound part', () => {
    for (const def of PART_DEFS) {
      if (def.wheel && def.pinion) {
        expect(def.wheel.planeY, def.slug).not.toBe(def.pinion.planeY);
      }
    }
  });

  test('mating elements share a sub-plane', () => {
    for (const mate of MATES) {
      const driver = bySlug(mate.from)[mate.fromEl]!;
      const driven = bySlug(mate.to).pinion!;
      expect(driven.planeY, `${mate.from}->${mate.to}`).toBe(driver.planeY);
    }
    expect(bySlug('mainspring-barrel').greatWheel?.planeY).toBe(0);
  });

  test('planeTable mirrors the element sub-planes', () => {
    const table = planeTable();
    expect(table).toHaveLength(12);
    for (const def of PART_DEFS) {
      const row = table.find((r) => r.slug === def.slug);
      expect(row, def.slug).toBeDefined();
      expect(row?.wheelPlaneY).toBe(def.wheel?.planeY ?? def.greatWheel?.planeY);
      expect(row?.pinionPlaneY).toBe(def.pinion?.planeY);
    }
  });

  test('home layers and tray copy are sentence case', () => {
    const layers = new Set(['mainplate', 'gear-train', 'bridges', 'dial-hands']);
    for (const def of PART_DEFS) {
      expect(layers.has(def.homeLayer), def.slug).toBe(true);
      expect(def.trayGroup.length).toBeGreaterThan(0);
      const letters = def.trayLabel.replace(/[^A-Za-z]/g, '');
      const upper = letters.replace(/[^A-Z]/g, '').length;
      expect(letters.length === 0 || upper / letters.length <= 0.8, def.trayLabel).toBe(true);
      expect(def.trayLabel).not.toMatch(/\s[A-Z]{2,}/);
    }
  });
});
