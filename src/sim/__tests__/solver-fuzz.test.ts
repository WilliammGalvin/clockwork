import { describe, expect, test } from 'vitest';
import { PART_BY_SLUG } from '../../data/parts';
import type { ElementDef, PartDef } from '../../data/types';
import { solveTrain } from '../solver';
import type { Instance, Rational, SolveResult } from '../types';

/**
 * Seeded property/fuzz invariants for solveTrain (plan Task 2).
 *
 * The expected mesh graph is rebuilt here with exact BigInt rationals, so
 * ratio checks never inherit the solver's floating-point rational
 * arithmetic. Invariants per graph: termination <1s, determinism across
 * two runs, no NaN/Infinity anywhere, reduced integer ratios, consistent
 * components run (when escapement-seeded) with oracle ratios/periods, and
 * inconsistent components lock with a reported cycle whose exact signed
 * product is not 1.
 */

// ---------- seeded PRNG (mulberry32) ----------

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(rng: () => number, pool: readonly T[]): T =>
  pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))]!;

// ---------- exact BigInt rationals ----------

interface BigRational {
  num: bigint;
  den: bigint;
}

function bigGcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x === 0n ? 1n : x;
}

function bigRational(num: bigint, den: bigint): BigRational {
  let n = num;
  let d = den;
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = bigGcd(n, d);
  return { num: n / g, den: d / g };
}

const bigMul = (a: BigRational, b: BigRational): BigRational =>
  bigRational(a.num * b.num, a.den * b.den);

const bigEqual = (a: BigRational, b: BigRational): boolean => a.num === b.num && a.den === b.den;

const bigInverse = (a: BigRational): BigRational => bigRational(a.den, a.num);

// ---------- independent oracle mesh graph ----------

interface OracleEdge {
  aId: string;
  bId: string;
  /** Signed factor a->b as an exact rational: -teethA/teethB. */
  factorAtoB: BigRational;
  index: number;
}

interface ElementRef {
  kind: 'wheel' | 'pinion';
  el: ElementDef;
}

function oracleElements(def: PartDef | undefined): ElementRef[] {
  if (!def || !def.geared) return [];
  const refs: ElementRef[] = [];
  if (def.greatWheel) refs.push({ kind: 'wheel', el: def.greatWheel });
  if (def.wheel) refs.push({ kind: 'wheel', el: def.wheel });
  if (def.pinion) refs.push({ kind: 'pinion', el: def.pinion });
  if (def.slug === 'escape-wheel') return refs.filter((r) => r.el !== def.wheel);
  return refs;
}

function oracleEdges(instances: Instance[], defs: ReadonlyMap<string, PartDef>): OracleEdge[] {
  const edges: OracleEdge[] = [];
  const elements = instances.map((i) => oracleElements(defs.get(i.slug)));
  for (let i = 0; i < instances.length; i++) {
    for (let j = i + 1; j < instances.length; j++) {
      const a = instances[i]!;
      const b = instances[j]!;
      if (a.id === b.id) continue;
      const centreDist = Math.hypot(a.x - b.x, a.y - b.y);
      for (const ea of elements[i]!) {
        for (const eb of elements[j]!) {
          if (ea.kind === eb.kind) continue;
          if (ea.el.moduleMm !== eb.el.moduleMm) continue;
          if (Math.abs(ea.el.planeY - eb.el.planeY) >= 1) continue;
          const sum = ea.el.pitchRadiusMm + eb.el.pitchRadiusMm;
          if (Math.abs(centreDist - sum) > 0.02 * sum + 1e-12) continue;
          edges.push({
            aId: a.id,
            bId: b.id,
            factorAtoB: bigRational(BigInt(-ea.el.teeth), BigInt(eb.el.teeth)),
            index: edges.length,
          });
        }
      }
    }
  }
  return edges;
}

function componentsOf(
  instances: Instance[],
  edges: OracleEdge[],
): { ids: string[]; edges: OracleEdge[] }[] {
  const adjacency = new Map<string, OracleEdge[]>();
  for (const i of instances) adjacency.set(i.id, []);
  for (const e of edges) {
    adjacency.get(e.aId)!.push(e);
    adjacency.get(e.bId)!.push(e);
  }
  const visited = new Set<string>();
  const out: { ids: string[]; edges: OracleEdge[] }[] = [];
  for (const start of instances) {
    if (visited.has(start.id)) continue;
    const ids: string[] = [];
    const queue = [start.id];
    visited.add(start.id);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      ids.push(cur);
      for (const e of adjacency.get(cur) ?? []) {
        const next = e.aId === cur ? e.bId : e.aId;
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    const set = new Set(ids);
    out.push({ ids, edges: edges.filter((e) => set.has(e.aId)) });
  }
  return out;
}

/** BFS ratios from root; also reports whether every edge agrees with them. */
function oracleRatios(
  ids: string[],
  edges: OracleEdge[],
  rootId: string,
): { ratio: Map<string, BigRational>; consistent: boolean } {
  const ratio = new Map<string, BigRational>([[rootId, { num: 1n, den: 1n }]]);
  const queue = [rootId];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curRatio = ratio.get(cur)!;
    for (const e of edges) {
      let next: string | undefined;
      let factor: BigRational | undefined;
      if (e.aId === cur) {
        next = e.bId;
        factor = e.factorAtoB;
      } else if (e.bId === cur) {
        next = e.aId;
        factor = bigInverse(e.factorAtoB);
      }
      if (next === undefined || factor === undefined || ratio.has(next)) continue;
      ratio.set(next, bigMul(curRatio, factor));
      queue.push(next);
    }
  }
  let consistent = true;
  for (const e of edges) {
    const implied = bigMul(ratio.get(e.aId)!, e.factorAtoB);
    const actual = ratio.get(e.bId)!;
    if (!implied || !actual || !bigEqual(implied, actual)) consistent = false;
  }
  expect(new Set(ratio.keys())).toEqual(new Set(ids));
  return { ratio, consistent };
}

/**
 * For a reported conflict cycle (in path order, closing edge wraps), verify
 * it is a simple cycle in the oracle graph and that no choice of distinct
 * parallel edges makes its exact signed product 1 (i.e. it really is the
 * locked, inconsistent loop).
 */
function expectInconsistentCycle(
  cycle: string[],
  edges: OracleEdge[],
  label: string,
): void {
  expect(cycle.length, label).toBeGreaterThanOrEqual(2);
  expect(new Set(cycle).size, label).toBe(cycle.length);
  const legs: OracleEdge[][] = [];
  for (let k = 0; k < cycle.length; k++) {
    const from = cycle[k]!;
    const to = cycle[(k + 1) % cycle.length]!;
    const candidates = edges.filter(
      (e) =>
        (e.aId === from && e.bId === to) || (e.aId === to && e.bId === from),
    );
    expect(candidates.length, `${label}: leg ${from}->${to} must mesh`).toBeGreaterThan(0);
    legs.push(candidates);
  }
  // Enumerate parallel-edge choices; every product must differ from 1.
  const walk = (leg: number, used: Set<number>, acc: BigRational): boolean => {
    if (leg === legs.length) return bigEqual(acc, { num: 1n, den: 1n });
    const from = cycle[leg]!;
    for (const e of legs[leg]!) {
      if (used.has(e.index)) continue;
      const factor = e.aId === from ? e.factorAtoB : bigInverse(e.factorAtoB);
      used.add(e.index);
      const hit = walk(leg + 1, used, bigMul(acc, factor));
      used.delete(e.index);
      if (hit) return true;
    }
    return false;
  };
  expect(
    walk(0, new Set(), { num: 1n, den: 1n }),
    `${label}: reported cycle product must not be exactly 1`,
  ).toBe(false);
}

// ---------- invariant assertions over one graph ----------

interface FuzzGraph {
  instances: Instance[];
  defs: Map<string, PartDef>;
  coupledEscapeId?: string;
}

const serialize = (result: SolveResult): string =>
  JSON.stringify({
    shafts: [...result.shafts.entries()].sort(([a], [b]) => (a < b ? -1 : 1)),
    conflicts: result.conflicts,
    firstMissingLink: result.firstMissingLink,
  });

function assertInvariants(graph: FuzzGraph, label: string): { states: string[] } {
  const { instances, defs, coupledEscapeId } = graph;
  const start = performance.now();
  const first = solveTrain(instances, coupledEscapeId, defs);
  const elapsedMs = performance.now() - start;
  expect(elapsedMs, `${label}: solver must terminate <1s`).toBeLessThan(1000);

  const second = solveTrain(instances, coupledEscapeId, defs);
  expect(serialize(second), `${label}: two runs must be identical`).toBe(serialize(first));

  expect(first.shafts.size, `${label}: one shaft state per instance`).toBe(instances.length);

  const states: string[] = [];
  for (const inst of instances) {
    const shaft = first.shafts.get(inst.id);
    expect(shaft, `${label}: shaft for ${inst.id}`).toBeDefined();
    states.push(shaft!.state);
    expect(Number.isFinite(shaft!.periodS ?? 1), `${label}: period finite`).toBe(true);
    const ratio: Rational | undefined = shaft!.ratioToEscape;
    if (ratio !== undefined) {
      expect(Number.isInteger(ratio.num), `${label}: ratio num integer`).toBe(true);
      expect(Number.isInteger(ratio.den), `${label}: ratio den integer`).toBe(true);
      expect(ratio.den, `${label}: ratio den positive`).toBeGreaterThan(0);
      expect(ratio.num, `${label}: ratio num nonzero`).not.toBe(0);
      expect(
        bigGcd(BigInt(Math.abs(ratio.num)), BigInt(ratio.den)),
        `${label}: ratio reduced`,
      ).toBe(1n);
    }
    if (shaft!.state === 'running') {
      expect(ratio, `${label}: running has ratio`).toBeDefined();
      expect(shaft!.periodS, `${label}: running has period`).toBeDefined();
      expect(shaft!.periodS!, `${label}: period positive`).toBeGreaterThan(0);
    } else {
      expect(ratio, `${label}: non-running has no ratio`).toBeUndefined();
      expect(shaft!.periodS, `${label}: non-running has no period`).toBeUndefined();
    }
  }

  const edges = oracleEdges(instances, defs);
  const slugOf = new Map(instances.map((i) => [i.id, i.slug]));
  for (const comp of componentsOf(instances, edges)) {
    const seeded = coupledEscapeId !== undefined && comp.ids.includes(coupledEscapeId);
    const rootId = seeded ? coupledEscapeId! : comp.ids[0]!;
    const { ratio, consistent } = oracleRatios(comp.ids, comp.edges, rootId);
    const compConflicts = first.conflicts.filter((c) => comp.ids.includes(c[0]!));
    if (!consistent) {
      for (const id of comp.ids) {
        expect(first.shafts.get(id)?.state, `${label}: inconsistent comp locks ${id}`).toBe(
          'locked',
        );
      }
      expect(compConflicts.length, `${label}: inconsistent comp reports a cycle`).toBeGreaterThan(0);
      for (const cycle of compConflicts) {
        for (const id of cycle) {
          expect(comp.ids, `${label}: cycle inside component`).toContain(id);
          expect(first.shafts.get(id)?.inConflictCycle, `${label}: cycle member flagged`).toBe(
            true,
          );
        }
        expectInconsistentCycle(cycle, comp.edges, `${label}: cycle ${cycle.join(',')}`);
      }
    } else {
      expect(compConflicts, `${label}: consistent comp has no conflict`).toEqual([]);
      const hasBarrel = comp.ids.some(
        (id) => defs.get(slugOf.get(id)!)?.greatWheel !== undefined,
      );
      for (const id of comp.ids) {
        const shaft = first.shafts.get(id)!;
        if (seeded && comp.ids.length > 1) {
          expect(shaft.state, `${label}: seeded consistent runs ${id}`).toBe('running');
          const expected = ratio.get(id)!;
          expect(BigInt(shaft.ratioToEscape!.num), `${label}: ratio num ${id}`).toBe(expected.num);
          expect(BigInt(shaft.ratioToEscape!.den), `${label}: ratio den ${id}`).toBe(expected.den);
          const expectedPeriod = (5 * Number(expected.den)) / Number(expected.num < 0n ? -expected.num : expected.num);
          expect(
            Math.abs(shaft.periodS! - expectedPeriod),
            `${label}: period ${id}`,
          ).toBeLessThanOrEqual(Math.abs(expectedPeriod) * 1e-9 + 1e-12);
        } else if (!seeded && hasBarrel && comp.ids.length > 1) {
          expect(shaft.state, `${label}: barrel comp ungated ${id}`).toBe('ungated');
        } else {
          expect(shaft.state, `${label}: unseeded/lone comp still ${id}`).toBe('still');
        }
      }
    }
  }
  return { states };
}

// ---------- seeded graph generator ----------

const TEETH_POOL = [8, 10, 12, 15, 60, 80, 84, 120] as const;
const MODULE_POOL = [0.25, 0.25, 0.25, 0.5] as const;

const element = (teeth: number, moduleMm: number, planeY: number): ElementDef => ({
  teeth,
  moduleMm,
  pitchRadiusMm: (moduleMm * teeth) / 2,
  planeY,
});

function generateGraph(seed: number): FuzzGraph {
  const rng = mulberry32(seed);
  const count = 1 + Math.floor(rng() * 12);
  const defs = new Map<string, PartDef>(PART_BY_SLUG);
  const instances: Instance[] = [];

  for (let i = 0; i < count; i++) {
    const slug = `fuzz-${seed}-${i}`;
    const id = `${slug}-shaft`;
    const isBarrel = rng() < 0.15;
    const wheelTeeth = pick(rng, TEETH_POOL);
    const pinionTeeth = pick(rng, TEETH_POOL);
    let moduleMm: number = pick(rng, MODULE_POOL);
    let basePlane = Math.floor(rng() * 3);
    let x = 0;
    let y = 0;

    let cyclePlaced = false;
    if (i >= 2 && !isBarrel && rng() < 0.4) {
      // Close a triangle: place this shaft meshing two existing shafts at
      // once (circle-circle intersection), exercising cycle locking.
      for (let attempt = 0; attempt < 8 && !cyclePlaced; attempt++) {
        const m1 = pick(rng, instances);
        const m2 = pick(rng, instances);
        if (m2.id === m1.id) continue;
        const d1def = defs.get(m1.slug)!;
        const d2def = defs.get(m2.slug)!;
        const w1 = d1def.greatWheel ?? d1def.wheel;
        const w2 = d2def.greatWheel ?? d2def.wheel;
        const p1 = d1def.pinion;
        const p2 = d2def.pinion;
        let dist1 = 0;
        let dist2 = 0;
        if (
          w1 && w2 && w1.moduleMm === w2.moduleMm && w1.planeY === w2.planeY && rng() < 0.7
        ) {
          moduleMm = w1.moduleMm;
          basePlane = w1.planeY;
          dist1 = pinionTeeth * (moduleMm / 2) + w1.pitchRadiusMm;
          dist2 = pinionTeeth * (moduleMm / 2) + w2.pitchRadiusMm;
        } else if (p1 && p2 && p1.moduleMm === p2.moduleMm && p1.planeY === p2.planeY) {
          moduleMm = p1.moduleMm;
          basePlane = p1.planeY - 1;
          dist1 = wheelTeeth * (moduleMm / 2) + p1.pitchRadiusMm;
          dist2 = wheelTeeth * (moduleMm / 2) + p2.pitchRadiusMm;
        } else {
          continue;
        }
        const dx = m2.x - m1.x;
        const dy = m2.y - m1.y;
        const D = Math.hypot(dx, dy);
        if (D === 0 || D >= dist1 + dist2 || D <= Math.abs(dist1 - dist2)) continue;
        const a = (dist1 * dist1 - dist2 * dist2 + D * D) / (2 * D);
        const h = Math.sqrt(Math.max(0, dist1 * dist1 - a * a));
        const xm = m1.x + (a * dx) / D;
        const ym = m1.y + (a * dy) / D;
        const sign = rng() < 0.5 ? 1 : -1;
        x = xm + sign * (h * dy) / D;
        y = ym - sign * (h * dx) / D;
        cyclePlaced = true;
      }
    }

    if (i > 0 && !cyclePlaced && rng() < 0.7) {
      // Place at (near) a true mesh distance from a random existing shaft.
      const mate = pick(rng, instances);
      const mateDef = defs.get(mate.slug)!;
      const mateWheel = mateDef.greatWheel ?? mateDef.wheel;
      const matePinion = mateDef.pinion;
      const newWheelToMatePinion = matePinion !== undefined && (mateWheel === undefined || rng() < 0.5);
      if (newWheelToMatePinion && matePinion) {
        moduleMm = matePinion.moduleMm;
        basePlane = matePinion.planeY - 1;
        const distMm = wheelTeeth * (moduleMm / 2) + matePinion.pitchRadiusMm;
        const jitter = rng() < 0.75 ? 1 + (rng() - 0.5) * 0.03 : 1 + (rng() - 0.5) * 0.3;
        const bearing = rng() * Math.PI * 2;
        x = mate.x + distMm * jitter * Math.cos(bearing);
        y = mate.y + distMm * jitter * Math.sin(bearing);
      } else if (mateWheel) {
        moduleMm = mateWheel.moduleMm;
        basePlane = mateWheel.planeY;
        const distMm = pinionTeeth * (moduleMm / 2) + mateWheel.pitchRadiusMm;
        const jitter = rng() < 0.75 ? 1 + (rng() - 0.5) * 0.03 : 1 + (rng() - 0.5) * 0.3;
        const bearing = rng() * Math.PI * 2;
        x = mate.x + distMm * jitter * Math.cos(bearing);
        y = mate.y + distMm * jitter * Math.sin(bearing);
      } else {
        x = (rng() - 0.5) * 80;
        y = (rng() - 0.5) * 80;
      }
    } else if (i > 0) {
      x = (rng() - 0.5) * 80;
      y = (rng() - 0.5) * 80;
    }

    const def: PartDef = isBarrel
      ? {
          slug,
          geared: true,
          greatWheel: element(wheelTeeth, moduleMm, basePlane),
          homeLayer: 'gear-train',
          trayGroup: 'Fuzz',
          trayLabel: 'fuzz barrel',
        }
      : {
          slug,
          geared: true,
          wheel: element(wheelTeeth, moduleMm, basePlane + 1),
          pinion: element(pinionTeeth, moduleMm, basePlane),
          homeLayer: 'gear-train',
          trayGroup: 'Fuzz',
          trayLabel: 'fuzz compound',
        };
    defs.set(slug, def);
    instances.push({ id, slug, x, y, shaftAngle: 0 });
  }

  const coupledEscapeId =
    rng() < 0.6 ? pick(rng, instances).id : undefined;
  return { instances, defs, coupledEscapeId };
}

// ---------- tests ----------

describe('solver fuzz invariants', () => {
  test('seededRandomGraphsHoldInvariants', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const graph = generateGraph(seed);
      const { states } = assertInvariants(graph, `seed ${seed}`);
      for (const s of states) seen.add(s);
    }
    // The corpus must actually exercise meshes and cycle locks, not just
    // isolated shafts.
    expect(seen.has('running')).toBe(true);
    expect(seen.has('locked')).toBe(true);
  });

  test('selfMeshRefused', () => {
    const graph: FuzzGraph = {
      instances: [{ id: 'only', slug: 'centre-wheel', x: 0, y: 0, shaftAngle: 0 }],
      defs: new Map(PART_BY_SLUG),
      coupledEscapeId: 'only',
    };
    const result = solveTrain(graph.instances, 'only', graph.defs);
    expect(result.conflicts).toEqual([]);
    expect(result.shafts.get('only')?.state).toBe('still');
    assertInvariants(graph, 'self-mesh');
  });

  test('twoPinionsOneWheelRun', () => {
    const defs = new Map<string, PartDef>(PART_BY_SLUG);
    defs.set('fuzz-driver', {
      slug: 'fuzz-driver',
      geared: true,
      wheel: element(60, 0.25, 1),
      homeLayer: 'gear-train',
      trayGroup: 'Fuzz',
      trayLabel: 'fuzz driver',
    });
    defs.set('fuzz-driven', {
      slug: 'fuzz-driven',
      geared: true,
      pinion: element(10, 0.25, 1),
      homeLayer: 'gear-train',
      trayGroup: 'Fuzz',
      trayLabel: 'fuzz driven',
    });
    const rDriver = 7.5;
    const rPinion = 1.25;
    const graph: FuzzGraph = {
      instances: [
        { id: 'driver', slug: 'fuzz-driver', x: 0, y: 0, shaftAngle: 0 },
        { id: 'pinion-a', slug: 'fuzz-driven', x: rDriver + rPinion, y: 0, shaftAngle: 0 },
        { id: 'pinion-b', slug: 'fuzz-driven', x: -(rDriver + rPinion), y: 0, shaftAngle: 0 },
      ],
      defs,
      coupledEscapeId: 'driver',
    };
    const result = solveTrain(graph.instances, 'driver', defs);
    expect(result.conflicts).toEqual([]);
    for (const id of ['driver', 'pinion-a', 'pinion-b']) {
      expect(result.shafts.get(id)?.state, id).toBe('running');
    }
    expect(result.shafts.get('pinion-a')?.ratioToEscape).toEqual({ num: -6, den: 1 });
    expect(result.shafts.get('pinion-b')?.periodS).toBeCloseTo(5 / 6, 12);
    assertInvariants(graph, 'two-pinions-one-wheel');
  });

  test('tooth999SpareRunsWithExactRatio', () => {
    const defs = new Map<string, PartDef>(PART_BY_SLUG);
    defs.set('fuzz-spare-999', {
      slug: 'fuzz-spare-999',
      geared: true,
      wheel: element(999, 0.25, 0),
      homeLayer: 'gear-train',
      trayGroup: 'Fuzz',
      trayLabel: '999-tooth spare',
    });
    defs.set('fuzz-pinion-10', {
      slug: 'fuzz-pinion-10',
      geared: true,
      pinion: element(10, 0.25, 0),
      homeLayer: 'gear-train',
      trayGroup: 'Fuzz',
      trayLabel: 'fuzz pinion',
    });
    const distWheel999 = 999 * 0.125 + 10 * 0.125;
    const graphWheel: FuzzGraph = {
      instances: [
        { id: 'spare', slug: 'fuzz-spare-999', x: 0, y: 0, shaftAngle: 0 },
        { id: 'pinion', slug: 'fuzz-pinion-10', x: distWheel999, y: 0, shaftAngle: 0 },
      ],
      defs,
      coupledEscapeId: 'pinion',
    };
    const asWheel = solveTrain(graphWheel.instances, 'pinion', defs);
    expect(asWheel.shafts.get('spare')?.state).toBe('running');
    // ratioToEscape = this shaft / escape shaft: the 999 wheel turns -10/999
    // times per pinion turn, so its period is 5 * 999/10 s.
    expect(asWheel.shafts.get('spare')?.ratioToEscape).toEqual({ num: -10, den: 999 });
    expect(asWheel.shafts.get('spare')?.periodS).toBeCloseTo((5 * 999) / 10, 12);
    assertInvariants(graphWheel, '999-wheel');

    defs.set('fuzz-wheel-80', {
      slug: 'fuzz-wheel-80',
      geared: true,
      wheel: element(80, 0.25, 0),
      homeLayer: 'gear-train',
      trayGroup: 'Fuzz',
      trayLabel: 'fuzz wheel',
    });
    defs.set('fuzz-pinion-999', {
      slug: 'fuzz-pinion-999',
      geared: true,
      pinion: element(999, 0.25, 0),
      homeLayer: 'gear-train',
      trayGroup: 'Fuzz',
      trayLabel: '999-leaf pinion',
    });
    const graphPinion: FuzzGraph = {
      instances: [
        { id: 'wheel', slug: 'fuzz-wheel-80', x: 0, y: 0, shaftAngle: 0 },
        { id: 'spare-pinion', slug: 'fuzz-pinion-999', x: 80 * 0.125 + 999 * 0.125, y: 0, shaftAngle: 0 },
      ],
      defs,
      coupledEscapeId: 'wheel',
    };
    const asPinion = solveTrain(graphPinion.instances, 'wheel', defs);
    expect(asPinion.shafts.get('spare-pinion')?.state).toBe('running');
    expect(asPinion.shafts.get('spare-pinion')?.ratioToEscape).toEqual({ num: -80, den: 999 });
    expect(asPinion.shafts.get('spare-pinion')?.periodS).toBeCloseTo((5 * 999) / 80, 12);
    assertInvariants(graphPinion, '999-pinion');
  });

  test('oddCycleLocksWithExactInconsistentProduct', () => {
    const mk = (slug: string, wheel: number, pinion: number): PartDef => ({
      slug,
      geared: true,
      wheel: element(wheel, 0.25, 0),
      pinion: element(pinion, 0.25, 0),
      homeLayer: 'gear-train',
      trayGroup: 'Fuzz',
      trayLabel: 'fuzz cycle',
    });
    const defs = new Map<string, PartDef>([
      ['cycle-a', mk('cycle-a', 20, 10)],
      ['cycle-b', mk('cycle-b', 30, 12)],
      ['cycle-c', mk('cycle-c', 26, 14)],
      ...PART_BY_SLUG,
    ]);
    const graph: FuzzGraph = {
      instances: [
        { id: 'a', slug: 'cycle-a', x: 0, y: 0, shaftAngle: 0 },
        { id: 'b', slug: 'cycle-b', x: 4, y: 0, shaftAngle: 0 },
        {
          id: 'c',
          slug: 'cycle-c',
          x: 0.75,
          y: Math.sqrt(4.5 * 4.5 - 0.75 * 0.75),
          shaftAngle: 0,
        },
      ],
      defs,
      coupledEscapeId: 'a',
    };
    const result = solveTrain(graph.instances, 'a', defs);
    expect(result.conflicts).toHaveLength(1);
    for (const id of ['a', 'b', 'c']) {
      expect(result.shafts.get(id)?.state, id).toBe('locked');
      expect(Number.isFinite(result.shafts.get(id)?.periodS ?? 1)).toBe(true);
    }
    assertInvariants(graph, 'odd-cycle');
  });
});
