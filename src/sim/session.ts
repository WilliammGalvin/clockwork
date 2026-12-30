/**
 * Session edits, escapement coupling and chain eligibility (pure TS, no DOM).
 *
 * Edits are transactional graph edits: every undoable edit pushes a snapshot
 * of the graph (instances/counters/selection/layer/milestones) before it
 * applies, capped at 50 with no redo. The clock is not part of a snapshot —
 * undo restores the graph, never sim time, amplitude or phase offset.
 * Instance counters are monotonic per slug and are never rewound, so a
 * display name is never reused within a session.
 *
 * Coupling (design B3 rule): an escape wheel, pallet fork and balance are
 * coupled iff both distances hold — escape centre to pallet arbor at
 * 1.155R (±3% of R) and pallet arbor to balance staff at the fixed fork
 * length plus roller-jewel radius (±0.15 mm). If two forks are within
 * tolerance of one balance, the balance couples to neither.
 */
import { EXAMPLE_TRAIN, PART_BY_SLUG } from '../data/parts';
import type { LayerId, PartDef } from '../data/types';
import {
  ESCAPEMENT,
  ESCAPE_ADVANCE_RAD,
  MAX_AMPLITUDE_DEG,
  escapeAngleForBeat,
  phaseAt,
} from './escapement';
import { meshPairs, solveTrain } from './solver';
import type { Instance, SolveResult } from './types';

export const MAX_PLACED_PARTS = 64;
export const UNDO_SNAPSHOT_LIMIT = 50;
/** One diagonal grid step for duplicate offsets, in mm (1 unit = 1 mm). */
export const GRID_STEP_MM = 1;

/** Escape pitch radius R (15 club teeth at the canonical module). */
export const ESCAPE_PITCH_RADIUS_MM =
  PART_BY_SLUG.get('escape-wheel')?.wheel?.pitchRadiusMm ?? 1.875;
/** Ideal escape-centre to pallet-arbor distance: 1.155R. */
export const PALLET_DISTANCE_MM = ESCAPEMENT.palletArborRatio * ESCAPE_PITCH_RADIUS_MM;
/** Builder constants for the fixed fork geometry (fork length, several mm). */
export const FORK_LENGTH_MM = 3.5;
export const ROLLER_JEWEL_RADIUS_MM = 0.5;
/** Ideal pallet-arbor to balance-staff distance: fork length + jewel radius. */
export const BALANCE_DISTANCE_MM = FORK_LENGTH_MM + ROLLER_JEWEL_RADIUS_MM;

/** Ungated spin-down: speed halves every 0.6 sim-seconds, stalling in ~2-3 s. */
export const SPIN_DOWN_HALF_LIFE_S = 0.6;
export function spinDownFactor(simSecondsSinceUngated: number): number {
  const t = Math.max(0, simSecondsSinceUngated);
  return Math.pow(0.5, t / SPIN_DOWN_HALF_LIFE_S);
}

export interface SessionSnapshot {
  instances: Instance[];
  counters: Record<string, number>;
  selectedId?: string;
  activeLayer: LayerId;
  milestones: Set<string>;
  grabbedId?: string;
  grabbedInstance?: Instance | null;
}

export interface Session {
  instances: Instance[];
  counters: Record<string, number>;
  selectedId?: string;
  activeLayer: LayerId;
  simTimeS: number;
  amplitudeDeg: number;
  phaseOffset: number;
  milestones: Set<string>;
  undoStack?: SessionSnapshot[];
  grabbedId?: string;
  grabbedInstance?: Instance | null;
}

export type Edit =
  | { kind: 'place'; slug: string; x: number; y: number }
  | { kind: 'grab'; id: string }
  | { kind: 'drop'; id: string; x: number; y: number }
  | { kind: 'remove'; id: string }
  | { kind: 'duplicate'; id: string }
  | { kind: 'clear' }
  | { kind: 'loadExample' }
  | { kind: 'flick'; deg: number; phaseOffset?: number }
  | { kind: 'nudge'; id: string; dx: number; dy: number };

export type SimEvent =
  | { kind: 'placed'; id: string; slug: string }
  | { kind: 'grabbed'; id: string }
  | { kind: 'dropped'; id: string }
  | { kind: 'moved'; id: string }
  | { kind: 'removed'; id: string; slug: string }
  | { kind: 'duplicated'; id: string; sourceId: string }
  | { kind: 'cleared' }
  | { kind: 'exampleLoaded' }
  | { kind: 'flick'; deg: number }
  | { kind: 'meshed'; aId: string; bId: string }
  | { kind: 'unmeshed'; aId: string; bId: string }
  | { kind: 'locked'; ids: string[] }
  | { kind: 'brokenChain'; id: string; firstMissingLink?: string }
  | { kind: 'couplingBroken'; id: string; slug: string }
  | { kind: 'firstBeatEligible'; escapeId: string }
  | { kind: 'milestone'; milestone: string }
  | { kind: 'balanceSettledToLock'; id: string; advanceDeg: number }
  | { kind: 'plateFull' }
  | { kind: 'coincidenceRefused'; id?: string };

export interface CouplingState {
  coupled: boolean;
  palletOk: boolean;
  balanceOk: boolean;
  escapeId?: string;
  forkId?: string;
  balanceId?: string;
  /** Forks within tolerance of one balance: the balance couples to neither. */
  ambiguousForkIds?: string[];
}

export interface ChainState {
  coupled: boolean;
  palletOk: boolean;
  balanceOk: boolean;
  /** Fork engaged with an escape wheel (distance i holds). */
  gated: boolean;
  /** A barrel meshes into the escape wheel's component (power reaches it). */
  powered: boolean;
  /** Complete chain: coupled, powered and solver-running — beats can land. */
  eligible: boolean;
  escapeId?: string;
  forkId?: string;
  balanceId?: string;
  ambiguousForkIds?: string[];
  firstMissingLink?: string;
  solve: SolveResult;
}

const ESCAPEMENT_SLUGS = new Set(['escape-wheel', 'pallet-fork', 'balance-wheel']);
const COINCIDENCE_EPS_MM = 1e-6;
const DEG_TO_RAD = Math.PI / 180;

export function createSession(overrides: Partial<Session> = {}): Session {
  return {
    instances: [],
    counters: {},
    activeLayer: 'gear-train',
    simTimeS: 0,
    amplitudeDeg: 0,
    phaseOffset: 0,
    milestones: new Set<string>(),
    undoStack: [],
    ...overrides,
  };
}

const DISPLAY_LABELS: Record<string, string> = {
  'mainspring-barrel': 'Barrel',
  'centre-wheel': 'Centre wheel',
  'third-wheel': 'Third wheel',
  'fourth-wheel': 'Fourth wheel',
  'escape-wheel': 'Escape wheel',
  'pallet-fork': 'Pallet fork',
  'balance-wheel': 'Balance wheel',
  hairspring: 'Hairspring',
  'bridges-and-cocks': 'Bridges and cocks',
  'mainplate-and-jewels': 'Mainplate and jewels',
  dial: 'Dial',
  hands: 'Hands',
};

/** Instance display name, e.g. "Centre wheel 3" (number from the instance id). */
export function displayName(instance: Instance): string {
  const label =
    DISPLAY_LABELS[instance.slug] ??
    instance.slug
      .split('-')
      .map((word, i) => (i === 0 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
      .join(' ');
  const match = /-(\d+)$/.exec(instance.id);
  const n = match ? Number(match[1]) : 1;
  return `${label} ${n}`;
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Two-distance coupling rule. `balanceId` is the balance instance id
 * (the plan's `balanceId?: number` is read as a typo for the string id
 * every other field uses).
 */
export function couplingState(instances: Instance[]): CouplingState {
  const escapes = instances.filter((i) => i.slug === 'escape-wheel');
  const forks = instances.filter((i) => i.slug === 'pallet-fork');
  const balances = instances.filter((i) => i.slug === 'balance-wheel');
  if (escapes.length === 0) {
    return { coupled: false, palletOk: false, balanceOk: false };
  }
  if (forks.length === 0) {
    return { coupled: false, palletOk: false, balanceOk: false, escapeId: escapes[0].id };
  }
  const palletTolMm = (ESCAPEMENT.palletDistanceTolPct / 100) * ESCAPE_PITCH_RADIUS_MM;
  const palletOkFor = (esc: Instance, fork: Instance): boolean =>
    Math.abs(dist(esc, fork) - PALLET_DISTANCE_MM) <= palletTolMm;
  const balanceOkFor = (fork: Instance, bal: Instance): boolean =>
    Math.abs(dist(fork, bal) - BALANCE_DISTANCE_MM) <= ESCAPEMENT.balanceDistanceTolMm;

  const palletOk = escapes.some((e) => forks.some((f) => palletOkFor(e, f)));
  const balanceOk = forks.some((f) => balances.some((b) => balanceOkFor(f, b)));

  // Every complete (escape, fork, balance) triple satisfying both distances.
  const triples: { escapeId: string; forkId: string; balanceId: string }[] = [];
  for (const esc of escapes) {
    for (const fork of forks) {
      if (!palletOkFor(esc, fork)) continue;
      for (const bal of balances) {
        if (balanceOkFor(fork, bal)) {
          triples.push({ escapeId: esc.id, forkId: fork.id, balanceId: bal.id });
        }
      }
    }
  }
  if (triples.length === 0) {
    const fork = forks.find((f) =>
      palletOkFor(escapes[0], f) || balances.some((b) => balanceOkFor(f, b)),
    );
    const anyPallet = forks.find((f) =>
      escapes.some((e) => palletOkFor(e, f)),
    );
    return {
      coupled: false,
      palletOk,
      balanceOk,
      escapeId: escapes[0].id,
      forkId: (anyPallet ?? fork)?.id,
      balanceId: balances[0]?.id,
    };
  }

  // Neither-fork rule: two forks coupled to one balance couples to neither.
  const byBalance = new Map<string, typeof triples>();
  for (const t of triples) {
    const list = byBalance.get(t.balanceId) ?? [];
    list.push(t);
    byBalance.set(t.balanceId, list);
  }
  for (const [balanceId, list] of byBalance) {
    const forkIds = [...new Set(list.map((t) => t.forkId))];
    if (forkIds.length > 1) {
      return {
        coupled: false,
        palletOk: true,
        balanceOk: true,
        escapeId: list[0].escapeId,
        forkId: list[0].forkId,
        balanceId,
        ambiguousForkIds: forkIds,
      };
    }
  }
  const first = triples[0];
  return {
    coupled: true,
    palletOk: true,
    balanceOk: true,
    escapeId: first.escapeId,
    forkId: first.forkId,
    balanceId: first.balanceId,
  };
}

export function chainState(
  instances: Instance[],
  defsBySlug: ReadonlyMap<string, PartDef> = PART_BY_SLUG,
): ChainState {
  const coupling = couplingState(instances);
  const pairs = meshPairs(instances, defsBySlug);
  const slugOf = new Map(instances.map((i) => [i.id, i.slug]));
  let powered = false;
  if (coupling.escapeId !== undefined) {
    const adjacency = new Map<string, string[]>();
    for (const [a, b] of pairs) {
      adjacency.set(a, [...(adjacency.get(a) ?? []), b]);
      adjacency.set(b, [...(adjacency.get(b) ?? []), a]);
    }
    const seen = new Set([coupling.escapeId]);
    const queue = [coupling.escapeId];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (slugOf.get(cur) === 'mainspring-barrel') powered = true;
      for (const next of adjacency.get(cur) ?? []) {
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
  }
  const solve = solveTrain(
    instances,
    coupling.coupled ? coupling.escapeId : undefined,
    defsBySlug,
  );
  const eligible =
    coupling.coupled &&
    powered &&
    coupling.escapeId !== undefined &&
    solve.shafts.get(coupling.escapeId)?.state === 'running';
  return {
    coupled: coupling.coupled,
    palletOk: coupling.palletOk,
    balanceOk: coupling.balanceOk,
    gated: coupling.palletOk,
    powered,
    eligible,
    escapeId: coupling.escapeId,
    forkId: coupling.forkId,
    balanceId: coupling.balanceId,
    ambiguousForkIds: coupling.ambiguousForkIds,
    firstMissingLink: solve.firstMissingLink,
    solve,
  };
}

function cloneInstance(i: Instance): Instance {
  return { ...i };
}

function snapshotOf(s: Session): SessionSnapshot {
  return {
    instances: s.instances.map(cloneInstance),
    counters: { ...s.counters },
    selectedId: s.selectedId,
    activeLayer: s.activeLayer,
    milestones: new Set(s.milestones),
    grabbedId: s.grabbedId,
    grabbedInstance: s.grabbedInstance ? cloneInstance(s.grabbedInstance) : null,
  };
}

function pushedStack(s: Session): SessionSnapshot[] {
  return [...(s.undoStack ?? []), snapshotOf(s)].slice(-UNDO_SNAPSHOT_LIMIT);
}

/** Next counter for a slug: monotonic, above both the stored counter and any live id. */
function allocateId(counters: Record<string, number>, slug: string, live: Instance[]): { id: string; counters: Record<string, number> } {
  let n = counters[slug] ?? 0;
  const prefix = `${slug}-`;
  for (const inst of live) {
    if (inst.slug !== slug || !inst.id.startsWith(prefix)) continue;
    const parsed = Number(inst.id.slice(prefix.length));
    if (Number.isInteger(parsed) && parsed > n) n = parsed;
  }
  n += 1;
  return { id: `${slug}-${n}`, counters: { ...counters, [slug]: n } };
}

/** Shafts that carry the hands coaxially: hands may share their centre. */
const HANDS_CARRIER_SLUGS = new Set(['centre-wheel', 'fourth-wheel']);

function coaxialPair(aSlug: string, bSlug: string): boolean {
  return (
    (aSlug === 'hands' && HANDS_CARRIER_SLUGS.has(bSlug)) ||
    (bSlug === 'hands' && HANDS_CARRIER_SLUGS.has(aSlug))
  );
}

function coincidentAt(
  instances: Instance[],
  x: number,
  y: number,
  excludeId?: string,
  movingSlug?: string,
): boolean {
  return instances.some(
    (i) =>
      i.id !== excludeId &&
      Math.hypot(i.x - x, i.y - y) < COINCIDENCE_EPS_MM &&
      !(movingSlug !== undefined && coaxialPair(movingSlug, i.slug)),
  );
}

interface HandlerResult {
  session: Session;
  /** False means the edit was refused wholesale: return the input session untouched. */
  changed: boolean;
  events: SimEvent[];
  primaryId?: string;
  primarySlug?: string;
}

const unchanged = (s: Session, events: SimEvent[] = []): HandlerResult => ({
  session: s,
  changed: false,
  events,
});

function handlePlace(s: Session, slug: string, x: number, y: number): HandlerResult {
  const def = PART_BY_SLUG.get(slug);
  if (!def) return unchanged(s);
  if (s.instances.length >= MAX_PLACED_PARTS) return unchanged(s, [{ kind: 'plateFull' }]);
  const heldAtSpot =
    s.grabbedInstance !== undefined &&
    s.grabbedInstance !== null &&
    Math.hypot(s.grabbedInstance.x - x, s.grabbedInstance.y - y) < COINCIDENCE_EPS_MM &&
    !coaxialPair(slug, s.grabbedInstance.slug);
  if (heldAtSpot || coincidentAt(s.instances, x, y, undefined, slug)) {
    return unchanged(s, [{ kind: 'coincidenceRefused' }]);
  }
  const { id, counters } = allocateId(s.counters, slug, s.instances);
  const instance: Instance = { id, slug, x, y, shaftAngle: 0 };
  return {
    session: {
      ...s,
      instances: [...s.instances, instance],
      counters,
      selectedId: id,
      activeLayer: def.homeLayer,
      undoStack: pushedStack(s),
    },
    changed: true,
    events: [{ kind: 'placed', id, slug }],
    primaryId: id,
    primarySlug: slug,
  };
}

function handleGrab(s: Session, id: string): HandlerResult {
  const target = s.instances.find((i) => i.id === id);
  if (!target) return unchanged(s);
  // A second grab first restores any held part at its original spot.
  const restored = s.grabbedInstance ? [...s.instances, cloneInstance(s.grabbedInstance)] : [...s.instances];
  return {
    session: {
      ...s,
      instances: restored.filter((i) => i.id !== id),
      undoStack: pushedStack(s),
      grabbedId: id,
      grabbedInstance: cloneInstance(target),
    },
    changed: true,
    events: [{ kind: 'grabbed', id }],
    primaryId: id,
    primarySlug: target.slug,
  };
}

function handleDrop(s: Session, id: string, x: number, y: number): HandlerResult {
  const held = s.grabbedInstance ?? null;
  if (held && s.grabbedId === id) {
    if (coincidentAt(s.instances, x, y, undefined, held.slug)) {
      // Spring back: the held part returns at the position it was grabbed from.
      return {
        session: {
          ...s,
          instances: [...s.instances.map(cloneInstance), cloneInstance(held)],
          grabbedId: undefined,
          grabbedInstance: null,
        },
        changed: true,
        events: [{ kind: 'coincidenceRefused', id }],
        primaryId: id,
        primarySlug: held.slug,
      };
    }
    return {
      session: {
        ...s,
        instances: [...s.instances.map(cloneInstance), { ...held, x, y }],
        grabbedId: undefined,
        grabbedInstance: null,
        // The tab follows the dropped part home, as placement does, so a
        // part moved while another layer was active is not left dimmed
        // and invisible-looking on the wrong tab.
        activeLayer: PART_BY_SLUG.get(held.slug)?.homeLayer ?? s.activeLayer,
      },
      changed: true,
      events: [{ kind: 'dropped', id }],
      primaryId: id,
      primarySlug: held.slug,
    };
  }
  const target = s.instances.find((i) => i.id === id);
  if (!target) return unchanged(s);
  if (coincidentAt(s.instances, x, y, id, target.slug)) {
    return unchanged(s, [{ kind: 'coincidenceRefused', id }]);
  }
  return {
    session: {
      ...s,
      instances: s.instances.map((i) => (i.id === id ? { ...i, x, y } : cloneInstance(i))),
      undoStack: pushedStack(s),
      activeLayer: PART_BY_SLUG.get(target.slug)?.homeLayer ?? s.activeLayer,
    },
    changed: true,
    events: [{ kind: 'dropped', id }],
    primaryId: id,
    primarySlug: target.slug,
  };
}

function handleNudge(s: Session, id: string, dx: number, dy: number): HandlerResult {
  const held = s.grabbedInstance ?? null;
  if (held && s.grabbedId === id) {
    const nx = held.x + dx;
    const ny = held.y + dy;
    if (coincidentAt(s.instances, nx, ny, undefined, held.slug)) {
      return unchanged(s, [{ kind: 'coincidenceRefused', id }]);
    }
    return {
      session: { ...s, grabbedInstance: { ...held, x: nx, y: ny } },
      changed: true,
      events: [{ kind: 'moved', id }],
      primaryId: id,
      primarySlug: held.slug,
    };
  }
  const target = s.instances.find((i) => i.id === id);
  if (!target) return unchanged(s);
  const nx = target.x + dx;
  const ny = target.y + dy;
  if (coincidentAt(s.instances, nx, ny, id, target.slug)) {
    return unchanged(s, [{ kind: 'coincidenceRefused', id }]);
  }
  return {
    session: {
      ...s,
      instances: s.instances.map((i) => (i.id === id ? { ...i, x: nx, y: ny } : cloneInstance(i))),
      undoStack: pushedStack(s),
    },
    changed: true,
    events: [{ kind: 'moved', id }],
    primaryId: id,
    primarySlug: target.slug,
  };
}

function handleRemove(s: Session, id: string, before: ChainState): HandlerResult {
  const target = s.instances.find((i) => i.id === id);
  const held = s.grabbedInstance ?? null;
  const source = target ?? (held && s.grabbedId === id ? held : undefined);
  if (!source) return unchanged(s);
  let instances = s.instances.filter((i) => i.id !== id).map(cloneInstance);
  const events: SimEvent[] = [{ kind: 'removed', id, slug: source.slug }];

  // Balance removed mid-impulse: the escape wheel settles forward to the
  // nearest lock (at most one beat's 12° advance), and no tick is credited.
  if (source.slug === 'balance-wheel' && before.coupled && before.escapeId !== undefined) {
    const esc = instances.find((i) => i.id === before.escapeId);
    if (esc) {
      const within = escapeAngleForBeat(phaseAt(s.simTimeS).fraction);
      const advanceRad =
        within <= 0 ? -within : Math.min(ESCAPE_ADVANCE_RAD - within, ESCAPE_ADVANCE_RAD);
      const advanceDeg = advanceRad / DEG_TO_RAD;
      instances = instances.map((i) =>
        i.id === esc.id ? { ...i, shaftAngle: i.shaftAngle + advanceRad } : i,
      );
      events.push({ kind: 'balanceSettledToLock', id: esc.id, advanceDeg });
    }
  }
  return {
    session: {
      ...s,
      instances,
      undoStack: pushedStack(s),
      selectedId: s.selectedId === id ? undefined : s.selectedId,
      grabbedId: held && s.grabbedId === id ? undefined : s.grabbedId,
      grabbedInstance: held && s.grabbedId === id ? null : s.grabbedInstance,
    },
    changed: true,
    events,
    primaryId: id,
    primarySlug: source.slug,
  };
}

function handleDuplicate(s: Session, id: string): HandlerResult {
  const held = s.grabbedInstance ?? null;
  const source =
    s.instances.find((i) => i.id === id) ?? (held && s.grabbedId === id ? held : undefined);
  if (!source) return unchanged(s);
  if (s.instances.length >= MAX_PLACED_PARTS) return unchanged(s, [{ kind: 'plateFull' }]);
  const def = PART_BY_SLUG.get(source.slug);
  let step = 1;
  let nx = source.x + GRID_STEP_MM;
  let ny = source.y + GRID_STEP_MM;
  while (coincidentAt(s.instances, nx, ny, undefined, source.slug) && step < 1000) {
    step += 1;
    nx = source.x + step * GRID_STEP_MM;
    ny = source.y + step * GRID_STEP_MM;
  }
  const { id: newId, counters } = allocateId(s.counters, source.slug, [
    ...s.instances,
    ...(held ? [held] : []),
  ]);
  const instance: Instance = { id: newId, slug: source.slug, x: nx, y: ny, shaftAngle: source.shaftAngle };
  return {
    session: {
      ...s,
      instances: [...s.instances.map(cloneInstance), instance],
      counters,
      selectedId: newId,
      activeLayer: def?.homeLayer ?? s.activeLayer,
      undoStack: pushedStack(s),
    },
    changed: true,
    events: [{ kind: 'duplicated', id: newId, sourceId: id }],
    primaryId: newId,
    primarySlug: source.slug,
  };
}

function handleClear(s: Session): HandlerResult {
  const hadAnything = s.instances.length > 0 || (s.grabbedInstance ?? null) !== null;
  if (!hadAnything) return unchanged(s, [{ kind: 'cleared' }]);
  return {
    session: {
      ...s,
      instances: [],
      selectedId: undefined,
      grabbedId: undefined,
      grabbedInstance: null,
      undoStack: pushedStack(s),
    },
    changed: true,
    events: [{ kind: 'cleared' }],
  };
}

function handleLoadExample(s: Session): HandlerResult {
  let counters = { ...s.counters };
  const created: Instance[] = [];
  for (const p of EXAMPLE_TRAIN) {
    const allocated = allocateId(counters, p.slug, [...s.instances, ...created]);
    counters = allocated.counters;
    created.push({ id: allocated.id, slug: p.slug, x: p.x, y: p.y, shaftAngle: 0 });
  }
  return {
    session: {
      ...s,
      instances: created,
      counters,
      selectedId: undefined,
      activeLayer: 'gear-train',
      simTimeS: 0,
      amplitudeDeg: 0,
      phaseOffset: 0,
      grabbedId: undefined,
      grabbedInstance: null,
      undoStack: pushedStack(s),
    },
    changed: true,
    events: [{ kind: 'exampleLoaded' }],
  };
}

function handleFlick(s: Session, deg: number, phaseOffset?: number): HandlerResult {
  const clamped = Number.isFinite(deg)
    ? Math.min(MAX_AMPLITUDE_DEG, Math.max(0, deg))
    : 0;
  return {
    session: {
      ...s,
      amplitudeDeg: clamped,
      phaseOffset:
        phaseOffset !== undefined && Number.isFinite(phaseOffset)
          ? phaseOffset
          : s.phaseOffset,
    },
    changed: true,
    events: [{ kind: 'flick', deg: clamped }],
  };
}

function pairKey(pair: [string, string]): string {
  return pair[0] < pair[1] ? `${pair[0]}\0${pair[1]}` : `${pair[1]}\0${pair[0]}`;
}

export function applyEdit(s: Session, e: Edit): { session: Session; events: SimEvent[] } {
  const before = chainState(s.instances);
  const beforePairs = meshPairs(s.instances);

  let result: HandlerResult;
  switch (e.kind) {
    case 'place':
      result = handlePlace(s, e.slug, e.x, e.y);
      break;
    case 'grab':
      result = handleGrab(s, e.id);
      break;
    case 'drop':
      result = handleDrop(s, e.id, e.x, e.y);
      break;
    case 'remove':
      result = handleRemove(s, e.id, before);
      break;
    case 'duplicate':
      result = handleDuplicate(s, e.id);
      break;
    case 'clear':
      result = handleClear(s);
      break;
    case 'loadExample':
      result = handleLoadExample(s);
      break;
    case 'flick':
      result = handleFlick(s, e.deg, e.phaseOffset);
      break;
    case 'nudge':
      result = handleNudge(s, e.id, e.dx, e.dy);
      break;
    default:
      return { session: s, events: [] };
  }
  if (!result.changed) {
    return { session: s, events: result.events };
  }

  const next = result.session;
  const after = chainState(next.instances);
  const afterPairs = meshPairs(next.instances);
  const beforeKeys = new Map(beforePairs.map((p) => [pairKey(p), p]));
  const afterKeys = new Map(afterPairs.map((p) => [pairKey(p), p]));
  const events: SimEvent[] = [...result.events];

  const ordered = (pair: [string, string]): [string, string] =>
    result.primaryId !== undefined && pair.includes(result.primaryId)
      ? [result.primaryId, pair.find((id) => id !== result.primaryId)!]
      : pair;
  for (const [key, pair] of afterKeys) {
    if (!beforeKeys.has(key)) {
      const [aId, bId] = ordered(pair);
      events.push({ kind: 'meshed', aId, bId });
    }
  }
  for (const [key, pair] of beforeKeys) {
    if (!afterKeys.has(key)) {
      const [aId, bId] = ordered(pair);
      events.push({ kind: 'unmeshed', aId, bId });
    }
  }

  const beforeConflictKeys = new Set(before.solve.conflicts.map((c) => [...c].sort().join('\0')));
  for (const conflict of after.solve.conflicts) {
    if (!beforeConflictKeys.has([...conflict].sort().join('\0'))) {
      events.push({ kind: 'locked', ids: [...conflict] });
    }
  }

  if (
    before.coupled &&
    !after.coupled &&
    result.primarySlug !== undefined &&
    ESCAPEMENT_SLUGS.has(result.primarySlug) &&
    result.primaryId !== undefined
  ) {
    events.push({ kind: 'couplingBroken', id: result.primaryId, slug: result.primarySlug });
  }
  if (before.eligible && !after.eligible && result.primaryId !== undefined) {
    events.push({
      kind: 'brokenChain',
      id: result.primaryId,
      firstMissingLink: after.firstMissingLink,
    });
  }
  if (!before.eligible && after.eligible && after.escapeId !== undefined) {
    events.push({ kind: 'firstBeatEligible', escapeId: after.escapeId });
  }

  // Milestones fire only on user edits, never on an example load (rule B1).
  const userMeshEdit =
    e.kind === 'place' || e.kind === 'drop' || e.kind === 'nudge' || e.kind === 'duplicate';
  if (userMeshEdit) {
    const milestones = new Set(next.milestones);
    const fire = (name: string): void => {
      if (!milestones.has(name)) {
        milestones.add(name);
        events.push({ kind: 'milestone', milestone: name });
      }
    };
    if ((e.kind === 'place' || e.kind === 'duplicate') && next.instances.length > 0) {
      fire('firstPlacement');
    }
    const newPairs = [...afterKeys.keys()].filter((k) => !beforeKeys.has(k));
    const slugOfPair = (key: string): string[] => {
      const pair = afterKeys.get(key)!;
      return pair.map((id) => next.instances.find((i) => i.id === id)?.slug ?? '');
    };
    if (newPairs.length > 0) {
      fire('firstMesh');
      if (newPairs.some((k) => slugOfPair(k).includes('mainspring-barrel'))) {
        fire('firstPoweredPair');
      }
    }
    if (!before.powered && after.powered) fire('chainReachesEscape');
    if (milestones.size !== next.milestones.size) {
      result = { ...result, session: { ...next, milestones } };
    }
  }

  return { session: result.session, events };
}

/**
 * Undo one snapshot: restores the graph (instances, selection, layer),
 * never the clock (sim time, amplitude, phase offset stay as they are)
 * and never counters or milestones backwards (both stay monotonic).
 * With nothing to undo, the session is returned unchanged.
 */
export function undo(s: Session): Session {
  const stack = s.undoStack ?? [];
  if (stack.length === 0) return s;
  const snap = stack[stack.length - 1];
  const counters: Record<string, number> = { ...s.counters };
  for (const [slug, n] of Object.entries(snap.counters)) {
    counters[slug] = Math.max(counters[slug] ?? 0, n);
  }
  const milestones = new Set(s.milestones);
  for (const m of snap.milestones) milestones.add(m);
  const selectedId =
    snap.selectedId !== undefined &&
    snap.instances.some((i) => i.id === snap.selectedId)
      ? snap.selectedId
      : undefined;
  return {
    ...s,
    instances: snap.instances.map(cloneInstance),
    counters,
    selectedId,
    activeLayer: snap.activeLayer,
    milestones,
    grabbedId: snap.grabbedId,
    grabbedInstance: snap.grabbedInstance ? cloneInstance(snap.grabbedInstance) : null,
    undoStack: stack.slice(0, -1),
  };
}
