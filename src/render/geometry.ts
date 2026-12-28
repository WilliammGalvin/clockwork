/**
 * Procedural part geometry (Three.js): parametric gear/fork/balance shapes
 * built from `PartDef` numbers, cached per variant key.
 *
 * Local spaces:
 * - Gears: centred on the arbor, tooth gap straddling angle 0 (+x), tooth
 *   centres at (i + 1/2) * pitch; extruded along +z from 0.
 * - Fork: origin at the pallet arbor, +x toward the balance staff (horns and
 *   guard pin at the +x end), -x toward the escape centre, which sits at
 *   (-1.155R, 0). Pallet stones are the escape-wheel locking points at ±30°
 *   around the escape→pallet line of centres.
 * - Balance: centred on the staff, impulse jewel on +x at rest.
 *
 * Addendum is slightly undersized (0.85 * module, spec C5 profile clearance)
 * so mating teeth interleave without overlap; dedendum is 1.15 * module.
 */
import * as THREE from 'three';
import type { ElementDef, PartDef } from '../data/types';
import { ESCAPEMENT } from '../sim/escapement';
import { ESCAPE_PITCH_RADIUS_MM, FORK_LENGTH_MM } from '../sim/session';

export const ADDENDUM_FACTOR = 0.85;
export const DEDENDUM_FACTOR = 1.15;
/** Club-tooth lean: tip centre offset ahead of tooth centre, as a fraction of angular pitch. */
export const CLUB_LEAN_FRACTION = 0.18;
/** Pallet stones span 60° of the escape wheel: ±30° from the line of centres. */
export const PALLET_STONE_ANGLE_DEG = 30;
/** Escape-centre → pallet-arbor distance ratio (design B3: 1.155R). */
export const PALLET_ARBOR_RATIO = ESCAPEMENT.palletArborRatio;

export const BALANCE_RIM_RADIUS_MM = 4.5;
export const BALANCE_RIM_WIDTH_MM = 0.55;
export const BALANCE_ROLLER_RADIUS_MM = 0.95;
export const BALANCE_SAFETY_ROLLER_RADIUS_MM = 0.55;
/** Impulse-jewel centre distance from the balance staff. */
export const BALANCE_JEWEL_OFFSET_MM = 0.85;
export const BALANCE_JEWEL_RADIUS_MM = 0.16;

export interface GearRadii {
  pitchRadiusMm: number;
  tipRadiusMm: number;
  rootRadiusMm: number;
  addendumMm: number;
  dedendumMm: number;
}

export interface GearOptions {
  club?: boolean;
  spokes?: number;
  thicknessMm?: number;
}

export interface GearProfilePoint {
  angleRad: number;
  radiusMm: number;
}

export function gearRadii(el: ElementDef): GearRadii {
  const addendumMm = ADDENDUM_FACTOR * el.moduleMm;
  const dedendumMm = DEDENDUM_FACTOR * el.moduleMm;
  return {
    pitchRadiusMm: el.pitchRadiusMm,
    tipRadiusMm: el.pitchRadiusMm + addendumMm,
    rootRadiusMm: Math.max(0.05, el.pitchRadiusMm - dedendumMm),
    addendumMm,
    dedendumMm,
  };
}

/** Angular lean of a club-tooth tip ahead of its tooth centre (0 for plain teeth). */
export function clubLeanRad(el: ElementDef, club = true): number {
  if (!club) return 0;
  return (CLUB_LEAN_FRACTION * 2 * Math.PI) / el.teeth;
}

function primaryElement(def: PartDef): ElementDef | undefined {
  return def.greatWheel ?? def.wheel ?? def.pinion;
}

/**
 * Cache/variant key for a part definition: `${slug}:${teeth}:${moduleMm}`
 * of its primary element (great wheel, else wheel, else pinion). Ungeared
 * parts (fork, balance, furniture) have no element and key as `slug:0:0`.
 */
export function geometryKey(def: PartDef): string {
  const el = primaryElement(def);
  if (!el) return `${def.slug}:0:0`;
  return `${def.slug}:${el.teeth}:${el.moduleMm}`;
}

/** Variant key for one gear element profile. */
export function gearGeometryKey(el: ElementDef, opts: GearOptions = {}): string {
  return [
    el.teeth,
    el.moduleMm,
    el.pitchRadiusMm,
    opts.club ? 'club' : 'plain',
    opts.spokes ?? 0,
    opts.thicknessMm ?? gearThicknessMm(el, opts),
  ].join(':');
}

function gearThicknessMm(el: ElementDef, opts: GearOptions): number {
  if (opts.thicknessMm !== undefined) return opts.thicknessMm;
  // Club escape wheels are thin; small pinions are chunkier than wheels.
  if (opts.club) return 0.25;
  return el.teeth <= 12 ? 0.55 : 0.38;
}

/**
 * Outer gear profile in polar form, counter-clockwise from angle 0.
 * A root gap is centred on 0 rad, so a mating tooth (centred on the line
 * of centres) seats in the gap. >= 5 points per tooth.
 */
export function gearProfilePoints(el: ElementDef, opts: GearOptions = {}): GearProfilePoint[] {
  const { tipRadiusMm, rootRadiusMm } = gearRadii(el);
  const pitch = (2 * Math.PI) / el.teeth;
  const lean = clubLeanRad(el, opts.club ?? false);
  const rootHalf = pitch * 0.28;
  const tipHalf = pitch * (opts.club ? 0.015 : 0.1);
  const points: GearProfilePoint[] = [];
  for (let i = 0; i < el.teeth; i++) {
    const centre = (i + 0.5) * pitch;
    points.push({ angleRad: centre - rootHalf, radiusMm: rootRadiusMm });
    if (opts.club) {
      points.push({ angleRad: centre + lean, radiusMm: tipRadiusMm });
    } else {
      points.push({ angleRad: centre - tipHalf, radiusMm: tipRadiusMm });
      points.push({ angleRad: centre + tipHalf, radiusMm: tipRadiusMm });
    }
    points.push({ angleRad: centre + rootHalf, radiusMm: rootRadiusMm });
    // Root midpoint in the gap between this tooth and the next.
    points.push({ angleRad: centre + pitch / 2, radiusMm: rootRadiusMm });
  }
  return points;
}

function polar(angleRad: number, radiusMm: number): THREE.Vector2 {
  return new THREE.Vector2(radiusMm * Math.cos(angleRad), radiusMm * Math.sin(angleRad));
}

/** Extruded gear outline (THREE.Shape) with centre bore and optional spoke openings. */
export function buildGearShape(el: ElementDef, opts: GearOptions = {}): THREE.Shape {
  const points = gearProfilePoints(el, opts);
  const shape = new THREE.Shape();
  points.forEach((p, i) => {
    const v = polar(p.angleRad, p.radiusMm);
    if (i === 0) shape.moveTo(v.x, v.y);
    else shape.lineTo(v.x, v.y);
  });
  shape.closePath();

  const { rootRadiusMm } = gearRadii(el);
  const boreRadius = Math.min(0.32, rootRadiusMm * 0.35);
  const bore = new THREE.Path();
  bore.absarc(0, 0, boreRadius, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const spokes = Math.max(0, Math.floor(opts.spokes ?? 0));
  if (spokes > 0) {
    const rIn = Math.max(boreRadius + 0.28, rootRadiusMm * 0.22);
    const rOut = rootRadiusMm - Math.max(0.3, el.moduleMm * 1.2);
    if (rOut > rIn + 0.3) {
      // Tapered crossings with arc-sampled inner/outer edges, as on real
      // going-train wheels (demo footage): narrow at the hub, widening
      // toward the rim, with curved fillet-like ends instead of the
      // previous straight rectangular cut-outs.
      const sector = (2 * Math.PI) / spokes;
      const steps = 6;
      for (let s = 0; s < spokes; s++) {
        const centre = (s + 0.5) * sector;
        const hole = new THREE.Path();
        const arcPts: THREE.Vector2[] = [];
        const halfIn = sector * 0.29;
        const halfOut = sector * 0.34;
        for (let i = 0; i <= steps; i++) {
          arcPts.push(polar(centre - halfIn + (2 * halfIn * i) / steps, rIn));
        }
        for (let i = steps; i >= 0; i--) {
          arcPts.push(polar(centre - halfOut + (2 * halfOut * i) / steps, rOut));
        }
        arcPts.forEach((v, i) => (i === 0 ? hole.moveTo(v.x, v.y) : hole.lineTo(v.x, v.y)));
        hole.closePath();
        shape.holes.push(hole);
      }
    }
  }
  return shape;
}

/** Merge non-indexed BufferGeometries that share position/normal/uv attributes. */
export function mergeBufferGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const parts = geometries.map((g) => (g.index ? g.toNonIndexed() : g));
  let vertexCount = 0;
  for (const part of parts) {
    vertexCount += part.attributes.position.count;
  }
  const position = new Float32Array(vertexCount * 3);
  const normal = new Float32Array(vertexCount * 3);
  const uv = new Float32Array(vertexCount * 2);
  let offset = 0;
  for (const part of parts) {
    position.set(part.attributes.position.array as Float32Array, offset * 3);
    normal.set(part.attributes.normal.array as Float32Array, offset * 3);
    if (part.attributes.uv) {
      uv.set(part.attributes.uv.array as Float32Array, offset * 2);
    }
    offset += part.attributes.position.count;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(position, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return merged;
}

function extrude(shape: THREE.Shape, thicknessMm: number): THREE.ExtrudeGeometry {
  return new THREE.ExtrudeGeometry(shape, {
    depth: thicknessMm,
    bevelEnabled: thicknessMm > 0.2,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 24,
  });
}

function discGeometry(radiusMm: number, thicknessMm: number, zMm = 0): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radiusMm, 0, Math.PI * 2, false);
  const geometry = extrude(shape, thicknessMm);
  geometry.translate(0, 0, zMm);
  return geometry;
}

/** Rectangular bar from `from` to `to` (rounded look via bevel), extruded in thickness. */
function barGeometry(
  from: { x: number; y: number },
  to: { x: number; y: number },
  widthMm: number,
  thicknessMm: number,
  zMm = 0,
): THREE.BufferGeometry {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const shape = new THREE.Shape();
  const hw = widthMm / 2;
  shape.moveTo(-hw, 0);
  shape.lineTo(length + hw, 0);
  shape.lineTo(length + hw, widthMm);
  shape.lineTo(-hw, widthMm);
  shape.closePath();
  const geometry = extrude(shape, thicknessMm);
  geometry.translate(0, -hw, 0);
  geometry.rotateZ(angle);
  geometry.translate(from.x, from.y, zMm);
  return geometry;
}

const geometryCache = new Map<string, THREE.BufferGeometry>();

/** Ring band geometry (raised rim detail merged into gear geometry). */
function ringGeometry(outerMm: number, innerMm: number, thicknessMm: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerMm, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerMm, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return extrude(shape, thicknessMm);
}

/**
 * Cached gear geometry per variant key (teeth/module/club/spokes/thickness).
 * The toothed extrusion is merged with a raised arbor hub and a rim ring
 * band (same draw call): the hub stands proud of the face and the rim
 * catches light as a machined groove line, giving the flat top-down
 * wheels visible depth inside the pixelation pass. Both details stay
 * inside the root radius, so tips and meshing are untouched.
 */
export function buildGearGeometry(el: ElementDef, opts: GearOptions = {}): THREE.BufferGeometry {
  const key = gearGeometryKey(el, opts);
  const cached = geometryCache.get(key);
  if (cached) return cached;
  const thicknessMm = gearThicknessMm(el, opts);
  const gear = extrude(buildGearShape(el, opts), thicknessMm);
  const { rootRadiusMm } = gearRadii(el);
  const hubRadiusMm = Math.min(0.85, Math.max(0.3, rootRadiusMm * 0.16));
  const rimOuterMm = rootRadiusMm * 0.82;
  const rimInnerMm = rimOuterMm - Math.min(0.35, rootRadiusMm * 0.08);
  const geometry =
    rimInnerMm > hubRadiusMm
      ? mergeBufferGeometries([
          gear,
          discGeometry(hubRadiusMm, thicknessMm + 0.12),
          ringGeometry(rimOuterMm, rimInnerMm, thicknessMm + 0.04),
        ])
      : gear;
  geometryCache.set(key, geometry);
  return geometry;
}

export interface GeometryCacheStats {
  /** Number of distinct cached gear geometries. */
  distinct: number;
  /** Cache keys currently held, in insertion order. */
  keys: string[];
}

/** Test-only snapshot of the gear geometry cache (perf smoke budgets). */
export function geometryCacheStats(): GeometryCacheStats {
  return { distinct: geometryCache.size, keys: [...geometryCache.keys()] };
}

/** Drop every cached geometry (renderer dispose calls this). */
export function disposeGeometryCache(): void {
  for (const geometry of geometryCache.values()) {
    geometry.dispose();
  }
  geometryCache.clear();
}

let geometryCacheHolders = 0;

/**
 * Hold the shared geometry cache for one renderer's lifetime. The
 * cache is disposed only when the last holder releases, so destroying
 * one of two coexisting simulator mounts cannot pull geometry out
 * from under the other (Phase 1 multi-mount lifecycle fix; previously
 * any renderer's dispose() disposed the module-global cache).
 * The returned release function is idempotent.
 */
export function acquireGeometryCache(): () => void {
  geometryCacheHolders += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    geometryCacheHolders = Math.max(0, geometryCacheHolders - 1);
    if (geometryCacheHolders === 0) disposeGeometryCache();
  };
}

export interface ForkStoneLayout {
  escapePitchRadiusMm: number;
  palletArborRatio: number;
  /** Escape centre in fork-local coordinates (pallet arbor at origin). */
  escapeCentreMm: { x: number; y: number };
  /** Stone centres in fork-local coordinates. */
  stonePositionsMm: { x: number; y: number }[];
  /** Stone angles around the escape centre, from the line of centres (deg). */
  stonesDegFromEscapeCentre: number[];
}

export function forkStoneLayout(
  escapePitchRadiusMm: number = ESCAPE_PITCH_RADIUS_MM,
): ForkStoneLayout {
  const angleRad = (PALLET_STONE_ANGLE_DEG * Math.PI) / 180;
  const escapeCentreMm = { x: -PALLET_ARBOR_RATIO * escapePitchRadiusMm, y: 0 };
  const stonePositionsMm = [-1, 1].map((sign) => ({
    x: escapeCentreMm.x + escapePitchRadiusMm * Math.cos(angleRad),
    y: sign * escapePitchRadiusMm * Math.sin(angleRad),
  }));
  return {
    escapePitchRadiusMm,
    palletArborRatio: PALLET_ARBOR_RATIO,
    escapeCentreMm,
    stonePositionsMm,
    stonesDegFromEscapeCentre: [-PALLET_STONE_ANGLE_DEG, PALLET_STONE_ANGLE_DEG],
  };
}

/** Guard-pin (dart) centre in fork-local coordinates: at the slot end, fork height. */
export const FORK_GUARD_PIN_POSITION_MM = { x: FORK_LENGTH_MM - 0.35, y: 0 };
/** Banking-pin centres in fork-local coordinates (travel with the fork assembly). */
export const FORK_BANKING_PIN_POSITIONS_MM: { x: number; y: number }[] = [
  { x: 1.35, y: 0.62 },
  { x: 1.35, y: -0.62 },
];

export interface ForkOptions {
  escapePitchRadiusMm?: number;
  forkLengthMm?: number;
}

/**
 * Pallet fork: arbor boss at the origin, two pallet arms reaching around the
 * escape wheel to the ±30° stone locking points, tail lever toward the
 * balance ending in fork horns (slot), guard pin under the slot, ruby stone
 * blocks seated at both locking points, and banking pins flanking the tail.
 * Local +x points from the pallet arbor toward the balance staff.
 */
export function buildForkGeometry(opts: ForkOptions = {}): THREE.BufferGeometry {
  const layout = forkStoneLayout(opts.escapePitchRadiusMm);
  const forkLengthMm = opts.forkLengthMm ?? FORK_LENGTH_MM;
  const thicknessMm = 0.32;
  const parts: THREE.BufferGeometry[] = [];

  const origin = { x: 0, y: 0 };
  for (const stone of layout.stonePositionsMm) {
    const mid = {
      x: stone.x * 0.45,
      y: stone.y * 1.25,
    };
    parts.push(barGeometry(origin, mid, 0.42, thicknessMm));
    parts.push(barGeometry(mid, stone, 0.34, thicknessMm));
    // Pallet stone block, seated at the locking point and angled to the wheel.
    const stoneAngle = Math.atan2(stone.y - layout.escapeCentreMm.y, stone.x - layout.escapeCentreMm.x);
    const block = barGeometry(
      { x: stone.x - 0.16 * Math.cos(stoneAngle), y: stone.y - 0.16 * Math.sin(stoneAngle) },
      { x: stone.x + 0.16 * Math.cos(stoneAngle), y: stone.y + 0.16 * Math.sin(stoneAngle) },
      0.22,
      thicknessMm + 0.1,
    );
    parts.push(block);
  }

  // Tail lever toward the balance, then the two horns flanking the jewel slot.
  parts.push(barGeometry(origin, { x: forkLengthMm - 0.7, y: 0 }, 0.5, thicknessMm));
  for (const sign of [-1, 1]) {
    parts.push(
      barGeometry(
        { x: forkLengthMm - 0.9, y: sign * 0.27 },
        { x: forkLengthMm + 0.35, y: sign * 0.27 },
        0.2,
        thicknessMm,
      ),
    );
  }
  // Guard pin (dart): narrow tongue under the slot mouth, thinner than the fork.
  parts.push(
    barGeometry(
      { x: forkLengthMm - 1.1, y: 0 },
      { x: FORK_GUARD_PIN_POSITION_MM.x + 0.18, y: 0 },
      0.13,
      thicknessMm * 0.6,
      -0.08,
    ),
  );
  // Arbor boss and banking pins.
  parts.push(discGeometry(0.42, thicknessMm + 0.12));
  for (const pin of FORK_BANKING_PIN_POSITIONS_MM) {
    const pinGeometry = discGeometry(0.14, thicknessMm + 0.3);
    pinGeometry.translate(pin.x, pin.y, 0);
    parts.push(pinGeometry);
  }
  return mergeBufferGeometries(parts);
}

/**
 * Balance: rim ring, three crossings (spokes), hub, large impulse roller with
 * the ruby impulse jewel on +x, and the smaller safety roller below it.
 * Local origin is the staff centre.
 */
export function buildBalanceGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const rimShape = new THREE.Shape();
  rimShape.absarc(0, 0, BALANCE_RIM_RADIUS_MM, 0, Math.PI * 2, false);
  const rimHole = new THREE.Path();
  rimHole.absarc(
    0,
    0,
    BALANCE_RIM_RADIUS_MM - BALANCE_RIM_WIDTH_MM,
    0,
    Math.PI * 2,
    true,
  );
  rimShape.holes.push(rimHole);
  parts.push(extrude(rimShape, 0.4));

  for (let i = 0; i < 3; i++) {
    const angle = (i * 2 * Math.PI) / 3;
    parts.push(
      barGeometry(
        { x: 0, y: 0 },
        {
          x: (BALANCE_RIM_RADIUS_MM - 0.2) * Math.cos(angle),
          y: (BALANCE_RIM_RADIUS_MM - 0.2) * Math.sin(angle),
        },
        0.34,
        0.34,
      ),
    );
  }
  parts.push(discGeometry(0.5, 0.5));

  // Four rim timing screws seated on the rim face (inside the rim radius,
  // so the overall max radial extent stays the rim). Visible in both demos
  // as the small heads around the gold balance rim.
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const screw = discGeometry(0.24, 0.52, 0);
    screw.translate(
      (BALANCE_RIM_RADIUS_MM - 0.28) * Math.cos(a),
      (BALANCE_RIM_RADIUS_MM - 0.28) * Math.sin(a),
      0,
    );
    parts.push(screw);
  }

  // Impulse roller (large) at fork height, safety roller (small) below it.
  const roller = discGeometry(BALANCE_ROLLER_RADIUS_MM, 0.28, -0.15);
  parts.push(roller);
  const safetyRoller = discGeometry(BALANCE_SAFETY_ROLLER_RADIUS_MM, 0.24, -0.55);
  parts.push(safetyRoller);

  // Impulse jewel: small cylinder standing on the roller at +x offset.
  const jewel = discGeometry(BALANCE_JEWEL_RADIUS_MM, 0.5, -0.05);
  jewel.translate(BALANCE_JEWEL_OFFSET_MM, 0, 0);
  parts.push(jewel);
  return mergeBufferGeometries(parts);
}

/** Flat spiral hairspring outline points (inner coil rotates with the balance). */
export function hairspringPoints(
  turns = 5.5,
  innerRadiusMm = 0.55,
  outerRadiusMm = 3.1,
  pointsPerTurn = 36,
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  const total = Math.floor(turns * pointsPerTurn);
  for (let i = 0; i <= total; i++) {
    const t = i / total;
    const angle = t * turns * Math.PI * 2;
    const radius = innerRadiusMm + (outerRadiusMm - innerRadiusMm) * t;
    points.push({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
  }
  return points;
}

/**
 * Sculpted finger bridge/cock: wide screw foot tapering to a rounded jewel
 * end, with a gentle waist — the silhouette of the train bridges and the
 * balance cock in both demos (previously a plain rounded rectangle).
 */
export function buildBridgeGeometry(lengthMm = 9, widthMm = 2.2): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hl = lengthMm / 2;
  const hw = widthMm / 2;
  const waist = hw * 0.68;
  shape.moveTo(-hl + hw, -hw);
  shape.lineTo(hl - hw * 0.4, -waist);
  shape.quadraticCurveTo(hl + hw * 0.15, -waist * 0.95, hl + hw * 0.35, 0);
  shape.quadraticCurveTo(hl + hw * 0.15, waist * 0.95, hl - hw * 0.4, waist);
  shape.lineTo(-hl + hw, hw);
  shape.absarc(-hl + hw, 0, hw, Math.PI / 2, Math.PI * 1.5, false);
  shape.closePath();
  return extrude(shape, 0.4);
}

/**
 * Hairspring as a real tube along the flat spiral centreline, with a raised
 * Breguet-style overcoil terminal turn. Same spiral law as hairspringPoints
 * (so placement/simulator phase are unchanged), but renderable as a mesh
 * with a proper ribbon-like section instead of a 1px line.
 */
export function buildHairspringGeometry(
  turns = 5.5,
  innerRadiusMm = 0.55,
  outerRadiusMm = 3.1,
  tubeRadiusMm = 0.045,
): THREE.BufferGeometry {
  const pts = hairspringPoints(turns, innerRadiusMm, outerRadiusMm, 48).map(
    (p) => new THREE.Vector3(p.x, p.y, 0),
  );
  const startAngle = turns * Math.PI * 2;
  const overSteps = 36;
  for (let i = 1; i <= overSteps; i++) {
    const t = i / overSteps;
    const a = startAngle + t * Math.PI * 1.5;
    const r = outerRadiusMm - t * 0.85;
    pts.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), t * 0.5));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 340, tubeRadiusMm, 6, false);
}

/** Simple tapered hand pointing +x from the arbor. */
export function buildHandGeometry(lengthMm = 5.5): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.7, -0.09);
  shape.lineTo(lengthMm - 0.5, -0.045);
  shape.lineTo(lengthMm, 0);
  shape.lineTo(lengthMm - 0.5, 0.045);
  shape.lineTo(-0.7, 0.09);
  shape.closePath();
  const counter = discGeometry(0.32, 0.18);
  return mergeBufferGeometries([extrude(shape, 0.14), counter]);
}
