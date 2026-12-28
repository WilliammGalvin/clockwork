/**
 * Accumulated shaft-motion integrator (pure TS, no DOM/Three).
 *
 * The app used to derive every running wheel's angle statelessly as
 * `escapeAngle(simTime) × ratioToEscape`, which teleports wheels when
 * the graph changes mid-run. This integrator instead advances each
 * shaft by the escape wheel's *delta* since the last call, so angles
 * are accumulated state: re-meshing resumes from wherever the wheel
 * stopped, and running-shaft results telescope (frame partitioning
 * does not change the outcome).
 *
 * Powered-ungated shafts spin down (audit B4) only when the escape
 * wheel is meshed in their component and the fork is not gating it:
 * advance is the escape-anchored component ratio × the escape delta,
 * scaled by the analytically averaged `spinDownFactor`, driven by sim
 * time, never wall time. B3 (no escape wheel) and B5 (fork engaged,
 * balance absent) hold still, as do locked/still shafts.
 * Balance, pallet fork and hands are layered on top by the app; this
 * module only integrates geared shafts and seeds/holds the rest.
 */
import { PART_BY_SLUG } from '../data/parts';
import type { ElementDef, PartDef } from '../data/types';
import { SPIN_DOWN_HALF_LIFE_S, spinDownFactor, type ChainState } from './session';
import type { Instance, Rational } from './types';

export interface MotionState {
  angles: Map<string, number>;
  prevEscapeRad: number | null;
  ungatedElapsedS: Map<string, number>;
  /** Sim seconds a held-ungated (B3/B5) shaft has been straining. */
  heldElapsedS: Map<string, number>;
}

export function createMotionState(): MotionState {
  return {
    angles: new Map(),
    prevEscapeRad: null,
    ungatedElapsedS: new Map(),
    heldElapsedS: new Map(),
  };
}

/** Peak strain-shiver amplitude, radians (≈0.43° — bounded, reversible). */
export const STRAIN_AMPLITUDE_RAD = 0.0075;

/**
 * Strain shiver for a held-ungated shaft (audit B3/B5): a small
 * oscillation about the held angle, ramping in over the first 0.5 sim
 * seconds of held time. Frozen sim time freezes the offset (paused
 * mid-strain holds), so resume never jumps.
 */
export function strainOffsetRad(heldElapsedS: number, simTimeS: number): number {
  if (!Number.isFinite(heldElapsedS) || heldElapsedS <= 0 || !Number.isFinite(simTimeS)) {
    return 0;
  }
  const envelope = Math.min(1, heldElapsedS * 2);
  return STRAIN_AMPLITUDE_RAD * envelope * Math.sin(2 * Math.PI * 2 * simTimeS);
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

interface ElementRef {
  kind: 'wheel' | 'pinion';
  el: ElementDef;
}

function elementsOf(def: PartDef | undefined): ElementRef[] {
  if (!def || !def.geared) return [];
  const refs: ElementRef[] = [];
  if (def.greatWheel) refs.push({ kind: 'wheel', el: def.greatWheel });
  if (def.wheel) refs.push({ kind: 'wheel', el: def.wheel });
  if (def.pinion) refs.push({ kind: 'pinion', el: def.pinion });
  // Mirrors solver.ts: the escape wheel's club wheel meshes nothing.
  if (def.slug === 'escape-wheel') {
    return refs.filter((r) => r.el !== def.wheel);
  }
  return refs;
}

const MESH_TOLERANCE = 0.02;

interface MeshEdge {
  aId: string;
  bId: string;
  factorAtoB: Rational;
}

function buildEdges(instances: Instance[]): MeshEdge[] {
  const edges: MeshEdge[] = [];
  const elements = instances.map((i) => elementsOf(PART_BY_SLUG.get(i.slug)));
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
          if (Math.abs(ea.el.planeY - eb.el.planeY) >= 1) continue;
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
 * Signed angular-velocity ratio of each shaft to its mesh component's
 * root (first instance of the component, ratio 1/1). Same edge rule
 * as the solver; used only to sign ungated spin-down motion.
 */
export function componentRatios(instances: Instance[]): Map<string, Rational> {
  const edges = buildEdges(instances);
  const adjacency = new Map<string, MeshEdge[]>();
  for (const i of instances) adjacency.set(i.id, []);
  for (const e of edges) {
    adjacency.get(e.aId)!.push(e);
    adjacency.get(e.bId)!.push(e);
  }
  const ratios = new Map<string, Rational>();
  for (const start of instances) {
    if (ratios.has(start.id)) continue;
    ratios.set(start.id, { num: 1, den: 1 });
    const queue = [start.id];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      const curRatio = ratios.get(cur)!;
      for (const e of adjacency.get(cur) ?? []) {
        let next: string | undefined;
        let factor: Rational | undefined;
        if (e.aId === cur) {
          next = e.bId;
          factor = e.factorAtoB;
        } else if (e.bId === cur) {
          next = e.aId;
          factor = rational(e.factorAtoB.den, e.factorAtoB.num);
        }
        if (next === undefined || factor === undefined || ratios.has(next)) continue;
        ratios.set(next, mul(curRatio, factor));
        queue.push(next);
      }
    }
  }
  return ratios;
}

/** Slugs layered on top by the app; never integrated here. */
const APP_LAYERED_SLUGS = new Set(['balance-wheel', 'pallet-fork', 'hands']);

/** Signed ratios to one anchor shaft (its own mesh component only). */
function ratiosToAnchor(instances: Instance[], anchorId: string): Map<string, Rational> {
  const edges = buildEdges(instances);
  const adjacency = new Map<string, MeshEdge[]>();
  for (const e of edges) {
    adjacency.set(e.aId, [...(adjacency.get(e.aId) ?? []), e]);
    adjacency.set(e.bId, [...(adjacency.get(e.bId) ?? []), e]);
  }
  const ratios = new Map<string, Rational>();
  if (!instances.some((i) => i.id === anchorId)) return ratios;
  ratios.set(anchorId, { num: 1, den: 1 });
  const queue = [anchorId];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curRatio = ratios.get(cur)!;
    for (const e of adjacency.get(cur) ?? []) {
      let next: string | undefined;
      let factor: Rational | undefined;
      if (e.aId === cur) {
        next = e.bId;
        factor = e.factorAtoB;
      } else if (e.bId === cur) {
        next = e.aId;
        factor = rational(e.factorAtoB.den, e.factorAtoB.num);
      }
      if (next === undefined || factor === undefined || ratios.has(next)) continue;
      ratios.set(next, mul(curRatio, factor));
      queue.push(next);
    }
  }
  return ratios;
}

/**
 * Mean of spinDownFactor over [elapsed, elapsed+dt] — integrating the
 * decay analytically so spin-down distance is frame-partition
 * independent, like the running-shaft telescoping.
 */
function spinDownStepFactor(elapsedS: number, dtS: number): number {
  const start = spinDownFactor(elapsedS);
  if (dtS <= 0) return start;
  const H = SPIN_DOWN_HALF_LIFE_S;
  return start * ((H / (dtS * Math.LN2)) * (1 - Math.pow(0.5, dtS / H)));
}

export function advanceMotion(
  state: MotionState,
  instances: Instance[],
  chain: ChainState,
  escapeTotalRad: number,
  dtSimS: number,
): Map<string, number> {
  const dt = Number.isFinite(dtSimS) && dtSimS > 0 ? dtSimS : 0;
  const live = new Set(instances.map((i) => i.id));
  for (const id of [...state.angles.keys()]) {
    if (!live.has(id)) state.angles.delete(id);
  }
  for (const id of [...state.ungatedElapsedS.keys()]) {
    if (!live.has(id)) state.ungatedElapsedS.delete(id);
  }
  for (const id of [...state.heldElapsedS.keys()]) {
    if (!live.has(id)) state.heldElapsedS.delete(id);
  }
  for (const inst of instances) {
    if (!state.angles.has(inst.id)) state.angles.set(inst.id, inst.shaftAngle);
  }

  const prev = state.prevEscapeRad;
  state.prevEscapeRad = escapeTotalRad;
  if (prev === null || !Number.isFinite(escapeTotalRad)) return state.angles;
  // Clock reset (example load): escape total went backwards — rebase
  // and hold every angle rather than reversing the train.
  if (escapeTotalRad < prev) return state.angles;
  const escapeDelta = escapeTotalRad - prev;
  if (escapeDelta === 0 && dt === 0) return state.angles;

  // B4-only spin-down: powered-ungated, escape meshed in the same
  // component (anchor = the escape shaft), fork not gating it. B3
  // (no escape wheel) and B5 (fork engaged, balance absent) hold.
  let anchorRatios: Map<string, Rational> | undefined;
  const anchorRatioFor = (id: string): number | undefined => {
    if (chain.gated || chain.escapeId === undefined) return undefined;
    anchorRatios ??= ratiosToAnchor(instances, chain.escapeId);
    const r = anchorRatios.get(id);
    return r ? r.num / r.den : undefined;
  };

  for (const inst of instances) {
    if (APP_LAYERED_SLUGS.has(inst.slug)) {
      state.ungatedElapsedS.delete(inst.id);
      state.heldElapsedS.delete(inst.id);
      continue;
    }
    const shaft = chain.solve.shafts.get(inst.id);
    const angle = state.angles.get(inst.id)!;
    if (shaft?.state === 'running' && shaft.ratioToEscape) {
      state.angles.set(
        inst.id,
        angle + escapeDelta * (shaft.ratioToEscape.num / shaft.ratioToEscape.den),
      );
      state.ungatedElapsedS.delete(inst.id);
      state.heldElapsedS.delete(inst.id);
      continue;
    }
    const ungatedRatio = shaft?.state === 'ungated' ? anchorRatioFor(inst.id) : undefined;
    if (ungatedRatio !== undefined) {
      const elapsed = state.ungatedElapsedS.get(inst.id) ?? 0;
      state.angles.set(
        inst.id,
        angle + escapeDelta * ungatedRatio * spinDownStepFactor(elapsed, dt),
      );
      state.ungatedElapsedS.set(inst.id, elapsed + dt);
      state.heldElapsedS.delete(inst.id);
      continue;
    }
    if (shaft?.state === 'ungated') {
      // B3/B5 held ungated: accumulate strain time (app adds the shiver).
      state.heldElapsedS.set(inst.id, (state.heldElapsedS.get(inst.id) ?? 0) + dt);
    } else {
      state.heldElapsedS.delete(inst.id);
    }
    // locked / still / B3 / B5 / unaccounted: hold the accumulated angle.
    state.ungatedElapsedS.delete(inst.id);
  }
  return state.angles;
}
