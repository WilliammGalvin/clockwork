/**
 * Simulator app bootstrap and interaction wiring (Task 11): deep-link
 * boot (allowlist-validated), Pointer Events drag with magnet-snap and
 * rim-flick classification, grab-lifts-out, visibilitychange auto-pause,
 * and the render loop from session edits through solver snapshots to the
 * Three.js renderer + 2D overlay. Pure helpers (boot parsing, magnet
 * resolution, flick classification, picking, camera framing) are exported
 * for headless tests; DOM wiring lives in mountSimulatorApp.
 *
 * Copy is transcribed from docs/superpowers/specs/2026-12-25-timepiece-copy.md
 * (sentence case; never paraphrased).
 */
import { EXAMPLE_TRAIN, PART_BY_SLUG } from '../data/parts';
import type { ElementDef, LayerId } from '../data/types';
import { createClock, type SimClock } from '../sim/clock';
import {
  BALANCE_FREQ_HZ,
  ESCAPE_ADVANCE_RAD,
  amplitudeAt,
  escapeAngleForBeat,
  flickPhaseOffset,
  phaseAt as phaseInfoAt,
  scaledBalanceAngleAt,
} from '../sim/escapement';
import {
  applyEdit,
  chainState,
  couplingState,
  createSession,
  undo as undoSession,
  type Edit,
  type Session,
} from '../sim/session';
import {
  advanceMotion,
  createMotionState,
  strainOffsetRad,
  type MotionState,
} from '../sim/motion';
import type { Instance } from '../sim/types';
import { BALANCE_RIM_RADIUS_MM } from '../render/geometry';
import {
  drawOverlay,
  overlayMeshPairs,
  worldToScreen,
  type OverlayCamera,
} from '../render/overlay';
import { createRenderer, type RendererHandle } from '../render/renderer';
import { partDisplayName, poweredUngatedCaption } from './captions';
import {
  DEBUG_BUILD_ENABLED,
  DEBUG_READOUT_ATTR,
  formatDebugReadout,
  frameTimeP95Ms,
  hasDebugFlag,
} from './debug-readout';
import { disposeAudio } from './audio';
import { layerLabel } from './layers';
import {
  mountSimulator,
  type SimulatorChromeRegion,
  type SimulatorHandle,
} from './mount-simulator';
import {
  DEFAULT_SPEED_PRESET,
  formatPhaseStatus,
  presetById,
  type SpeedPresetId,
} from './transport';

/* ------------------------------------------------------------------ */
/* Copy (transcribed from the copy doc)                                */
/* ------------------------------------------------------------------ */

export const LOADING_TEXT = 'Loading the movement…';
export const UNKNOWN_PART_CAPTION = 'Unknown part. Drag a part in from the tray.';
export const REPLACE_CONFIRM_QUESTION = 'Replace current build with example train?';
export const REPLACE_BUTTON_TEXT = 'Replace';
export const KEEP_MINE_BUTTON_TEXT = 'Keep mine';
export const TAB_HIDDEN_CAPTION = "Paused. Tab hidden. Press Play when you return.";
export const WEBGL_FALLBACK_HEADING = 'This simulator needs WebGL.';
export const WEBGL_FALLBACK_BODY =
  'Your browser could not start the 3D view, so the movement cannot run here. The Learn pages still work. Start there.';
export const WEBGL_FALLBACK_LINK_TEXT = 'Read the Learn pages';

/* ------------------------------------------------------------------ */
/* Deep links: boot parsing + BootResult (design deep-link contract)   */
/* ------------------------------------------------------------------ */

const SPEED_IDS = new Set<string>(['study', 'slow', 'real']);
const MAX_PARAM_LENGTH = 64;

export interface ParsedBootParams {
  train?: 'example';
  speed?: SpeedPresetId;
  part?: string;
  focus?: string;
  unknownPart: boolean;
}

function validSlugParam(value: string | null): string | undefined {
  if (!value || value.length > MAX_PARAM_LENGTH) return undefined;
  return PART_BY_SLUG.has(value) ? value : undefined;
}

/**
 * Parse + allowlist-validate the `/simulator` query string. Unknown or
 * oversize values are ignored (never an error page); `focus` is inert
 * without a valid `part`.
 */
export function parseBootParams(search: string): ParsedBootParams {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const trainRaw = params.get('train');
  const speedRaw = params.get('speed');
  const partRaw = params.get('part');
  const part = validSlugParam(partRaw);
  const focusSlug = validSlugParam(params.get('focus'));
  const result: ParsedBootParams = {
    unknownPart: partRaw !== null && part === undefined,
  };
  if (trainRaw === 'example') result.train = 'example';
  if (speedRaw && speedRaw.length <= MAX_PARAM_LENGTH && SPEED_IDS.has(speedRaw)) {
    result.speed = speedRaw as SpeedPresetId;
  }
  if (part !== undefined) result.part = part;
  if (part !== undefined && focusSlug !== undefined) result.focus = focusSlug;
  return result;
}

export type BootStart = 'empty' | 'example' | 'confirm-replace' | 'part-focused';

export interface BootResult {
  start: BootStart;
  speedPreset: SpeedPresetId;
  partSlug?: string;
  focusSlug?: string;
  train?: 'example';
  unknownPart?: boolean;
}

export interface BootOpts {
  /** The plate already holds a build (e.g. a link followed in-app). */
  nonEmpty?: boolean;
  instanceCount?: number;
}

/**
 * Resolve the boot plan for a search string. `?speed=` wins over the
 * STUDY first-Play default (it is the preset for the next Play; boot
 * never autoplays). `?train=example` on a non-empty plate requires
 * confirmation instead of destroying the build.
 */
export function bootSimulator(search: string, opts: BootOpts = {}): BootResult {
  const parsed = parseBootParams(search);
  const nonEmpty = opts.nonEmpty ?? (opts.instanceCount ?? 0) > 0;
  const result: BootResult = {
    start: 'empty',
    speedPreset: parsed.speed ?? DEFAULT_SPEED_PRESET,
  };
  if (parsed.train !== undefined) {
    result.train = 'example';
    result.start = nonEmpty ? 'confirm-replace' : 'example';
  } else if (parsed.part !== undefined) {
    result.start = 'part-focused';
  }
  if (parsed.part !== undefined) result.partSlug = parsed.part;
  if (parsed.focus !== undefined) result.focusSlug = parsed.focus;
  if (parsed.unknownPart) result.unknownPart = true;
  return result;
}

/** First placed instance of a type slug, in plate order (deep-link rule). */
export function firstInstanceOfSlug(
  instances: Instance[],
  slug: string | undefined,
): Instance | undefined {
  if (!slug) return undefined;
  return instances.find((i) => i.slug === slug);
}

/* ------------------------------------------------------------------ */
/* Mesh geometry shared with the solver's rule                         */
/* ------------------------------------------------------------------ */

const MESH_TOLERANCE = 0.02;
/** Placement grid step: finer than the smallest mesh tolerance (0.17mm). */
export const PLACEMENT_GRID_STEP_MM = 0.125;

interface ElementRef {
  kind: 'wheel' | 'pinion';
  el: ElementDef;
}

function mateableElements(slug: string): ElementRef[] {
  const def = PART_BY_SLUG.get(slug);
  if (!def || !def.geared) return [];
  const refs: ElementRef[] = [];
  if (def.greatWheel) refs.push({ kind: 'wheel', el: def.greatWheel });
  if (def.wheel) refs.push({ kind: 'wheel', el: def.wheel });
  if (def.pinion) refs.push({ kind: 'pinion', el: def.pinion });
  // The escape wheel itself meshes nothing; only its pinion is driven.
  if (slug === 'escape-wheel') return refs.filter((r) => r.el !== def.wheel);
  return refs;
}

/** Ideal centre distances at which `draggedSlug` could mesh with `mateSlug`. */
export function mateableIdeals(draggedSlug: string, mateSlug: string): number[] {
  const ideals: number[] = [];
  for (const a of mateableElements(draggedSlug)) {
    for (const b of mateableElements(mateSlug)) {
      if (a.kind === b.kind) continue;
      if (a.el.moduleMm !== b.el.moduleMm) continue;
      if (Math.abs(a.el.planeY - b.el.planeY) >= 1) continue;
      ideals.push(a.el.pitchRadiusMm + b.el.pitchRadiusMm);
    }
  }
  return ideals;
}

export type MagnetWindow = 'in-tolerance' | 'brightened' | 'outside';

/**
 * Magnet window around an ideal centre distance: within the mesh
 * tolerance (±2%) the release snaps; within twice the tolerance the
 * pitch rings brighten; beyond that there is no magnet pull.
 */
export function magnetToleranceWindow(distanceMm: number, idealMm: number): MagnetWindow {
  if (!Number.isFinite(distanceMm) || !Number.isFinite(idealMm) || idealMm <= 0) {
    return 'outside';
  }
  const rel = Math.abs(distanceMm - idealMm) / idealMm;
  if (rel <= MESH_TOLERANCE + 1e-9) return 'in-tolerance';
  if (rel <= 2 * MESH_TOLERANCE + 1e-9) return 'brightened';
  return 'outside';
}

export function gridSnapPosition(point: { x: number; y: number }): { x: number; y: number } {
  return {
    x: Math.round(point.x / PLACEMENT_GRID_STEP_MM) * PLACEMENT_GRID_STEP_MM,
    y: Math.round(point.y / PLACEMENT_GRID_STEP_MM) * PLACEMENT_GRID_STEP_MM,
  };
}

export type DragResolution =
  | {
      kind: 'magnet';
      mateId: string;
      position: { x: number; y: number };
      idealDistanceMm: number;
      window: 'in-tolerance';
    }
  | {
      kind: 'brightened';
      mateId: string;
      position: { x: number; y: number };
      magnetTarget: { x: number; y: number };
      idealDistanceMm: number;
      window: 'brightened';
    }
  | { kind: 'grid'; position: { x: number; y: number } }
  | { kind: 'spring-back'; position: { x: number; y: number } };

const COINCIDENCE_EPS_MM = 1e-6;
/** Hands-to-arbor coaxial snap window, in mm. */
export const HANDS_COAXIAL_SNAP_MM = 1.5;
/** Hands near-arbor window: inside this the seat rings brighten and a
 * release seats on the arbor (the drop catches at the carrier centre). */
export const HANDS_NEAR_SNAP_MM = 3;

/**
 * Resolve a drag pointer position: coincident-shaft spring-back wins over
 * magnet-snap; inside tolerance the position snaps to the exact centre
 * distance along the bearing to the mate; inside twice the tolerance the
 * mate is reported (rings brighten) but the grid position stands; outside,
 * plain grid snap.
 */
export function resolveDragPosition(args: {
  slug: string;
  pointer: { x: number; y: number };
  instances: Instance[];
  excludeId?: string;
  original?: { x: number; y: number };
}): DragResolution {
  const { slug, pointer, instances, excludeId, original } = args;
  const others = instances.filter((i) => i.id !== excludeId);

  // Hands seat coaxially on the centre/fourth arbors: within the snap
  // window the drop lands exactly on the shaft (session exempts this
  // pair from coincidence refusal). Checked before spring-back, which
  // would otherwise win at the exact centre.
  if (slug === 'hands') {
    let bestCarrier: Instance | undefined;
    let bestDist = Infinity;
    for (const other of others) {
      if (other.slug !== 'centre-wheel' && other.slug !== 'fourth-wheel') continue;
      const d = Math.hypot(other.x - pointer.x, other.y - pointer.y);
      if (d < bestDist) {
        bestDist = d;
        bestCarrier = other;
      }
    }
    if (bestCarrier && bestDist <= HANDS_COAXIAL_SNAP_MM) {
      return {
        kind: 'magnet',
        mateId: bestCarrier.id,
        position: { x: bestCarrier.x, y: bestCarrier.y },
        idealDistanceMm: 0,
        window: 'in-tolerance',
      };
    }
    if (bestCarrier && bestDist <= HANDS_NEAR_SNAP_MM) {
      return {
        kind: 'brightened',
        mateId: bestCarrier.id,
        position: gridSnapPosition(pointer),
        magnetTarget: { x: bestCarrier.x, y: bestCarrier.y },
        idealDistanceMm: 0,
        window: 'brightened',
      };
    }
  }

  // Coincidence is judged on the snapped drop position, not the raw
  // pointer: placement always lands on the grid, so aiming exactly at a
  // placed centre (within a grid step) already predicts the spring-back.
  const snappedPointer = gridSnapPosition(pointer);
  for (const other of others) {
    if (Math.hypot(other.x - snappedPointer.x, other.y - snappedPointer.y) <= COINCIDENCE_EPS_MM) {
      return { kind: 'spring-back', position: original ?? snappedPointer };
    }
  }

  let best: {
    mate: Instance;
    ideal: number;
    window: MagnetWindow;
    absErr: number;
  } | undefined;
  for (const mate of others) {
    const dist = Math.hypot(mate.x - pointer.x, mate.y - pointer.y);
    for (const ideal of mateableIdeals(slug, mate.slug)) {
      const window = magnetToleranceWindow(dist, ideal);
      if (window === 'outside') continue;
      const absErr = Math.abs(dist - ideal);
      if (!best || absErr < best.absErr - 1e-12) best = { mate, ideal, window, absErr };
    }
  }

  if (best) {
    const dx = pointer.x - best.mate.x;
    const dy = pointer.y - best.mate.y;
    const len = Math.hypot(dx, dy) || 1;
    const magnetTarget = {
      x: best.mate.x + (dx / len) * best.ideal,
      y: best.mate.y + (dy / len) * best.ideal,
    };
    if (best.window === 'in-tolerance') {
      return {
        kind: 'magnet',
        mateId: best.mate.id,
        position: magnetTarget,
        idealDistanceMm: best.ideal,
        window: 'in-tolerance',
      };
    }
    return {
      kind: 'brightened',
      mateId: best.mate.id,
      position: gridSnapPosition(pointer),
      magnetTarget,
      idealDistanceMm: best.ideal,
      window: 'brightened',
    };
  }
  return { kind: 'grid', position: gridSnapPosition(pointer) };
}

/* ------------------------------------------------------------------ */
/* Rim-flick vs centre-move                                            */
/* ------------------------------------------------------------------ */

export const FLICK_MIN_TANGENTIAL_DEG = 20;
/** Grabbing at least this fraction of the rim radius counts as a rim grab. */
export const FLICK_RIM_FRACTION = 0.5;
/** Amplitude degrees gained per degree-per-second of rim flick speed. */
export const FLICK_AMPLITUDE_PER_DEG_PER_S = 0.6;
export const MAX_FLICK_AMPLITUDE_DEG = 315;

/**
 * Balance rim-flick vs centre-move classifier: a rim grab swept
 * tangentially at least 20° around the staff is a flick; a centre grab
 * (or any other part) is a move.
 */
export function flickVsMove(args: {
  slug: string;
  grabOffsetMm: number;
  sweptTangentialDeg: number;
  rimRadiusMm?: number;
}): 'flick' | 'move' {
  const rim = args.rimRadiusMm ?? BALANCE_RIM_RADIUS_MM;
  if (args.slug !== 'balance-wheel') return 'move';
  if (args.grabOffsetMm < FLICK_RIM_FRACTION * rim) return 'move';
  return Math.abs(args.sweptTangentialDeg) >= FLICK_MIN_TANGENTIAL_DEG ? 'flick' : 'move';
}

/** Flick-set amplitude: proportional to flick speed, clamped [0°, 315°]. */
export function flickAmplitudeDeg(sweptDeg: number, elapsedS: number): number {
  const swept = Math.abs(sweptDeg);
  if (!Number.isFinite(swept) || swept === 0) return 0;
  if (!Number.isFinite(elapsedS) || elapsedS <= 0) return MAX_FLICK_AMPLITUDE_DEG;
  const degPerS = swept / elapsedS;
  return Math.min(
    MAX_FLICK_AMPLITUDE_DEG,
    Math.max(0, degPerS * FLICK_AMPLITUDE_PER_DEG_PER_S),
  );
}

/** Signed smallest angle (degrees) swept around `centre` from `from` to `to`. */
export function sweptAngleDeg(
  centre: { x: number; y: number },
  from: { x: number; y: number },
  to: { x: number; y: number },
): number {
  const a1 = Math.atan2(from.y - centre.y, from.x - centre.x);
  const a2 = Math.atan2(to.y - centre.y, to.x - centre.x);
  let d = ((a2 - a1) * 180) / Math.PI;
  while (d > 180) d -= 360;
  while (d < -180) d += 360;
  return d;
}

/* ------------------------------------------------------------------ */
/* Picking (active layer first)                                        */
/* ------------------------------------------------------------------ */

const UNGEARED_PICK_RADIUS_MM: Record<string, number> = {
  'pallet-fork': 3.2,
  'balance-wheel': BALANCE_RIM_RADIUS_MM + 0.6,
  hairspring: 3.7,
  'bridges-and-cocks': 5.5,
  'mainplate-and-jewels': 6.6,
  dial: 8.1,
  hands: 6.6,
};

export function pickRadiusMm(slug: string): number {
  const els = mateableElements(slug);
  // Include the escape wheel's own teeth for picking even though it never meshes.
  const def = PART_BY_SLUG.get(slug);
  const all = def?.wheel ? [...els, { kind: 'wheel' as const, el: def.wheel }] : els;
  if (all.length > 0) {
    return Math.max(...all.map((r) => r.el.pitchRadiusMm)) + 0.6;
  }
  return UNGEARED_PICK_RADIUS_MM[slug] ?? 3;
}

/**
 * Raycast-equivalent picking onto the plate plane: instances on the
 * active layer win first (upper layers never block dragging below),
 * then the nearest centre within the part's pick radius.
 */
export function pickInstanceAt(
  point: { x: number; y: number },
  instances: Instance[],
  activeLayer: LayerId,
): Instance | undefined {
  let best: { inst: Instance; active: boolean; ratio: number } | undefined;
  for (const inst of instances) {
    const radius = pickRadiusMm(inst.slug);
    const dist = Math.hypot(inst.x - point.x, inst.y - point.y);
    if (dist > radius) continue;
    const active = (PART_BY_SLUG.get(inst.slug)?.homeLayer ?? 'gear-train') === activeLayer;
    const ratio = dist / radius;
    if (
      !best ||
      (active && !best.active) ||
      (active === best.active && ratio < best.ratio - 1e-12)
    ) {
      best = { inst, active, ratio };
    }
  }
  return best?.inst;
}

/* ------------------------------------------------------------------ */
/* Camera framing                                                      */
/* ------------------------------------------------------------------ */

export const PLATE_RADIUS_MM = 52;

export interface CameraBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export function boundsOfPoints(points: { x: number; y: number }[]): CameraBounds {
  if (points.length === 0) {
    return { minX: -PLATE_RADIUS_MM, maxX: PLATE_RADIUS_MM, minY: -PLATE_RADIUS_MM, maxY: PLATE_RADIUS_MM };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, maxX, minY, maxY };
}

/** Largest pitch radius drawn for a part (0 for non-geared parts). */
export function maxPitchRadiusMm(slug: string): number {
  if (slug === 'balance-wheel') return BALANCE_RIM_RADIUS_MM;
  // Ungeared extents so camera bounds never crop these parts.
  if (slug === 'pallet-fork') return 4;
  if (slug === 'hairspring') return 3.7;
  const def = PART_BY_SLUG.get(slug);
  if (!def) return 0;
  const radii = [def.greatWheel, def.wheel, def.pinion]
    .filter((el): el is ElementDef => el !== undefined)
    .map((el) => el.pitchRadiusMm);
  return radii.length > 0 ? Math.max(...radii) : 0;
}

/**
 * Bounds expanded by each part's max pitch radius (C2-05), so framing
 * covers whole wheels instead of clipping them at the stage edge.
 */
export function boundsOfParts(
  points: { slug: string; x: number; y: number }[],
): CameraBounds {
  if (points.length === 0) {
    return { minX: -PLATE_RADIUS_MM, maxX: PLATE_RADIUS_MM, minY: -PLATE_RADIUS_MM, maxY: PLATE_RADIUS_MM };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    const r = maxPitchRadiusMm(p.slug);
    minX = Math.min(minX, p.x - r);
    maxX = Math.max(maxX, p.x + r);
    minY = Math.min(minY, p.y - r);
    maxY = Math.max(maxY, p.y + r);
  }
  return { minX, maxX, minY, maxY };
}

export function cameraForBounds(
  bounds: CameraBounds,
  viewportW: number,
  viewportH: number,
  fill = 0.85,
): OverlayCamera {
  const w = Math.max(1, bounds.maxX - bounds.minX);
  const h = Math.max(1, bounds.maxY - bounds.minY);
  const zoomX = (Math.max(1, viewportW) * fill) / w;
  const zoomY = (Math.max(1, viewportH) * fill) / h;
  return {
    cx: (bounds.minX + bounds.maxX) / 2,
    cy: (bounds.minY + bounds.maxY) / 2,
    zoom: Math.min(zoomX, zoomY),
  };
}

/** Fit view: the placed parts (or the whole plate when empty). */
export function fitAllCamera(
  viewportW: number,
  viewportH: number,
  instances: Instance[],
): OverlayCamera {
  if (instances.length === 0) {
    return cameraForBounds(
      { minX: -PLATE_RADIUS_MM, maxX: PLATE_RADIUS_MM, minY: -PLATE_RADIUS_MM, maxY: PLATE_RADIUS_MM },
      viewportW,
      viewportH,
      0.9,
    );
  }
  const bounds = boundsOfParts(instances);
  const pad = 2;
  return cameraForBounds(
    {
      minX: bounds.minX - pad,
      maxX: bounds.maxX + pad,
      minY: bounds.minY - pad,
      maxY: bounds.maxY + pad,
    },
    viewportW,
    viewportH,
    0.85,
  );
}

/**
 * Default framing decision (Task 9 legibility gate): at whole-plate
 * fit-all the compound wheels occlude their pinions, so the simulator
 * opens framed on the gear-train area (the canonical example-train
 * bounds) rather than the whole plate. Fit view (F) still fits all.
 */
export function defaultSimulatorCamera(
  viewportW: number,
  viewportH: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _instances?: Instance[],
): OverlayCamera {
  // C2-05: frame the gear-train area including wheel radii (still 0.8
  // fill for legibility), not centres only — large wheels clipped.
  return cameraForBounds(boundsOfParts(EXAMPLE_TRAIN), viewportW, viewportH, 0.8);
}

/** Inverse of the overlay's worldToScreen (screen px → world mm). */
export function screenToWorld(
  px: number,
  py: number,
  viewportW: number,
  viewportH: number,
  camera: OverlayCamera,
): { x: number; y: number } {
  return {
    x: camera.cx + (px - viewportW / 2) / camera.zoom,
    y: camera.cy - (py - viewportH / 2) / camera.zoom,
  };
}

/** WebGL probe, run before renderer creation (no retry loop on failure). */
export function probeWebGL(): boolean {
  try {
    if (typeof document === 'undefined') return false;
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Snapshot angles from the sim core                                   */
/* ------------------------------------------------------------------ */

const DEG_TO_RAD = Math.PI / 180;
const FORK_SWING_RAD = 5 * DEG_TO_RAD; // ≈10° banking-to-banking travel

function computeLiveAmplitude(
  session: Session,
  clock: SimClock,
  flickAmpDeg: number,
  flickAtSimS: number,
): number {
  const chain = chainState(session.instances);
  return amplitudeAt(
    { coupled: chain.coupled, running: chain.eligible },
    flickAmpDeg,
    Math.max(0, clock.simTimeS - flickAtSimS),
  );
}

function computeShaftAngles(
  session: Session,
  clock: SimClock,
  liveAmplitudeDeg: number,
  motion: MotionState,
  dtSimS: number,
): Map<string, number> {
  const chain = chainState(session.instances);
  const t = clock.simTimeS;
  const phase = phaseInfoAt(t);
  const escapeTotalRad =
    phase.beat * ESCAPE_ADVANCE_RAD + escapeAngleForBeat(phase.fraction);
  // Accumulated geared angles (running + B4 spin-down); the integrator
  // sees session instances only — drag ghosts are seeded by the caller.
  const angles = new Map(
    advanceMotion(motion, session.instances, chain, escapeTotalRad, dtSimS),
  );
  const coupling = couplingState(session.instances);
  const sine = Math.sin(2 * Math.PI * 3 * t + session.phaseOffset);

  const bySlug = (slug: string) => session.instances.find((i) => i.slug === slug);
  const centreAngle = () => {
    const c = bySlug('centre-wheel');
    return c ? (angles.get(c.id) ?? c.shaftAngle) : undefined;
  };
  const fourthAngle = () => {
    const f = bySlug('fourth-wheel');
    return f ? (angles.get(f.id) ?? f.shaftAngle) : undefined;
  };

  for (const inst of session.instances) {
    if (inst.slug === 'balance-wheel') {
      angles.set(inst.id, scaledBalanceAngleAt(t, session.phaseOffset, liveAmplitudeDeg));
      continue;
    }
    if (inst.slug === 'pallet-fork') {
      const coupledFork = coupling.coupled && coupling.forkId === inst.id;
      angles.set(inst.id, coupledFork ? FORK_SWING_RAD * sine * (liveAmplitudeDeg / 290) : 0);
      continue;
    }
    if (inst.slug === 'hands') {
      const onCentre = bySlug('centre-wheel');
      const onFourth = bySlug('fourth-wheel');
      const at = (other?: Instance) =>
        other !== undefined &&
        Math.hypot(other.x - inst.x, other.y - inst.y) <= COINCIDENCE_EPS_MM;
      if (at(onCentre)) angles.set(inst.id, centreAngle() ?? inst.shaftAngle);
      else if (at(onFourth)) angles.set(inst.id, fourthAngle() ?? inst.shaftAngle);
      else angles.set(inst.id, inst.shaftAngle);
      continue;
    }
    // Geared shafts keep their accumulated motion angle; held-ungated
    // (B3/B5) shafts add the bounded strain shiver on top.
    if (!angles.has(inst.id)) angles.set(inst.id, inst.shaftAngle);
    const heldS = motion.heldElapsedS.get(inst.id);
    if (heldS !== undefined) {
      angles.set(inst.id, angles.get(inst.id)! + strainOffsetRad(heldS, t));
    }
  }
  return angles;
}

/* ------------------------------------------------------------------ */
/* App wiring                                                          */
/* ------------------------------------------------------------------ */

interface DragState {
  mode: 'move' | 'flick-candidate' | 'pan';
  id?: string;
  slug: string;
  centre: { x: number; y: number };
  original: { x: number; y: number };
  grabOffsetMm: number;
  sweptDeg: number;
  lastPointerWorld: { x: number; y: number };
  startMs: number;
  startClient: { x: number; y: number };
  panStartCamera?: OverlayCamera;
  flickConfirmed: boolean;
  convertedToMove: boolean;
}

interface TrayDragState {
  slug: string;
  startClient: { x: number; y: number };
  active: boolean;
}

export type SimulatorHostEvent =
  | { type: 'part-selected'; slug: string }
  | { type: 'first-beat' }
  | { type: 'playing' }
  | { type: 'webgl-failed' };

export interface MountSimulatorAppOpts {
  /** Sandbox deep links; sandbox mode only (default: location.search). */
  search?: string;
  mode?: 'sandbox' | 'isolated';
  /** Isolated mode: PartDef slug to frame (camera + selection). */
  part?: string;
  /** Isolated mode: placements source. Only 'example' exists. */
  train?: 'example';
  /** Isolated mode: explicit placements (wins over train when both given). */
  placements?: { slug: string; x: number; y: number }[];
  speed?: SpeedPresetId;
  /** Isolated mode only: start playing on mount (never under reduced-motion). */
  autoplay?: boolean;
  /** Default: sandbox true (after first gesture), isolated false. */
  sound?: boolean;
  chrome?: Partial<Record<SimulatorChromeRegion, boolean>>;
  transport?: 'full' | 'minimal' | 'none';
  onEvent?: (e: SimulatorHostEvent) => void;
}

export interface ResolvedMountConfig {
  mode: 'sandbox' | 'isolated';
  search?: string;
  part?: string;
  train?: 'example';
  placements?: { slug: string; x: number; y: number }[];
  speed?: SpeedPresetId;
  autoplay: boolean;
  sound: boolean;
  transport: 'full' | 'minimal' | 'none';
  chrome: Record<SimulatorChromeRegion, boolean>;
  scopeKeys: boolean;
  editable: boolean;
}

/**
 * Resolve public mount options to a complete config (pure; headless
 * tests pin the sandbox defaults to today's full shell and the
 * isolated defaults to the embed presentation). Invalid part/speed
 * values are dropped, mirroring parseBootParams allowlisting.
 */
export function resolveMountConfig(
  opts: MountSimulatorAppOpts = {},
): ResolvedMountConfig {
  const mode = opts.mode === 'isolated' ? 'isolated' : 'sandbox';
  const chromeDefaults: Record<SimulatorChromeRegion, boolean> =
    mode === 'isolated'
      ? { tray: false, layers: false, inspector: false, help: false, captions: false }
      : { tray: true, layers: true, inspector: true, help: true, captions: true };
  const chrome = { ...chromeDefaults };
  for (const region of Object.keys(chromeDefaults) as SimulatorChromeRegion[]) {
    if (opts.chrome?.[region] !== undefined) chrome[region] = opts.chrome[region] as boolean;
  }
  const speed =
    opts.speed && opts.speed.length <= MAX_PARAM_LENGTH && SPEED_IDS.has(opts.speed)
      ? opts.speed
      : undefined;
  const placements =
    mode === 'isolated' && opts.placements
      ? opts.placements.filter(
          (p) =>
            p &&
            PART_BY_SLUG.has(p.slug) &&
            Number.isFinite(p.x) &&
            Number.isFinite(p.y),
        )
      : undefined;
  return {
    mode,
    search: mode === 'sandbox' ? opts.search : undefined,
    part: mode === 'isolated' ? validSlugParam(opts.part ?? null) : undefined,
    train: opts.train === 'example' ? 'example' : undefined,
    placements: placements && placements.length > 0 ? placements : undefined,
    speed,
    autoplay: opts.autoplay ?? false,
    sound: opts.sound ?? mode === 'sandbox',
    transport: opts.transport ?? (mode === 'isolated' ? 'minimal' : 'full'),
    chrome,
    scopeKeys: mode === 'isolated',
    editable: mode === 'sandbox',
  };
}

export interface SimulatorAppHandle {
  destroy(): void;
  setPlaying(playing: boolean): void;
  /** Gate rAF + renderer drawing + clock advance (offscreen embeds). State (incl. playing) is preserved. */
  setSuspended(suspended: boolean): void;
  /** Select + centre the camera on the first placed instance of a slug. */
  focusPart(slug: string): void;
}

export function mountSimulatorApp(
  root: HTMLElement,
  opts: MountSimulatorAppOpts = {},
): SimulatorAppHandle {
  const cfg = resolveMountConfig(opts);
  const search =
    cfg.mode === 'sandbox'
      ? (cfg.search ?? (typeof location !== 'undefined' ? location.search : ''))
      : '';
  const boot: BootResult =
    cfg.mode === 'sandbox'
      ? bootSimulator(search)
      : {
          start: cfg.train ? 'example' : 'part-focused',
          speedPreset: cfg.speed ?? DEFAULT_SPEED_PRESET,
          partSlug: cfg.part,
          focusSlug: cfg.part,
          train: cfg.train,
        };
  // Isolated embeds open on the focus part's home layer at full
  // opacity (a dial page shows the dial; a train part shows the train).
  let session: Session = createSession(
    cfg.mode === 'isolated' && cfg.part
      ? { activeLayer: PART_BY_SLUG.get(cfg.part)?.homeLayer }
      : {},
  );
  let clock: SimClock = createClock();
  let playing = false;
  let preset: SpeedPresetId = boot.speedPreset;
  let camera: OverlayCamera = { cx: 0, cy: 0, zoom: 20 };
  let flickAmpDeg = 0;
  let flickAtSimS = 0;
  let motion: MotionState = createMotionState();
  let lastMotionSimS = 0;
  /** Latest accumulated angles, for drag-ghost continuity at grab time. */
  let lastAngles = new Map<string, number>();
  let dragGhostAngle: number | undefined;
  let firstBeatNotified = false;
  let bootExampleApplied = false;
  let disposed = false;
  let suspended = false;
  const disposers: (() => void)[] = [];

  const bootAppliedEdit = (e: Edit): void => {
    applySimulatorEdit(e, { fromBoot: true });
  };
  void bootAppliedEdit;

  // The shell is mounted first so loading fallback text replaces it cleanly.
  let handle: SimulatorHandle | undefined;
  let renderer: RendererHandle | undefined;

  function resetClockForExample(fromBoot: boolean): void {
    clock = createClock();
    motion = createMotionState();
    lastMotionSimS = 0;
    clock.pause();
    clock.setSpeed(presetById(preset).multiplier);
    flickAmpDeg = 0;
    flickAtSimS = 0;
    firstBeatNotified = false;
    if (!fromBoot) {
      preset = 'study';
      clock.setSpeed(presetById(preset).multiplier);
      handle?.setPreset(preset);
    }
    playing = false;
    handle?.setPlaying(false);
  }

  function applySimulatorEdit(e: Edit, editOpts: { fromBoot?: boolean } = {}): void {
    if (e.kind === 'flick') {
      flickAmpDeg = e.deg;
      flickAtSimS = clock.simTimeS;
      // No explicit phase (inspector button): start at angle zero rising
      // so the balance swings from equilibrium instead of popping to
      // wherever the stale analytic phase happens to be.
      if (e.phaseOffset === undefined) {
        e = { ...e, phaseOffset: -2 * Math.PI * BALANCE_FREQ_HZ * clock.simTimeS };
      }
    }
    const result = applyEdit(session, e);
    const wasExample = e.kind === 'loadExample';
    session = result.session;
    if (wasExample) {
      bootExampleApplied = editOpts.fromBoot === true || bootExampleApplied;
      resetClockForExample(editOpts.fromBoot === true);
    }
    handle?.update(session, result.events);
    if (wasExample && e.kind === 'loadExample') {
      // No milestones on example load (session rule B1); the caption is
      // pushed by captionForEvent via update() above.
    }
    renderFrame();
  }

  /**
   * Where a release lands: a brightened drag catches at the exact
   * magnet target (the chip promised "release to catch"), every other
   * resolution lands at its resolved position.
   */
  function dropPositionFor(res: DragResolution): { x: number; y: number } {
    return res.kind === 'brightened' ? res.magnetTarget : res.position;
  }

  /**
   * Preserve the grabbed part's accumulated angle across the drop:
   * motion drops absent ids from its angle map and reseeds from the
   * stored shaftAngle, so without this a running wheel pops back to
   * its stale stored angle on grab and again on drop.
   */
  function seedGrabbedAngle(): void {
    const id = session.grabbedId;
    const held = session.grabbedInstance;
    if (!id || !held || dragGhostAngle === undefined) return;
    if (held.shaftAngle !== dragGhostAngle) {
      session = { ...session, grabbedInstance: { ...held, shaftAngle: dragGhostAngle } };
    }
    motion.angles.set(id, dragGhostAngle);
  }

  function stageSize(): { w: number; h: number } {
    const el = handle?.stage;
    return {
      w: Math.max(1, el?.clientWidth ?? 1),
      h: Math.max(1, el?.clientHeight ?? 1),
    };
  }

  let debugEl: HTMLElement | undefined;
  const debugFrameSamplesMs: number[] = [];
  let lastDebugUpdateTs = 0;

  let ghostChip: HTMLElement | undefined;
  let drag: DragState | undefined;
  let trayDrag: TrayDragState | undefined;
  let dragResolution: DragResolution | undefined;
  let dragGhost: Instance | undefined;

  function chipText(
    slug: string,
    state?: 'in-tolerance' | 'near-mesh' | 'no-match',
  ): string {
    const home = PART_BY_SLUG.get(slug)?.homeLayer ?? 'gear-train';
    const base = `${partDisplayName(slug)} · ${layerLabel(home)} layer`;
    if (state === 'in-tolerance') {
      return slug === 'hands'
        ? `${base} · Seats on the arbor`
        : `${base} · Mesh will catch here`;
    }
    if (state === 'near-mesh') {
      return slug === 'hands'
        ? `${base} · Near the arbor, release to seat`
        : `${base} · Near a mesh, release to catch`;
    }
    if (state === 'no-match') {
      return slug === 'hands' ? base : `${base} · No matching mesh here`;
    }
    return base;
  }

  /**
   * Drag-chip state from a resolved drag: inside tolerance the mesh will
   * catch on release; inside twice the tolerance it is close; parts that
   * are adjacent but cannot mate (wrong pitch or same kind) read as no
   * match, so the silence of the rings is explained instead of felt.
   */
  function dragChipState(res: DragResolution | undefined, slug: string): 'in-tolerance' | 'near-mesh' | 'no-match' | undefined {
    if (!res) return undefined;
    if (res.kind === 'magnet') return 'in-tolerance';
    if (res.kind === 'brightened') return 'near-mesh';
    if (res.kind === 'spring-back') return undefined;
    // Plain grid: explain the pinch only beside a geared part the user
    // could plausibly be aiming at, so the hint never fires on an empty
    // plate or beside coupling-only neighbours (fork, dial, bridges).
    // The band is pair-relative: just outside the catch window of a
    // real mating pair (0.85×–1.15× its ideal distances — the fourth
    // wheel's 16.25mm ideal sits beyond any single absolute band), or
    // within the summed pitch radii of a pair that cannot mate at all.
    if (slug === 'hands') return undefined;
    const draggedRefs = mateableElements(slug);
    if (draggedRefs.length === 0) return undefined;
    const others = session.instances.filter((i) => i.id !== (drag?.id ?? ''));
    const near = others.some((other) => {
      const otherRefs = mateableElements(other.slug);
      if (otherRefs.length === 0) return false;
      const dist = Math.hypot(other.x - res.position.x, other.y - res.position.y);
      const ideals = mateableIdeals(slug, other.slug);
      if (ideals.length > 0) {
        return dist >= Math.min(...ideals) * 0.85 && dist <= Math.max(...ideals) * 1.15;
      }
      const reach =
        (Math.max(...draggedRefs.map((r) => r.el.pitchRadiusMm)) +
          Math.max(...otherRefs.map((r) => r.el.pitchRadiusMm))) *
        1.05;
      return dist <= reach;
    });
    return near ? 'no-match' : undefined;
  }

  function showChip(text: string, clientX: number, clientY: number): void {
    if (!handle || !ghostChip) return;
    const rect = handle.stage.getBoundingClientRect();
    ghostChip.hidden = false;
    ghostChip.textContent = text;
    // Keep the chip inside the stage at the right/bottom edges instead
    // of letting it spill past the plate where the state text is cut off.
    const left = Math.min(
      Math.max(0, clientX - rect.left + 12),
      Math.max(0, rect.width - ghostChip.offsetWidth),
    );
    const top = Math.min(
      Math.max(0, clientY - rect.top + 12),
      Math.max(0, rect.height - ghostChip.offsetHeight),
    );
    ghostChip.style.left = `${left}px`;
    ghostChip.style.top = `${top}px`;
  }

  function hideChip(): void {
    if (ghostChip) ghostChip.hidden = true;
  }

  function pointerWorld(event: PointerEvent): { x: number; y: number } {
    const rect = handle!.stage.getBoundingClientRect();
    const { w, h } = stageSize();
    return screenToWorld(event.clientX - rect.left, event.clientY - rect.top, w || rect.width, h || rect.height, camera);
  }

  let cameraTouched = false;
  function setCamera(next: OverlayCamera, user = true): void {
    camera = { ...next };
    if (user) cameraTouched = true;
    renderer?.setCamera({ cx: camera.cx, cy: camera.cy, zoom: camera.zoom });
    renderFrame();
  }

  function fitView(): void {
    const { w, h } = stageSize();
    setCamera(fitAllCamera(w, h, session.instances));
  }

  function selectInstance(id: string | undefined): void {
    if (session.selectedId === id) return;
    session = { ...session, selectedId: id };
    handle?.update(session, []);
    if (id) {
      const inst = session.instances.find((i) => i.id === id);
      if (inst) opts.onEvent?.({ type: 'part-selected', slug: inst.slug });
    }
    renderFrame();
  }

  // Confirm-replace bar (deep link on a non-empty plate).
  let confirmBar: HTMLElement | undefined;
  function showConfirmReplace(): void {
    if (!handle || confirmBar) return;
    const bar = document.createElement('div');
    bar.className = 'sim-confirm-replace';
    bar.setAttribute('role', 'alertdialog');
    bar.setAttribute('aria-label', REPLACE_CONFIRM_QUESTION);
    const text = document.createElement('span');
    text.textContent = REPLACE_CONFIRM_QUESTION;
    bar.appendChild(text);
    const replaceBtn = document.createElement('button');
    replaceBtn.type = 'button';
    replaceBtn.textContent = REPLACE_BUTTON_TEXT;
    const onReplace = () => {
      hideConfirmReplace();
      applySimulatorEdit({ kind: 'loadExample' });
    };
    replaceBtn.addEventListener('click', onReplace);
    disposers.push(() => replaceBtn.removeEventListener('click', onReplace));
    const keepBtn = document.createElement('button');
    keepBtn.type = 'button';
    keepBtn.textContent = KEEP_MINE_BUTTON_TEXT;
    const onKeep = () => hideConfirmReplace();
    keepBtn.addEventListener('click', onKeep);
    disposers.push(() => keepBtn.removeEventListener('click', onKeep));
    bar.appendChild(replaceBtn);
    bar.appendChild(keepBtn);
    // Safe choice gets initial focus; Escape keeps the current build.
    const onBarKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        hideConfirmReplace();
      }
    };
    bar.addEventListener('keydown', onBarKeyDown);
    disposers.push(() => bar.removeEventListener('keydown', onBarKeyDown));
    confirmBar = bar;
    root.appendChild(bar);
    keepBtn.focus();
  }
  function hideConfirmReplace(): void {
    confirmBar?.remove();
    confirmBar = undefined;
  }
  /** Deep-link example request against the live plate. */
  function requestExampleTrain(fromBoot: boolean): void {
    const nonEmpty = session.instances.length > 0;
    if (nonEmpty && !fromBoot) {
      showConfirmReplace();
      return;
    }
    if (nonEmpty && fromBoot) {
      showConfirmReplace();
      return;
    }
    applySimulatorEdit({ kind: 'loadExample' }, { fromBoot });
  }

  function renderFrame(): void {
    if (suspended) return;
    if (!handle || !renderer || renderer.webglOK === false) return;
    const { w, h } = stageSize();
    const liveAmp = computeLiveAmplitude(session, clock, flickAmpDeg, flickAtSimS);
    // Keep the inspector amplitude readout live: session.amplitudeDeg
    // would otherwise stay frozen at the flick value while it decays.
    if (Math.round(liveAmp) !== Math.round(session.amplitudeDeg)) {
      session = { ...session, amplitudeDeg: liveAmp };
      handle?.update(session, []);
    }
    const dtSimS = Math.max(0, clock.simTimeS - lastMotionSimS);
    lastMotionSimS = clock.simTimeS;
    const angles = computeShaftAngles(session, clock, liveAmp, motion, dtSimS);
    lastAngles = angles;
    const renderInstances = dragGhost ? [...session.instances, dragGhost] : session.instances;
    const chain = chainState(session.instances);
    renderer.render({
      instances: renderInstances,
      shaftAngles: angles,
      activeLayer: session.activeLayer,
      selectedId: session.selectedId,
      conflicts: chain.solve.conflicts,
    });

    const overlayCanvas = handle.stage.querySelector('canvas[data-sim-overlay]') as HTMLCanvasElement | null;
    const ctx = overlayCanvas?.getContext('2d');
    if (overlayCanvas && ctx) {
      overlayCanvas.width = Math.max(1, Math.floor(w));
      overlayCanvas.height = Math.max(1, Math.floor(h));
      drawOverlay(
        ctx,
        {
          instances: renderInstances,
          selectedId: session.selectedId,
          emphasisedIds: new Set(
            [session.selectedId, session.grabbedId, drag?.id, dragGhost?.id].filter(
              (id): id is string => typeof id === 'string',
            ),
          ),
          runningIds: new Set(
            [...chain.solve.shafts.entries()]
              .filter(([, s]) => s.state === 'running')
              .map(([id]) => id),
          ),
          powerFlowing: chain.eligible,
          activeLayer: session.activeLayer,
          conflicts: chain.solve.conflicts,
          width: w,
          height: h,
        },
        { ...camera, width: w, height: h },
      );
      drawDragHighlight(ctx, w, h);
      drawStateCues(ctx, w, h, chain.solve.conflicts);
    }
    updateStageLabel(chain.solve.conflicts);
  }

  /** Text summary of the plate for the focusable stage (C1-17). */
  function updateStageLabel(conflicts: string[][]): void {
    const stageEl = handle?.stage;
    if (!stageEl) return;
    const count = session.instances.length;
    const meshed = overlayMeshPairs(session.instances).length;
    const selected = session.instances.find((i) => i.id === session.selectedId);
    let label = `Movement plate: ${count} ${count === 1 ? 'part' : 'parts'} placed`;
    if (meshed > 0) label += `, ${meshed} ${meshed === 1 ? 'mesh' : 'meshes'}`;
    if (conflicts.length > 0) label += ', conflict loop present';
    if (selected) label += `, selected ${partDisplayName(selected.slug)}`;
    stageEl.setAttribute('aria-label', label);
  }

  /**
   * Redundant non-colour cues over the colour states (C1-19,
   * presentation only): a check tick at each meshed contact and a
   * dashed loop with × marks for conflicts — readable without hue
   * and without relying on the pulse.
   */
  function drawStateCues(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    conflicts: string[][],
  ): void {
    const byId = new Map(session.instances.map((i) => [i.id, i]));
    const midpoint = (a: Instance, b: Instance) =>
      worldToScreen((a.x + b.x) / 2, (a.y + b.y) / 2, camera, w, h);
    ctx.save();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(245, 240, 225, 0.95)';
    for (const [a, b] of overlayMeshPairs(session.instances)) {
      const p = midpoint(a, b);
      ctx.beginPath();
      ctx.moveTo(p.x - 6, p.y);
      ctx.lineTo(p.x - 2, p.y + 4);
      ctx.lineTo(p.x + 7, p.y - 5);
      ctx.stroke();
    }
    if (conflicts.length > 0) {
      ctx.strokeStyle = 'rgba(245, 240, 225, 0.95)';
      if (typeof ctx.setLineDash === 'function') ctx.setLineDash([8, 6]);
      for (const cycle of conflicts) {
        for (let i = 0; i < cycle.length; i++) {
          const a = byId.get(cycle[i]);
          const b = byId.get(cycle[(i + 1) % cycle.length]);
          if (!a || !b) continue;
          const p = worldToScreen(a.x, a.y, camera, w, h);
          const q = worldToScreen(b.x, b.y, camera, w, h);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
          const m = midpoint(a, b);
          ctx.beginPath();
          ctx.moveTo(m.x - 5, m.y - 5);
          ctx.lineTo(m.x + 5, m.y + 5);
          ctx.moveTo(m.x + 5, m.y - 5);
          ctx.lineTo(m.x - 5, m.y + 5);
          ctx.stroke();
        }
      }
      if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawDragHighlight(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const res = dragResolution;
    if (!res || res.kind === 'grid' || res.kind === 'spring-back') {
      return;
    }
    const mate = session.instances.find((i) => i.id === res.mateId);
    const ghostSlug = drag?.slug ?? trayDrag?.slug;
    if (!mate || !ghostSlug || !dragGhost) return;
    const inTolerance = res.kind === 'magnet';
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = inTolerance ? 'rgba(126, 211, 160, 1)' : 'rgba(240, 208, 140, 1)';
    // Dashed while merely near, solid once the release will catch: the
    // window is carried by shape as well as hue (colour-not-alone), and
    // reuses the dashed/× metaphor the conflict cue already establishes.
    if (!inTolerance && typeof ctx.setLineDash === 'function') ctx.setLineDash([7, 5]);
    const ring = (cx: number, cy: number, rMm: number) => {
      const c = worldToScreen(cx, cy, camera, w, h);
      ctx.beginPath();
      ctx.arc(c.x, c.y, rMm * camera.zoom, 0, Math.PI * 2);
      ctx.stroke();
    };
    if (ghostSlug === 'hands') {
      // A hand seats on the arbor; it does not mesh. One small seat ring
      // at the carrier (and under the ghost) replaces pitch circles.
      ring(mate.x, mate.y, HANDS_COAXIAL_SNAP_MM);
      ring(dragGhost.x, dragGhost.y, HANDS_COAXIAL_SNAP_MM);
    } else {
      for (const ref of mateableElements(ghostSlug)) ring(dragGhost.x, dragGhost.y, ref.el.pitchRadiusMm);
      for (const ref of mateableElements(mate.slug)) ring(mate.x, mate.y, ref.el.pitchRadiusMm);
    }
    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);
    ctx.restore();
  }

  function hideLoading(): void {
    document.getElementById('sim-loading')?.remove();
    root.querySelector('[data-sim-loading]')?.remove();
  }

  function showWebglFallback(): void {
    opts.onEvent?.({ type: 'webgl-failed' });
    hideLoading();
    const box = document.createElement('div');
    box.className = 'sim-webgl-fallback';
    const heading = document.createElement('h2');
    heading.textContent = WEBGL_FALLBACK_HEADING;
    const body = document.createElement('p');
    body.textContent = WEBGL_FALLBACK_BODY;
    const link = document.createElement('a');
    link.textContent = WEBGL_FALLBACK_LINK_TEXT;
    link.setAttribute('href', '/learn/');
    box.appendChild(heading);
    box.appendChild(body);
    box.appendChild(link);
    (handle?.stage ?? root).appendChild(box);
  }

  function onPlayPause(next: boolean): void {
    playing = next;
    if (next) {
      opts.onEvent?.({ type: 'playing' });
      clock.resume();
      clock.setSpeed(presetById(preset).multiplier);
      if (session.instances.length > 0) {
        const chain = chainState(session.instances);
        if (!chain.eligible && chain.firstMissingLink) {
          handle?.captionQueue.push({
            priority: 'brokenChain',
            tier: 'state',
            text: poweredUngatedCaption(partDisplayName(chain.firstMissingLink).toLowerCase()),
          });
        }
      }
    } else {
      clock.pause();
      const phase = phaseInfoAt(clock.simTimeS);
      handle?.setStatusText(formatPhaseStatus(false, phase.name));
    }
  }

  function onPresetChange(id: SpeedPresetId): void {
    preset = id;
    clock.setSpeed(presetById(id).multiplier);
  }

  function cancelDrag(): void {
    if (!drag) return;
    if (drag.mode === 'move' && drag.id && session.grabbedId === drag.id) {
      seedGrabbedAngle();
      applySimulatorEdit({ kind: 'drop', id: drag.id, x: drag.original.x, y: drag.original.y });
    }
    drag = undefined;
    dragGhost = undefined;
    dragResolution = undefined;
    hideChip();
    renderFrame();
  }

  function updateDragPointer(event: PointerEvent): void {
    if (!drag || !handle) return;
    const world = pointerWorld(event);
    if (drag.mode === 'pan' && drag.panStartCamera) {
      const dxMm = (event.clientX - drag.startClient.x) / camera.zoom;
      const dyMm = (event.clientY - drag.startClient.y) / camera.zoom;
      setCamera({
        cx: drag.panStartCamera.cx - dxMm,
        cy: drag.panStartCamera.cy + dyMm,
        zoom: camera.zoom,
      });
      return;
    }
    if (drag.mode === 'flick-candidate') {
      const delta = sweptAngleDeg(drag.centre, drag.lastPointerWorld, world);
      drag.sweptDeg += delta;
      drag.lastPointerWorld = world;
      if (Math.abs(drag.sweptDeg) >= FLICK_MIN_TANGENTIAL_DEG) {
        drag.flickConfirmed = true;
        return;
      }
      const displacement = Math.hypot(
        (event.clientX - drag.startClient.x) / camera.zoom,
        (event.clientY - drag.startClient.y) / camera.zoom,
      );
      if (displacement > BALANCE_RIM_RADIUS_MM) {
        // Rim drag that is really translating the part: convert to a move.
        if (drag.id) {
          applySimulatorEdit({ kind: 'grab', id: drag.id });
          drag.mode = 'move';
          drag.convertedToMove = true;
        } else {
          return;
        }
      } else {
        return;
      }
    }
    if (drag.mode === 'move' && drag.id) {
      const res = resolveDragPosition({
        slug: drag.slug,
        pointer: world,
        instances: session.instances,
        excludeId: drag.id,
        original: drag.original,
      });
      dragResolution = res;
      const held = session.grabbedInstance;
      dragGhost = held
        ? { ...held, x: res.position.x, y: res.position.y, shaftAngle: dragGhostAngle ?? held.shaftAngle }
        : { id: drag.id, slug: drag.slug, x: res.position.x, y: res.position.y, shaftAngle: 0 };
      showChip(chipText(drag.slug, dragChipState(dragResolution, drag.slug)), event.clientX, event.clientY);
      renderFrame();
    }
  }

  function finishDrag(event: PointerEvent): void {
    if (!drag) return;
    const finished = drag;
    drag = undefined;
    if (finished.mode === 'pan') {
      hideChip();
      return;
    }
    if (finished.mode === 'flick-candidate' && finished.flickConfirmed) {
      const elapsedS = Math.max(0.001, (performance.now() - finished.startMs) / 1000);
      const verdict = flickVsMove({
        slug: finished.slug,
        grabOffsetMm: finished.grabOffsetMm,
        sweptTangentialDeg: finished.sweptDeg,
      });
      if (verdict === 'flick') {
        const deg = flickAmplitudeDeg(finished.sweptDeg, elapsedS);
        const releaseWorld = pointerWorld(event);
        const releaseAngleRad = Math.atan2(
          releaseWorld.y - finished.centre.y,
          releaseWorld.x - finished.centre.x,
        );
        applySimulatorEdit({
          kind: 'flick',
          deg,
          phaseOffset: flickPhaseOffset(
            releaseAngleRad,
            finished.sweptDeg,
            deg,
            clock.simTimeS,
          ),
        });
      }
      dragGhost = undefined;
      dragResolution = undefined;
      hideChip();
      renderFrame();
      return;
    }
    if (finished.mode === 'move' && finished.id) {
      const world = pointerWorld(event);
      const res = resolveDragPosition({
        slug: finished.slug,
        pointer: world,
        instances: session.instances,
        excludeId: finished.id,
        original: finished.original,
      });
      dragGhost = undefined;
      dragResolution = undefined;
      hideChip();
      seedGrabbedAngle();
      const drop = dropPositionFor(res);
      applySimulatorEdit({ kind: 'drop', id: finished.id, x: drop.x, y: drop.y });
      return;
    }
    dragGhost = undefined;
    dragResolution = undefined;
    hideChip();
    renderFrame();
  }

  function onStagePointerDown(event: PointerEvent): void {
    if (!handle) return;
    // One active drag at a time: a second pointer must not overwrite
    // the drag state (and strand its ghost) mid-gesture.
    if (drag || trayDrag) return;
    const world = pointerWorld(event);
    const hit = pickInstanceAt(world, [...session.instances], session.activeLayer);
    handle.stage.setPointerCapture?.(event.pointerId);
    if (!hit) {
      drag = {
        mode: 'pan',
        slug: '',
        centre: world,
        original: world,
        grabOffsetMm: 0,
        sweptDeg: 0,
        lastPointerWorld: world,
        startMs: performance.now(),
        startClient: { x: event.clientX, y: event.clientY },
        panStartCamera: { ...camera },
        flickConfirmed: false,
        convertedToMove: false,
      };
      return;
    }
    // Capture the accumulated angle before selection/grab renders can
    // overwrite lastAngles once the part leaves the solver graph.
    dragGhostAngle = lastAngles.get(hit.id) ?? hit.shaftAngle;
    selectInstance(hit.id);
    // Isolated embeds are view-only for placed parts: selection and
    // camera (pan/zoom/dblclick) work, dragging/flicking does not.
    if (!cfg.editable) return;
    const grabOffset = Math.hypot(world.x - hit.x, world.y - hit.y);
    const isRimCandidate =
      hit.slug === 'balance-wheel' && grabOffset >= FLICK_RIM_FRACTION * BALANCE_RIM_RADIUS_MM;
    if (isRimCandidate) {
      drag = {
        mode: 'flick-candidate',
        id: hit.id,
        slug: hit.slug,
        centre: { x: hit.x, y: hit.y },
        original: { x: hit.x, y: hit.y },
        grabOffsetMm: grabOffset,
        sweptDeg: 0,
        lastPointerWorld: world,
        startMs: performance.now(),
        startClient: { x: event.clientX, y: event.clientY },
        flickConfirmed: false,
        convertedToMove: false,
      };
      return;
    }
    drag = {
      mode: 'move',
      id: hit.id,
      slug: hit.slug,
      centre: { x: hit.x, y: hit.y },
      original: { x: hit.x, y: hit.y },
      grabOffsetMm: grabOffset,
      sweptDeg: 0,
      lastPointerWorld: world,
      startMs: performance.now(),
      startClient: { x: event.clientX, y: event.clientY },
      flickConfirmed: false,
      convertedToMove: false,
    };
    applySimulatorEdit({ kind: 'grab', id: hit.id });
    // Grab lifts the part out of the graph immediately (G1); show the ghost
    // at its current accumulated angle so a running wheel does not snap
    // back to its stored shaftAngle in the hand.
    const held = session.grabbedInstance;
    dragGhostAngle ??= held?.shaftAngle;
    if (held) dragGhost = { ...held, shaftAngle: dragGhostAngle ?? held.shaftAngle };
    showChip(chipText(hit.slug), event.clientX, event.clientY);
  }

  function onStagePointerMove(event: PointerEvent): void {
    updateDragPointer(event);
  }

  function onStagePointerUp(event: PointerEvent): void {
    finishDrag(event);
  }

  function onStageWheel(event: WheelEvent): void {
    event.preventDefault();
    const { w, h } = stageSize();
    const fitZoom = fitAllCamera(w, h, session.instances).zoom;
    const minZoom = fitZoom * 0.8;
    const maxZoom = Math.max(fitZoom * 40, 400);
    const factor = Math.exp(-event.deltaY * 0.0015);
    const nextZoom = Math.min(maxZoom, Math.max(minZoom, camera.zoom * factor));
    const rect = handle!.stage.getBoundingClientRect();
    const before = screenToWorld(event.clientX - rect.left, event.clientY - rect.top, w, h, camera);
    const nextCamera = { ...camera, zoom: nextZoom };
    const after = screenToWorld(event.clientX - rect.left, event.clientY - rect.top, w, h, nextCamera);
    setCamera({
      cx: camera.cx + (before.x - after.x),
      cy: camera.cy + (before.y - after.y),
      zoom: nextZoom,
    });
  }

  function onStageDoubleClick(event: MouseEvent): void {
    if (!handle) return;
    const rect = handle.stage.getBoundingClientRect();
    const { w, h } = stageSize();
    const world = screenToWorld(event.clientX - rect.left, event.clientY - rect.top, w, h, camera);
    setCamera({ ...camera, cx: world.x, cy: world.y });
  }

  function onVisibilityChange(): void {
    if (document.visibilityState === 'hidden') {
      clock.setHidden(true);
      if (playing) {
        playing = false;
        handle?.setPlaying(false);
        handle?.captionQueue.push({
          priority: 'mesh',
          tier: 'state',
          text: TAB_HIDDEN_CAPTION,
        });
      }
    } else {
      clock.setHidden(false); // never auto-resume
    }
  }

  function onKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
    // Isolated embeds never edit placements from the keyboard.
    if (!cfg.editable) return;
    if (event.key === 'Escape') {
      if (drag) {
        cancelDrag();
        event.preventDefault();
      } else if (confirmBar) {
        hideConfirmReplace();
      } else {
        selectInstance(undefined);
      }
      return;
    }
    if (drag) return;
    const id = session.selectedId;
    if (!id) return;
    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (tag === 'BUTTON') return;
      event.preventDefault();
      applySimulatorEdit({ kind: 'remove', id });
      return;
    }
    const step = event.shiftKey ? PLACEMENT_GRID_STEP_MM / 4 : PLACEMENT_GRID_STEP_MM;
    const deltas: Record<string, { dx: number; dy: number }> = {
      ArrowLeft: { dx: -step, dy: 0 },
      ArrowRight: { dx: step, dy: 0 },
      ArrowUp: { dx: 0, dy: step },
      ArrowDown: { dx: 0, dy: -step },
    };
    const delta = deltas[event.key];
    if (delta && tag !== 'BUTTON') {
      event.preventDefault();
      applySimulatorEdit({ kind: 'nudge', id, ...delta });
    }
  }

  function onTrayPointerDown(event: PointerEvent): void {
    if (trayDrag || drag) return;
    const el = (event.target as HTMLElement).closest?.('[data-slug]') as HTMLElement | null;
    const slug = el?.getAttribute('data-slug');
    if (!slug) return;
    trayDrag = { slug, startClient: { x: event.clientX, y: event.clientY }, active: false };
  }

  function onWindowPointerMove(event: PointerEvent): void {
    if (!trayDrag || !handle) return;
    const moved = Math.hypot(
      event.clientX - trayDrag.startClient.x,
      event.clientY - trayDrag.startClient.y,
    );
    if (moved < 6) return;
    trayDrag.active = true;
    const rect = handle.stage.getBoundingClientRect();
    const overStage =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!overStage) {
      dragGhost = undefined;
      hideChip();
      renderFrame();
      return;
    }
    const world = pointerWorld(event as PointerEvent);
    const res = resolveDragPosition({
      slug: trayDrag.slug,
      pointer: world,
      instances: session.instances,
    });
    dragResolution = res;
    dragGhost = {
      id: `tray-ghost-${trayDrag.slug}`,
      slug: trayDrag.slug,
      x: res.position.x,
      y: res.position.y,
      shaftAngle: 0,
    };
    showChip(chipText(trayDrag.slug, dragChipState(dragResolution, trayDrag.slug)), event.clientX, event.clientY);
    renderFrame();
  }

  function onWindowPointerUp(event: PointerEvent): void {
    // A release outside the stage (capture quirks aside) still finishes
    // an active drag instead of stranding the grabbed part.
    if (drag && !trayDrag) {
      finishDrag(event);
      return;
    }
    if (!trayDrag) return;
    const wasActive = trayDrag.active;
    const slug = trayDrag.slug;
    trayDrag = undefined;
    dragGhost = undefined;
    const res = dragResolution;
    dragResolution = undefined;
    hideChip();
    if (!wasActive || !handle) {
      renderFrame();
      return;
    }
    const rect = handle.stage.getBoundingClientRect();
    const overStage =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;
    if (!overStage) {
      renderFrame();
      return;
    }
    // Suppress the tray item's click-to-place for this drag (C1-14).
    root
      .querySelector(`[data-slug="${slug}"]`)
      ?.setAttribute('data-drag-placed', String(Date.now()));
    if (res) {
      const drop = dropPositionFor(res);
      applySimulatorEdit({ kind: 'place', slug, x: drop.x, y: drop.y });
    } else {
      const world = pointerWorld(event);
      applySimulatorEdit({ kind: 'place', slug, x: world.x, y: world.y });
    }
  }

  function onWindowPointerCancel(): void {
    if (!trayDrag) return;
    trayDrag = undefined;
    dragGhost = undefined;
    dragResolution = undefined;
    hideChip();
    renderFrame();
  }

  // Mount the UI shell (Task 10 composition).
  handle = mountSimulator(root, {
    session,
    initialPreset: preset,
    chrome: cfg.chrome,
    transportVariant: cfg.transport,
    sound: cfg.sound,
    scopeKeysToRoot: cfg.scopeKeys,
    onEdit: (e) => applySimulatorEdit(e),
    onSelect: (id) => selectInstance(id),
    onPlayPause: (next) => onPlayPause(next),
    onPresetChange: (id) => onPresetChange(id),
    onFit: () => fitView(),
    onUndo: () => {
      session = undoSession(session);
      handle?.update(session, []);
      renderFrame();
    },
    onLayerChange: (id) => {
      session = { ...session, activeLayer: id };
      renderFrame();
    },
  });

  // Stage: WebGL canvas + overlay canvas + drag chip.
  const stage = handle.stage;
  stage.style.touchAction = 'none';

  // Dev/preview-only `?debug=1` readout; statically stripped from
  // production builds (see debug-readout.ts).
  if (DEBUG_BUILD_ENABLED && hasDebugFlag(search)) {
    debugEl = document.createElement('div');
    debugEl.className = 'sim-debug-readout';
    debugEl.setAttribute(DEBUG_READOUT_ATTR, '');
    debugEl.style.cssText =
      'position:absolute;top:0.5rem;right:0.5rem;z-index:40;pointer-events:none;background:rgba(23,20,16,0.88);color:#f2ede3;font-size:16px;line-height:1.4;padding:0.35rem 0.6rem;border-radius:0.375rem;border:1px solid #d9b26a;';
    debugEl.textContent = formatDebugReadout({
      frameP95Ms: 0,
      beatCount: clock.beatCount,
      partCount: session.instances.length,
    });
    stage.appendChild(debugEl);
  }
  camera = defaultSimulatorCamera(stage.clientWidth || 1, stage.clientHeight || 1, []);
  if (!camera.zoom || !Number.isFinite(camera.zoom)) camera = { cx: 0, cy: 0, zoom: 20 };

  const webglOK = probeWebGL();
  if (webglOK) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('data-sim-canvas', '');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    stage.appendChild(canvas);
    const overlay = document.createElement('canvas');
    overlay.setAttribute('data-sim-overlay', '');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
    stage.appendChild(overlay);
    ghostChip = document.createElement('div');
    ghostChip.className = 'sim-drag-chip';
    ghostChip.style.cssText =
      'position:absolute;z-index:30;pointer-events:none;background:rgba(23,20,16,0.88);color:#f2ede3;font-size:16px;padding:0.3rem 0.55rem;border-radius:0.375rem;border:1px solid #d9b26a;';
    ghostChip.hidden = true;
    stage.appendChild(ghostChip);

    try {
      renderer = createRenderer(canvas);
    } catch {
      renderer = undefined;
    }
    if (renderer && renderer.webglOK) {
      renderer.setCamera({ cx: camera.cx, cy: camera.cy, zoom: camera.zoom });
    } else {
      renderer = undefined;
      showWebglFallback();
    }

    const onStagePointerCancel = () => cancelDrag();
    stage.addEventListener('pointerdown', onStagePointerDown);
    stage.addEventListener('pointermove', onStagePointerMove);
    stage.addEventListener('pointerup', onStagePointerUp);
    stage.addEventListener('pointercancel', onStagePointerCancel);
    stage.addEventListener('wheel', onStageWheel, { passive: false });
    stage.addEventListener('dblclick', onStageDoubleClick);
    disposers.push(() => {
      stage.removeEventListener('pointerdown', onStagePointerDown);
      stage.removeEventListener('pointermove', onStagePointerMove);
      stage.removeEventListener('pointerup', onStagePointerUp);
      stage.removeEventListener('pointercancel', onStagePointerCancel);
      stage.removeEventListener('wheel', onStageWheel);
      stage.removeEventListener('dblclick', onStageDoubleClick);
    });
  } else {
    showWebglFallback();
  }

  // Same-tab navigation (Back/forward, in-app links): re-evaluate the
  // deep link against the live plate — this is where ?train=example on a
  // non-empty build reaches the confirm-replace bar instead of loading.
  function onPopState(): void {
    const parsed = parseBootParams(typeof location !== 'undefined' ? location.search : '');
    if (parsed.train === 'example') requestExampleTrain(false);
    if (parsed.part) {
      handle?.tray?.highlightSlug(parsed.part);
      const placed = firstInstanceOfSlug(session.instances, parsed.part);
      if (placed) selectInstance(placed.id);
    }
    if (parsed.unknownPart) {
      handle?.captionQueue.push({
        priority: 'mesh',
        tier: 'state',
        text: UNKNOWN_PART_CAPTION,
      });
    }
  }

  root.addEventListener('pointerdown', onTrayPointerDown);
  globalThis.addEventListener('pointermove', onWindowPointerMove as EventListener);
  globalThis.addEventListener('pointerup', onWindowPointerUp as EventListener);
  globalThis.addEventListener('pointercancel', onWindowPointerCancel as EventListener);
  document.addEventListener('visibilitychange', onVisibilityChange);
  // Deep-link popstate re-evaluation is a sandbox-page behaviour;
  // isolated embeds ignore the host page URL entirely.
  if (cfg.mode === 'sandbox') globalThis.addEventListener('popstate', onPopState);
  globalThis.addEventListener('keydown', onKeyDown as EventListener);
  disposers.push(() => {
    root.removeEventListener('pointerdown', onTrayPointerDown);
    globalThis.removeEventListener('pointermove', onWindowPointerMove as EventListener);
    globalThis.removeEventListener('pointerup', onWindowPointerUp as EventListener);
    globalThis.removeEventListener('pointercancel', onWindowPointerCancel as EventListener);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    globalThis.removeEventListener('popstate', onPopState);
    globalThis.removeEventListener('keydown', onKeyDown as EventListener);
  });

  let rafId = 0;
  let lastTs: number | undefined;
  let firstRenderDone = false;
  const frame = (ts: number) => {
    if (disposed) return;
    rafId = requestAnimationFrame(frame);
    const dt = lastTs === undefined ? 0 : Math.min(0.1, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    // Suspended (offscreen embed): keep the rAF scheduled but do no
    // clock, render, or debug work; lastTs resets above so resuming
    // never produces a catch-up jump.
    if (suspended) return;
    if (debugEl) {
      if (dt > 0) {
        debugFrameSamplesMs.push(dt * 1000);
        if (debugFrameSamplesMs.length > 300) debugFrameSamplesMs.shift();
      }
      if (ts - lastDebugUpdateTs >= 250) {
        lastDebugUpdateTs = ts;
        debugEl.textContent = formatDebugReadout({
          frameP95Ms: frameTimeP95Ms(debugFrameSamplesMs),
          beatCount: clock.beatCount,
          partCount: session.instances.length,
        });
      }
    }
    if (playing && dt > 0) {
      clock.advance(dt, presetById(preset).multiplier);
      const beats = clock.drainTicks();
      if (beats.length > 0) {
        const chain = chainState(session.instances);
        if (chain.eligible) {
          const phase = phaseInfoAt(clock.simTimeS);
          for (const beat of beats) {
            handle?.notifyBeat(beat, phase.name, beat % 2 === 1);
          }
          if (!firstBeatNotified) {
            firstBeatNotified = true;
            handle?.notifyFirstBeat();
            opts.onEvent?.({ type: 'first-beat' });
          }
        }
      }
      renderFrame();
    } else if (!firstRenderDone) {
      renderFrame();
    }
    if (!firstRenderDone) {
      firstRenderDone = true;
      hideLoading();
    }
  };
  // On WebGL probe failure the fallback box replaces the stage; the
  // loop and resize observer would only early-return forever.
  if (webglOK) rafId = requestAnimationFrame(frame);

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          const { w, h } = stageSize();
          // Until the user moves the camera, keep the default framing
          // matched to the stage's current size (it can grow after mount
          // when the inspector gains the placed-parts list).
          if (!cameraTouched && w > 1 && h > 1) {
            setCamera(defaultSimulatorCamera(w, h, session.instances), false);
            return;
          }
          renderFrame();
        })
      : undefined;
  if (webglOK) resizeObserver?.observe(stage);

  // Deep-link application against the (initially empty) plate.
  if (boot.unknownPart) {
    handle.captionQueue.push({
      priority: 'mesh',
      tier: 'state',
      text: UNKNOWN_PART_CAPTION,
    });
  }
  if (boot.partSlug) {
    handle.tray?.highlightSlug(boot.partSlug);
  }
  if (cfg.mode === 'isolated' && cfg.placements) {
    // Embedded demo: place the host-supplied placements directly (no
    // example-load transaction, no confirm-replace — fresh plate).
    for (const p of cfg.placements) {
      applySimulatorEdit({ kind: 'place', slug: p.slug, x: p.x, y: p.y });
    }
  } else if (boot.train === 'example') {
    // Fresh page loads are empty and load directly; the confirm-replace
    // start from bootSimulator covers evaluation against a live plate.
    requestExampleTrain(true);
    bootExampleApplied = boot.start === 'example';
  }
  if (boot.partSlug) {
    const placed = firstInstanceOfSlug(session.instances, boot.partSlug);
    if (placed) selectInstance(placed.id);
    const focusTarget = firstInstanceOfSlug(session.instances, boot.focusSlug);
    if (focusTarget) {
      setCamera({ ...camera, cx: focusTarget.x, cy: focusTarget.y });
    } else if (placed && boot.focusSlug) {
      setCamera({ ...camera, cx: placed.x, cy: placed.y });
    }
  }
  // Isolated embeds may start playing on mount (host pages are
  // reading contexts: never under reduced-motion, never in sandbox).
  if (cfg.mode === 'isolated' && cfg.autoplay && session.instances.length > 0) {
    const reduced =
      typeof globalThis.matchMedia === 'function' &&
      globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      onPlayPause(true);
      handle.setPlaying(true);
    }
  }
  renderFrame();
  hideLoading();

  return {
    destroy() {
      if (disposed) return;
      disposed = true;
      debugEl?.remove();
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      for (const dispose of disposers) dispose();
      disposers.length = 0;
      hideConfirmReplace();
      renderer?.dispose();
      handle?.destroy();
      if (cfg.sound) disposeAudio();
    },
    setPlaying(next: boolean) {
      if (disposed) return;
      onPlayPause(next);
      handle?.setPlaying(next);
    },
    setSuspended(next: boolean) {
      if (disposed || suspended === next) return;
      suspended = next;
      renderer?.setSuspended(next);
      if (!next) {
        lastTs = undefined;
        renderFrame();
      }
    },
    focusPart(slug: string) {
      if (disposed) return;
      const target = firstInstanceOfSlug(session.instances, slug);
      if (!target) return;
      selectInstance(target.id);
      setCamera({ ...camera, cx: target.x, cy: target.y });
    },
  };
}
