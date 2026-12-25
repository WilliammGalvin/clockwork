import { PART_BY_SLUG } from '../data/parts';
import type { ElementDef, PartDef } from '../data/types';
import type { Instance, Rational, ShaftState, SolveResult } from './types';

const MESH_TOLERANCE = 0.02;
const CANONICAL_ORDER = [
  'mainspring-barrel',
  'centre-wheel',
  'third-wheel',
  'fourth-wheel',
  'escape-wheel',
];

interface MeshEdge {
  aId: string;
  bId: string;
  /** Signed velocity factor from a to b: omega_b / omega_a = -teethA / teethB. */
  factorAtoB: Rational;
}

interface ElementRef {
  kind: 'wheel' | 'pinion';
  el: ElementDef;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x === 0 ? 1 : x;
}

function rational(num: number, den: number): Rational {
  let n = num;
  let d = den;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { num: n / g, den: d / g };
}

function mul(a: Rational, b: Rational): Rational {
  return rational(a.num * b.num, a.den * b.den);
}

function equal(a: Rational, b: Rational): boolean {
  return a.num === b.num && a.den === b.den;
}

function elementsOf(def: PartDef | undefined): ElementRef[] {
  if (!def || !def.geared) return [];
  const refs: ElementRef[] = [];
  if (def.greatWheel) refs.push({ kind: 'wheel', el: def.greatWheel });
  if (def.wheel) refs.push({ kind: 'wheel', el: def.wheel });
  if (def.pinion) refs.push({ kind: 'pinion', el: def.pinion });
  // The escape wheel itself meshes nothing; only its pinion is driven.
  if (def.slug === 'escape-wheel') {
    return refs.filter((r) => r.el !== def.wheel);
  }
  return refs;
}

/** Sub-planes are unit intervals centred on planeY; neighbours only touch. */
function planesOverlap(a: number, b: number): boolean {
  return Math.abs(a - b) < 1;
}

function buildEdges(
  instances: Instance[],
  defsBySlug: ReadonlyMap<string, PartDef>,
): MeshEdge[] {
  const edges: MeshEdge[] = [];
  const elements = instances.map((i) => elementsOf(defsBySlug.get(i.slug)));
  for (let i = 0; i < instances.length; i++) {
    for (let j = i + 1; j < instances.length; j++) {
      const a = instances[i];
      const b = instances[j];
      if (a.id === b.id) continue;
      const centreDist = Math.hypot(a.x - b.x, a.y - b.y);
      for (const ea of elements[i]) {
        for (const eb of elements[j]) {
          if (ea.kind === eb.kind) continue;
          if (ea.el.moduleMm !== eb.el.moduleMm) continue;
          if (!planesOverlap(ea.el.planeY, eb.el.planeY)) continue;
          const sum = ea.el.pitchRadiusMm + eb.el.pitchRadiusMm;
          if (Math.abs(centreDist - sum) > MESH_TOLERANCE * sum + 1e-12) continue;
          edges.push({
            aId: a.id,
            bId: b.id,
            factorAtoB: rational(-ea.el.teeth, eb.el.teeth),
          });
        }
      }
    }
  }
  return edges;
}

/**
 * Deduplicated meshed shaft pairs, in edge order. Session edit diffing
 * (meshed/unmeshed events) consumes this; it is the same edge set the
 * solver uses, so the two can never disagree about what meshes.
 */
export function meshPairs(
  instances: Instance[],
  defsBySlug: ReadonlyMap<string, PartDef> = PART_BY_SLUG,
): [string, string][] {
  const seen = new Set<string>();
  const pairs: [string, string][] = [];
  for (const e of buildEdges(instances, defsBySlug)) {
    const key = e.aId < e.bId ? `${e.aId}\0${e.bId}` : `${e.bId}\0${e.aId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push([e.aId, e.bId]);
  }
  return pairs;
}

interface Component {
  ids: string[];
  edges: MeshEdge[];
  /** Relative velocity ratios from the BFS root (seed if present). */
  ratio: Map<string, Rational>;
  cycle: string[] | undefined;
}

/** Shortest node path between two ids in the component, excluding one edge. */
function shortestPathExcluding(
  edges: MeshEdge[],
  exclude: MeshEdge,
  from: string,
  to: string,
): string[] | undefined {
  const prev = new Map<string, string>();
  const seen = new Set([from]);
  const queue = [from];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === to) break;
    for (const e of edges) {
      if (e === exclude) continue;
      const next = e.aId === cur ? e.bId : e.bId === cur ? e.aId : undefined;
      if (next === undefined || seen.has(next)) continue;
      seen.add(next);
      prev.set(next, cur);
      queue.push(next);
    }
  }
  if (!seen.has(to)) return undefined;
  const path = [to];
  let cur = to;
  while (cur !== from) {
    cur = prev.get(cur)!;
    path.push(cur);
  }
  return path.reverse();
}

function analyseComponent(ids: string[], edges: MeshEdge[], rootId: string): Component {
  const ratio = new Map<string, Rational>([[rootId, { num: 1, den: 1 }]]);
  const queue = [rootId];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curRatio = ratio.get(cur)!;
    for (const e of edges) {
      let next: string | undefined;
      let factor: Rational | undefined;
      if (e.aId === cur) {
        next = e.bId;
        factor = e.factorAtoB;
      } else if (e.bId === cur) {
        next = e.aId;
        factor = rational(e.factorAtoB.den, e.factorAtoB.num);
      }
      if (next === undefined || factor === undefined || ratio.has(next)) continue;
      ratio.set(next, mul(curRatio, factor));
      queue.push(next);
    }
  }

  // An edge is inconsistent when the ratio it implies disagrees with the
  // spanning-tree assignment; its cycle is the shortest loop through it.
  let cycle: string[] | undefined;
  for (const e of edges) {
    const impliedB = mul(ratio.get(e.aId)!, e.factorAtoB);
    if (equal(impliedB, ratio.get(e.bId)!)) continue;
    const path = shortestPathExcluding(edges, e, e.aId, e.bId);
    if (!path) continue;
    const candidate = [...new Set(path)];
    if (
      cycle === undefined ||
      candidate.length < cycle.length ||
      (candidate.length === cycle.length &&
        candidate.join('\0') < cycle.join('\0'))
    ) {
      cycle = candidate;
    }
  }
  return { ids, edges, ratio, cycle };
}

export function solveTrain(
  instances: Instance[],
  coupledEscapeId?: string,
  defsBySlug: ReadonlyMap<string, PartDef> = PART_BY_SLUG,
): SolveResult {
  const edges = buildEdges(instances, defsBySlug);
  const byId = new Map(instances.map((i) => [i.id, i]));

  const adjacency = new Map<string, MeshEdge[]>();
  for (const i of instances) adjacency.set(i.id, []);
  for (const e of edges) {
    adjacency.get(e.aId)!.push(e);
    adjacency.get(e.bId)!.push(e);
  }

  const escapePeriodS = defsBySlug.get('escape-wheel')?.canonicalPeriodS ?? 5;

  const shafts = new Map<string, ShaftState>();
  const conflicts: string[][] = [];
  const components: Component[] = [];
  const visited = new Set<string>();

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
    const idSet = new Set(ids);
    const compEdges = edges.filter((e) => idSet.has(e.aId));
    const seeded = coupledEscapeId !== undefined && idSet.has(coupledEscapeId);
    const rootId = seeded ? coupledEscapeId : ids[0];
    const component = analyseComponent(ids, compEdges, rootId);
    components.push(component);

    const hasBarrel = ids.some((id) => {
      const d = defsBySlug.get(byId.get(id)!.slug);
      return d?.greatWheel !== undefined;
    });
    const inCycle = new Set(component.cycle ?? []);
    if (component.cycle) conflicts.push(component.cycle);

    for (const id of ids) {
      const state: ShaftState = {
        state: 'still',
        inConflictCycle: inCycle.has(id),
      };
      if (component.cycle) {
        state.state = 'locked';
      } else if (seeded && ids.length > 1) {
        const ratioToEscape = component.ratio.get(id)!;
        state.state = 'running';
        state.ratioToEscape = ratioToEscape;
        state.periodS = (escapePeriodS * ratioToEscape.den) / Math.abs(ratioToEscape.num);
      } else if (!seeded && hasBarrel && ids.length > 1) {
        state.state = 'ungated';
      }
      shafts.set(id, state);
    }
  }

  return {
    shafts,
    conflicts,
    firstMissingLink: findFirstMissingLink(instances, components, edges, coupledEscapeId),
  };
}

function findFirstMissingLink(
  instances: Instance[],
  components: Component[],
  edges: MeshEdge[],
  coupledEscapeId: string | undefined,
): string | undefined {
  const present = new Set(instances.map((i) => i.slug));
  const componentOf = (slug: string): Component | undefined =>
    components.find((c) => c.ids.some((id) => instances.find((i) => i.id === id)?.slug === slug));

  const seededComp =
    coupledEscapeId !== undefined
      ? components.find((c) => c.ids.includes(coupledEscapeId))
      : undefined;
  if (
    seededComp &&
    CANONICAL_ORDER.every((slug) => componentOfIn(seededComp, instances, slug))
  ) {
    return undefined;
  }

  const firstAbsent = CANONICAL_ORDER.find((slug) => !present.has(slug));
  if (firstAbsent) return firstAbsent;

  // Every canonical slug is placed: name the downstream end of the first
  // adjacent pair in power order with no mesh between them.
  const slugOf = new Map(instances.map((i) => [i.id, i.slug]));
  for (let i = 0; i + 1 < CANONICAL_ORDER.length; i++) {
    const a = CANONICAL_ORDER[i];
    const b = CANONICAL_ORDER[i + 1];
    const meshed = edges.some(
      (e) =>
        (slugOf.get(e.aId) === a && slugOf.get(e.bId) === b) ||
        (slugOf.get(e.aId) === b && slugOf.get(e.bId) === a),
    );
    if (!meshed) return b;
  }

  const anchor =
    seededComp ??
    CANONICAL_ORDER.map((slug) => componentOf(slug)).find((c) => c !== undefined);
  if (!anchor) return undefined;
  return CANONICAL_ORDER.find((slug) => !componentOfIn(anchor, instances, slug));
}

function componentOfIn(
  component: Component,
  instances: Instance[],
  slug: string,
): boolean {
  const slugOf = new Map(instances.map((i) => [i.id, i.slug]));
  return component.ids.some((id) => slugOf.get(id) === slug);
}
