/**
 * Reusable high-quality part assets modelled from the two demo videos
 * (`demos/ap_demo.mp4` — Audemars Piguet Royal Oak, cal. 2125;
 *  `demos/demo_omega.mp4` — Omega Speedmaster, cal. 3861) and from the
 *  external references recorded in `docs/qa/demo-audit/part-design-plan.md`.
 *
 * Each asset is a list of material-family components (merged geometries),
 * so callers can render it with one mesh per component and reuse it in the
 * simulator, hero imagery and the audit gallery. Canonical simulator parts
 * keep the exact radii/teeth of `src/data/parts.ts`; demo-only parts
 * (rotor, cases, bezels, chronograph train, co-axial escapement) use the
 * real calibre proportions noted in the plan.
 *
 * Local space is millimetres, centred on the part's arbor, extruded +z.
 * Component `zMm` is applied by the caller as the mesh z offset.
 */
import * as THREE from 'three';
import { EXAMPLE_TRAIN, PART_BY_SLUG } from '../data/parts';
import type { ElementDef } from '../data/types';
import {
  buildBalanceGeometry,
  buildBridgeGeometry,
  buildForkGeometry,
  buildGearGeometry,
  buildGearShape,
  forkStoneLayout,
  mergeBufferGeometries,
} from './geometry';

export type AssetFamily =
  | 'brass'
  | 'gold'
  | 'steel'
  | 'bluedSteel'
  | 'pinionSteel'
  | 'ruby'
  | 'plate'
  | 'bridge'
  | 'dialBlue'
  | 'dialBlack'
  | 'black';

export interface AssetComponent {
  family: AssetFamily;
  geometry: THREE.BufferGeometry;
  zMm: number;
}

export interface PartAssetDef {
  id: string;
  title: string;
  /** Demo + timestamp the design was audited from. */
  source: string;
  description: string;
  build: () => AssetComponent[];
}

const comp = (family: AssetFamily, geometry: THREE.BufferGeometry, zMm = 0): AssetComponent => ({
  family,
  geometry,
  zMm,
});

function extrude(shape: THREE.Shape, depth: number, zMm = 0): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: depth > 0.15,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
    curveSegments: 36,
  });
  g.translate(0, 0, zMm);
  return g;
}

function disc(radiusMm: number, thicknessMm: number, zMm = 0, segments = 48): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.absarc(0, 0, radiusMm, 0, Math.PI * 2, false);
  const g = extrude(s, thicknessMm, zMm);
  void segments;
  return g;
}

function ring(innerMm: number, outerMm: number, thicknessMm: number, zMm = 0): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.absarc(0, 0, outerMm, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerMm, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return extrude(s, thicknessMm, zMm);
}

/** Annulus sector (e.g. rotor plate / gold weight), angles in radians CCW from +x. */
function sectorRing(
  innerMm: number,
  outerMm: number,
  a0: number,
  a1: number,
  thicknessMm: number,
  zMm = 0,
): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    const x = outerMm * Math.cos(a);
    const y = outerMm * Math.sin(a);
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / steps;
    s.lineTo(innerMm * Math.cos(a), innerMm * Math.sin(a));
  }
  s.closePath();
  return extrude(s, thicknessMm, zMm);
}

/** Tapered bar from `from` to `to`, widening/narrowing linearly. */
function taperedBar(
  from: { x: number; y: number },
  to: { x: number; y: number },
  w0Mm: number,
  w1Mm: number,
  thicknessMm: number,
  zMm = 0,
): THREE.BufferGeometry {
  const len = Math.hypot(to.x - from.x, to.y - from.y);
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  const s = new THREE.Shape();
  s.moveTo(0, -w0Mm / 2);
  s.lineTo(len, -w1Mm / 2);
  s.lineTo(len, w1Mm / 2);
  s.lineTo(0, w0Mm / 2);
  s.closePath();
  const g = extrude(s, thicknessMm);
  g.rotateZ(ang);
  g.translate(from.x, from.y, zMm);
  return g;
}

function box(w: number, h: number, d: number, x: number, y: number, rotZ = 0, zMm = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rotZ) g.rotateZ(rotZ);
  g.translate(x, y, zMm);
  return g;
}

const polarPt = (a: number, r: number) => ({ x: r * Math.cos(a), y: r * Math.sin(a) });

function element(slug: string, kind: 'wheel' | 'pinion' | 'greatWheel'): ElementDef {
  const def = PART_BY_SLUG.get(slug)!;
  return def[kind]!;
}

/** Slotted pan-head screw (head steel + dark slot), axis +z, head top at z. */
export function screwComponents(
  radiusMm = 0.45,
  slotAngleRad = 0.4,
): AssetComponent[] {
  const head = disc(radiusMm, 0.16);
  const dome = disc(radiusMm * 0.82, 0.06, 0.16);
  const steel = mergeBufferGeometries([head, dome]);
  const slot = box(radiusMm * 1.5, radiusMm * 0.32, 0.05, 0, 0, slotAngleRad, 0.2);
  return [comp('steel', steel), comp('black', slot)];
}

/** Ruby jewel in a gold chaton, axis +z. */
export function jewelComponents(rubyRadiusMm = 0.5): AssetComponent[] {
  const chaton = ring(rubyRadiusMm * 0.78, rubyRadiusMm * 1.35, 0.14);
  const ruby = disc(rubyRadiusMm * 0.92, 0.18, 0.02);
  return [comp('gold', chaton), comp('ruby', ruby)];
}

function wheelAssembly(slug: string): AssetComponent[] {
  const def = PART_BY_SLUG.get(slug)!;
  const out: AssetComponent[] = [];
  const isEscape = slug === 'escape-wheel';
  if (def.wheel) {
    const el = def.wheel;
    // Going-train wheels: brass, five crossings (mirrors renderer gearRenderOptions).
    // Escape wheel only: steel club teeth, four crossings, thin.
    out.push(
      comp(
        isEscape ? 'steel' : 'brass',
        buildGearGeometry(el, {
          club: isEscape,
          spokes: isEscape ? 4 : el.pitchRadiusMm >= 5 ? 5 : 0,
          thicknessMm: isEscape ? 0.22 : undefined,
        }),
      ),
    );
  }
  if (def.pinion) {
    const el = def.pinion;
    const pinionGeo = buildGearGeometry(el, { spokes: 0 });
    out.push(comp('pinionSteel', pinionGeo, -0.62));
  }
  // Arbor tube + collet hub through the centre, scaled to the wheel.
  const wheelR = (def.wheel ?? def.pinion)!.pitchRadiusMm;
  out.push(comp('steel', disc(0.3, 1.05, -0.75)));
  out.push(comp('gold', disc(Math.min(0.52, Math.max(0.3, wheelR * 0.16)), 0.3, 0.1)));
  return out;
}

function barrelAsset(): AssetComponent[] {
  const el = element('mainspring-barrel', 'greatWheel');
  const great = buildGearGeometry(el, { spokes: 0, thicknessMm: 0.55 });
  const drumR = el.pitchRadiusMm * 0.9;
  // The drum sits ABOVE the great-wheel teeth plane: from the top you see
  // the closed lid (teeth only at the rim), as in both demos.
  const drum = mergeBufferGeometries([
    disc(drumR, 0.5, 0.55),
    ring(drumR * 0.55, drumR * 0.8, 0.1, 1.05), // lid groove ring
    disc(0.62, 0.2, 1.05), // arbor boss
  ]);
  // Square arbor hole read: small dark square inset on the boss.
  const squareInset = box(0.55, 0.55, 0.05, 0, 0, Math.PI / 4, 1.27);
  const lidScrews: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3 + 0.5;
    const p = polarPt(a, drumR * 0.68);
    const s = disc(0.3, 0.1, 1.08);
    s.translate(p.x, p.y, 0);
    lidScrews.push(s);
  }
  const screws = mergeBufferGeometries(lidScrews);
  return [
    comp('brass', great),
    comp('gold', drum, 0),
    comp('steel', mergeBufferGeometries([screws, disc(0.3, 1.0, -0.7)])),
    comp('black', squareInset),
  ];
}

/** Blued-steel hairspring: flat spiral tube + raised Breguet overcoil terminal. */
export function hairspringAsset(): AssetComponent[] {
  const pts: THREE.Vector3[] = [];
  const turns = 5.5;
  const inner = 0.55;
  const outer = 3.1;
  const n = 260;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * Math.PI * 2;
    const r = inner + (outer - inner) * t;
    pts.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), 0));
  }
  // Overcoil: last half-turn rises toward the centre and curls back.
  const startA = turns * Math.PI * 2;
  for (let i = 1; i <= 40; i++) {
    const t = i / 40;
    const a = startA + t * Math.PI * 1.6;
    const r = outer - t * 0.9;
    pts.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), t * 0.55));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.TubeGeometry(curve, 320, 0.045, 6, false);
  const collet = disc(0.42, 0.3, -0.1);
  const stud = box(0.28, 0.5, 0.5, outer - 0.4, 0.9, 0.4, 0.3);
  return [
    comp('bluedSteel', tube),
    comp('steel', mergeBufferGeometries([collet, stud])),
  ];
}

function balanceAsset(): AssetComponent[] {
  const balance = buildBalanceGeometry();
  // Four gold timing screws seated on the rim face (inside rim radius).
  const screws: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const p = polarPt(a, 4.28);
    const s = disc(0.24, 0.5);
    s.translate(p.x, p.y, 0);
    screws.push(s);
  }
  const jewel = disc(0.17, 0.75, 0.1);
  jewel.translate(0.85, 0, 0);
  return [
    comp('brass', balance),
    comp('gold', mergeBufferGeometries(screws)),
    comp('ruby', jewel, -0.05),
  ];
}

function palletForkAsset(): AssetComponent[] {
  const fork = buildForkGeometry();
  const stones: THREE.BufferGeometry[] = [];
  for (const st of forkStoneLayout().stonePositionsMm) {
    const b = box(0.36, 0.2, 0.44, st.x, st.y, Math.atan2(st.y, st.x), 0.25);
    stones.push(b);
  }
  return [comp('steel', fork), comp('ruby', mergeBufferGeometries(stones))];
}

/** Omega co-axial pallet fork: twin pallet arms for the stepped escape wheel. */
function coaxialPalletAsset(): AssetComponent[] {
  const arms: THREE.BufferGeometry[] = [];
  // Entry fork reaching back-left, exit fork reaching down-left, tail to balance (+x).
  arms.push(taperedBar({ x: 0, y: 0 }, { x: -1.7, y: 1.15 }, 0.4, 0.26, 0.3));
  arms.push(taperedBar({ x: 0, y: 0 }, { x: -1.7, y: -1.15 }, 0.4, 0.26, 0.3));
  arms.push(taperedBar({ x: 0, y: 0 }, { x: 3.1, y: 0 }, 0.42, 0.3, 0.3));
  arms.push(disc(0.45, 0.42));
  for (const s of [-1, 1]) {
    arms.push(
      taperedBar({ x: 2.8, y: s * 0.24 }, { x: 3.7, y: s * 0.24 }, 0.18, 0.18, 0.3),
    );
  }
  const stones = mergeBufferGeometries([
    box(0.4, 0.22, 0.4, -1.7, 1.15, -0.6, 0.32),
    box(0.4, 0.22, 0.4, -1.7, -1.15, 0.6, 0.32),
  ]);
  return [comp('steel', mergeBufferGeometries(arms)), comp('ruby', stones)];
}

/** Omega co-axial escape wheel: stepped (castle) teeth, 20T. */
function coaxialEscapeAsset(): AssetComponent[] {
  const teeth = 20;
  const rootR = 3.4;
  const tipR = 4.05;
  const pitch = (2 * Math.PI) / teeth;
  const s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const c = i * pitch;
    const seq: [number, number][] = [
      [c, rootR],
      [c + pitch * 0.18, rootR],
      [c + pitch * 0.3, tipR], // rise to tooth tip
      [c + pitch * 0.52, tipR], // flat impulse face
      [c + pitch * 0.62, rootR + 0.28], // step down
      [c + pitch * 0.8, rootR],
    ];
    for (const [a, r] of seq) {
      const p = polarPt(a, r);
      if (i === 0 && a === c) s.moveTo(p.x, p.y);
      else s.lineTo(p.x, p.y);
    }
  }
  s.closePath();
  // Four tapered crossings.
  for (let k = 0; k < 4; k++) {
    const hole = new THREE.Path();
    const centre = (k * Math.PI) / 2 + 0.4;
    const half = 0.48;
    const rIn = 0.85;
    const rOut = rootR - 0.35;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 6; i++) {
      const a = centre - half + ((2 * half * i) / 6) * (1 - i / 18);
      pts.push(polarPt(a, rIn));
    }
    for (let i = 6; i >= 0; i--) {
      const a = centre - half + ((2 * half * i) / 6) * (1 - i / 18);
      pts.push(polarPt(a, rOut));
    }
    pts.forEach((p, idx) => (idx === 0 ? hole.moveTo(p.x, p.y) : hole.lineTo(p.x, p.y)));
    hole.closePath();
    s.holes.push(hole);
  }
  const wheel = extrude(s, 0.24);
  const pinionEl: ElementDef = { teeth: 12, moduleMm: 0.25, pitchRadiusMm: 1.5, planeY: 0 };
  const pinion = buildGearGeometry(pinionEl, { spokes: 0, thicknessMm: 0.5 });
  return [comp('steel', wheel), comp('pinionSteel', pinion, -0.55), comp('gold', disc(0.5, 0.3, 0.12))];
}

/** Saw-tooth ratchet wheel on the barrel arbor (winding side). */
function ratchetAsset(): AssetComponent[] {
  const teeth = 36;
  const rootR = 4.7;
  const tipR = 5.15;
  const pitch = (2 * Math.PI) / teeth;
  const s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const c = i * pitch;
    const seq: [number, number][] = [
      [c, rootR],
      [c + pitch * 0.72, rootR],
      [c + pitch * 0.92, tipR],
      [c + pitch * 0.98, tipR],
    ];
    for (const [a, r] of seq) {
      const p = polarPt(a, r);
      if (i === 0 && a === c) s.moveTo(p.x, p.y);
      else s.lineTo(p.x, p.y);
    }
  }
  s.closePath();
  const bore = new THREE.Path();
  bore.absarc(0, 0, 0.5, 0, Math.PI * 2, true);
  s.holes.push(bore);
  const screws: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const p = polarPt((i * 2 * Math.PI) / 3 + 0.7, 2.4);
    const h = new THREE.Path();
    h.absarc(p.x, p.y, 0.34, 0, Math.PI * 2, true);
    s.holes.push(h);
    const sc = disc(0.32, 0.12, 0.3);
    sc.translate(p.x, p.y, 0);
    screws.push(sc);
  }
  return [comp('steel', extrude(s, 0.3)), comp('bluedSteel', mergeBufferGeometries(screws))];
}

function bridgesAsset(): AssetComponent[] {
  const bridge = buildBridgeGeometry(11, 2.6);
  const jewels: THREE.BufferGeometry[] = [];
  const chatons: THREE.BufferGeometry[] = [];
  for (const ox of [-3.2, 3.2]) {
    const c = ring(0.5, 0.85, 0.16, 0.42);
    c.translate(ox, 0, 0);
    chatons.push(c);
    const j = disc(0.52, 0.2, 0.4);
    j.translate(ox, 0, 0);
    jewels.push(j);
  }
  const screws: THREE.BufferGeometry[] = [];
  for (const [x, y] of [
    [-4.0, 0.55],
    [4.0, -0.55],
  ] as const) {
    const sc = disc(0.42, 0.18, 0.42);
    sc.translate(x, y, 0);
    screws.push(sc);
    const slot = box(0.62, 0.14, 0.05, x, y, x, 0.62);
    screws.push(slot);
  }
  return [
    comp('bridge', bridge),
    comp('gold', mergeBufferGeometries(chatons)),
    comp('ruby', mergeBufferGeometries(jewels)),
    comp('steel', mergeBufferGeometries(screws)),
  ];
}

function mainplateAsset(): AssetComponent[] {
  const radius = 15;
  const plateGeos: THREE.BufferGeometry[] = [disc(radius, 0.55, -0.55)];
  // Raised circular recess rings (perlage fields read as concentric relief).
  for (const [cx, cy, r] of [
    [-6, 4, 4.2],
    [5, -5, 5],
    [4, 6, 3],
    [-5, -6, 3.4],
  ] as const) {
    const g = ring(r - 0.5, r, 0.08, 0.02);
    g.translate(cx, cy, 0);
    plateGeos.push(g);
  }
  const jewels: THREE.BufferGeometry[] = [];
  const chatons: THREE.BufferGeometry[] = [];
  for (const [x, y, r] of [
    [-6, 4, 0.55],
    [5, -5, 0.7],
    [4, 6, 0.45],
    [-5, -6, 0.5],
    [0, 0, 0.65],
    [9, 3, 0.45],
    [-10, -2, 0.45],
  ] as const) {
    const c = ring(r * 0.8, r * 1.4, 0.14, 0.04);
    c.translate(x, y, 0);
    chatons.push(c);
    const j = disc(r * 0.95, 0.18, 0.02);
    j.translate(x, y, 0);
    jewels.push(j);
  }
  const screws: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const p = polarPt((i * Math.PI) / 2 + 0.4, radius - 1.4);
    const sc = disc(0.42, 0.16, 0.05);
    sc.translate(p.x, p.y, 0);
    screws.push(sc);
  }
  return [
    comp('plate', mergeBufferGeometries(plateGeos)),
    comp('gold', mergeBufferGeometries(chatons)),
    comp('ruby', mergeBufferGeometries(jewels)),
    comp('steel', mergeBufferGeometries(screws)),
  ];
}

function dialAsset(chrono: boolean): AssetComponent[] {
  const radius = chrono ? 14.5 : 13.5;
  const family: AssetFamily = chrono ? 'dialBlack' : 'dialBlue';
  const base: THREE.BufferGeometry[] = [disc(radius, 0.35, -0.35)];
  if (!chrono) {
    // Tapisserie relief: fine concentric waffle rings.
    for (let r = 2; r < radius - 1; r += 1.1) base.push(ring(r - 0.35, r, 0.05, 0.02));
  }
  const indices: THREE.BufferGeometry[] = [];
  for (let hIdx = 0; hIdx < 12; hIdx++) {
    if (!chrono && hIdx === 3) continue; // date window at 3
    if (chrono && hIdx === 6) continue; // subdial overlaps lower centre
    const a = Math.PI / 2 - (hIdx * Math.PI) / 6;
    const len = hIdx === 0 ? 2.8 : 2.3;
    const w = hIdx === 0 ? 0.5 : 0.58;
    const p = polarPt(a, radius - 2.0);
    if (hIdx === 0) {
      // Double baton at 12: twin bars offset tangentially either side.
      const off = polarPt(a + Math.PI / 2, 0.62);
      indices.push(box(len, w, 0.26, p.x + off.x, p.y + off.y, a, 0.06));
      indices.push(box(len, w, 0.26, p.x - off.x, p.y - off.y, a, 0.06));
    } else {
      indices.push(box(len, w, 0.26, p.x, p.y, a, 0.06));
    }
  }
  const extras: THREE.BufferGeometry[] = [];
  if (!chrono) {
    // Date window frame at 3 o'clock.
    const p = polarPt(0, radius - 1.6);
    extras.push(box(2.2, 1.7, 0.1, p.x, p.y, 0, 0.02));
  } else {
    // Three recessed subdials: rings + sunken discs.
    for (const [x, y] of [
      [-6.4, 0],
      [6.4, 0],
      [0, -6.2],
    ] as const) {
      const g = ring(2.6, 2.95, 0.12, 0.03);
      g.translate(x, y, 0);
      extras.push(g);
    }
  }
  // Minute track ticks.
  const ticks: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30;
    const p = polarPt(a, radius - 0.45);
    ticks.push(box(i % 5 === 0 ? 0.7 : 0.4, 0.12, 0.08, p.x, p.y, a + Math.PI / 2, 0.03));
  }
  return [
    comp(family, mergeBufferGeometries(base)),
    comp('steel', mergeBufferGeometries(indices)),
    comp(chrono ? 'black' : 'steel', mergeBufferGeometries(extras)),
    comp('steel', mergeBufferGeometries(ticks)),
  ];
}

/** Dauphine-style tapered hand shape pointing +x. */
function handShapeGeo(lengthMm: number, halfWidthMm: number, style: 'dauphine' | 'baton' | 'needle') {
  const s = new THREE.Shape();
  if (style === 'needle') {
    s.moveTo(-lengthMm * 0.28, -halfWidthMm * 0.35);
    s.lineTo(lengthMm * 0.82, -halfWidthMm * 0.12);
    s.lineTo(lengthMm, 0);
    s.lineTo(lengthMm * 0.82, halfWidthMm * 0.12);
    s.lineTo(-lengthMm * 0.28, halfWidthMm * 0.35);
  } else if (style === 'dauphine') {
    s.moveTo(-0.9, -halfWidthMm);
    s.lineTo(lengthMm * 0.55, -halfWidthMm * 0.55);
    s.lineTo(lengthMm, 0);
    s.lineTo(lengthMm * 0.55, halfWidthMm * 0.55);
    s.lineTo(-0.9, halfWidthMm);
  } else {
    s.moveTo(-0.8, -halfWidthMm);
    s.lineTo(lengthMm * 0.86, -halfWidthMm);
    s.lineTo(lengthMm, 0);
    s.lineTo(lengthMm * 0.86, halfWidthMm);
    s.lineTo(-0.8, halfWidthMm);
  }
  s.closePath();
  return extrude(s, 0.14);
}

function handsAsset(chrono: boolean): AssetComponent[] {
  // Posed as a set at 10:10:30 (the classic display pose in both demos'
  // assembled watches) so the three hands are legible as separate parts.
  // Angles are math CCW from +x: 10h = 120deg, 2h(min) = 60deg, 30s = -90deg.
  const hour = handShapeGeo(chrono ? 7.5 : 6.2, 0.55, 'dauphine');
  hour.rotateZ((120 * Math.PI) / 180);
  const minute = handShapeGeo(chrono ? 10.5 : 9.2, 0.42, 'dauphine');
  minute.rotateZ(Math.PI / 3);
  const secondParts: THREE.BufferGeometry[] = [handShapeGeo(11, 0.14, 'needle')];
  const cw = disc(0.55, 0.16);
  cw.translate(-2.6, 0, 0);
  secondParts.push(cw);
  const secondMerged = mergeBufferGeometries(secondParts);
  secondMerged.rotateZ(-Math.PI / 2);
  const hub = disc(0.5, 0.3, 0.1);
  return [
    comp('steel', hour, 0),
    comp('steel', minute, 0.18),
    comp(chrono ? 'gold' : 'steel', secondMerged, 0.36),
    comp('gold', hub, 0.4),
  ];
}

function rotorAsset(): AssetComponent[] {
  // Semicircular oscillating weight: steel plate sector + 21K gold segment on the rim.
  const plate = sectorRing(3.2, 12.5, Math.PI * 0.02, Math.PI * 0.98, 0.5);
  const goldWeight = sectorRing(10.6, 12.7, -0.15, Math.PI + 0.15, 0.85, -0.1);
  const hub = disc(1.5, 0.8, -0.1);
  const screws: THREE.BufferGeometry[] = [];
  for (const a of [0.7, Math.PI / 2, Math.PI - 0.7]) {
    const p = polarPt(a, 4.6);
    const sc = disc(0.45, 0.14, 0.52);
    sc.translate(p.x, p.y, 0);
    screws.push(sc);
  }
  // Engraved text lines read as three fine dark arcs on the plate.
  const engraving: THREE.BufferGeometry[] = [];
  for (let r = 6; r <= 8.4; r += 1.2) engraving.push(sectorRing(r - 0.14, r + 0.14, 0.5, 2.4, 0.04, 0.52));
  return [
    comp('steel', plate),
    comp('gold', goldWeight),
    comp('bridge', hub),
    comp('bluedSteel', mergeBufferGeometries(screws)),
    comp('black', mergeBufferGeometries(engraving)),
  ];
}

function octagonShape(radiusMm: number, boreMm?: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 8) * (2 * i + 1);
    const p = polarPt(a, radiusMm);
    if (i === 0) s.moveTo(p.x, p.y);
    else s.lineTo(p.x, p.y);
  }
  s.closePath();
  if (boreMm) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, boreMm, 0, Math.PI * 2, true);
    s.holes.push(hole);
  }
  return s;
}

function royalOakCaseAsset(): AssetComponent[] {
  const body = extrude(octagonShape(19, 14.6), 3.2, -1.6);
  // Integrated bracelet shoulders: paired tapering lugs flowing out of the
  // top and bottom edges into the bracelet (no separate spring-bar lugs).
  const lugs: THREE.BufferGeometry[] = [];
  for (const sx of [-8, 8]) {
    lugs.push(taperedBar({ x: sx, y: 13 }, { x: sx * 1.06, y: 22.5 }, 5.2, 4.2, 2.6, -1.3));
    lugs.push(taperedBar({ x: sx, y: -13 }, { x: sx * 1.06, y: -22.5 }, 5.2, 4.2, 2.6, -1.3));
  }
  return [comp('steel', mergeBufferGeometries([body, ...lugs]))];
}

function royalOakBezelAsset(): AssetComponent[] {
  const bezel = extrude(octagonShape(18.2, 14.4), 1.1, -0.4);
  const innerRing = ring(14.4, 15.1, 1.15, -0.35);
  // Eight hexagonal white-gold screws, one per bezel vertex.
  const screws: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const p = polarPt(a, 16.1);
    const hex = new THREE.CylinderGeometry(0.95, 0.95, 0.35, 6);
    hex.rotateX(Math.PI / 2);
    hex.translate(p.x, p.y, 0.85);
    screws.push(hex);
  }
  return [
    comp('steel', mergeBufferGeometries([bezel, innerRing])),
    comp('gold', mergeBufferGeometries(screws)),
  ];
}

function speedmasterCaseAsset(): AssetComponent[] {
  const body = ring(17, 21, 3, -1.5);
  // Twisted lugs: paired tapered bars at top/bottom, splayed slightly
  // outward (the Speedmaster's signature lug twist), rooted inside the case ring.
  const lugs: THREE.BufferGeometry[] = [];
  for (const sx of [-7.5, 7.5]) {
    lugs.push(taperedBar({ x: sx, y: 15 }, { x: sx * 1.18, y: 24.5 }, 4.4, 3.2, 2.2, -1.1));
    lugs.push(taperedBar({ x: sx, y: -15 }, { x: sx * 1.18, y: -24.5 }, 4.4, 3.2, 2.2, -1.1));
  }
  return [comp('steel', mergeBufferGeometries([body, ...lugs]))];
}

function tachymeterBezelAsset(): AssetComponent[] {
  const outer = ring(17.2, 21.2, 1.2, -0.4);
  const insert = ring(17.4, 19.9, 1.28, -0.36);
  const ticks: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18;
    const p = polarPt(a, 18.65);
    ticks.push(box(i % 3 === 0 ? 1.1 : 0.6, 0.18, 0.1, p.x, p.y, a + Math.PI / 2, 0.95));
  }
  const dot = disc(0.35, 0.1, 0.9);
  dot.translate(0, 18.65, 0);
  return [
    comp('steel', outer),
    comp('black', insert),
    comp('steel', mergeBufferGeometries([...ticks, dot])),
  ];
}

function chronoWheelAsset(): AssetComponent[] {
  const el: ElementDef = { teeth: 72, moduleMm: 0.25, pitchRadiusMm: 9, planeY: 0 };
  const wheel = buildGearGeometry(el, { spokes: 5, thicknessMm: 0.4 });
  const hub = disc(1.1, 0.7, -0.15);
  return [
    comp('gold', mergeBufferGeometries([wheel, hub])),
    comp('steel', disc(0.45, 1.1, -0.5)),
    comp('ruby', disc(0.55, 0.2, 0.45)),
  ];
}

function clutchWheelAsset(): AssetComponent[] {
  const el: ElementDef = { teeth: 48, moduleMm: 0.25, pitchRadiusMm: 6, planeY: 0 };
  const wheel = buildGearGeometry(el, { spokes: 4, thicknessMm: 0.38 });
  return [comp('gold', wheel), comp('steel', disc(0.5, 0.9, -0.4)), comp('ruby', disc(0.45, 0.18, 0.4))];
}

/** Heart-shaped chronograph reset cam on the chrono wheel arbor. */
function heartCamAsset(): AssetComponent[] {
  // True heart outline (classic parametric heart curve, scaled and turned
  // point-down): cleft at top where the hammer beak rests at zero, point
  // opposite — the shape the reset reads is unmistakable in top view.
  const s = new THREE.Shape();
  const n = 96;
  const scale = 0.3;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y =
      13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    const p = { x: x * scale, y: -y * scale + 0.6 };
    if (i === 0) s.moveTo(p.x, p.y);
    else s.lineTo(p.x, p.y);
  }
  s.closePath();
  const bore = new THREE.Path();
  bore.absarc(0, 0, 0.55, 0, Math.PI * 2, true);
  s.holes.push(bore);
  return [comp('steel', extrude(s, 0.5)), comp('gold', disc(0.9, 0.25, 0.5))];
}

function hammerAsset(): AssetComponent[] {
  const lever = taperedBar({ x: 0, y: 0 }, { x: 7.5, y: 0.8 }, 0.9, 0.5, 0.35);
  const head = box(1.6, 1.5, 0.7, 8.2, 0.9, 0.1, 0.1);
  const beak = taperedBar({ x: 8.4, y: 0.5 }, { x: 9.6, y: 2.2 }, 0.7, 0.25, 0.55, 0.05);
  const boss = disc(0.85, 0.5);
  const springSide = taperedBar({ x: 0, y: 0 }, { x: -2.2, y: -1.6 }, 0.5, 0.3, 0.2);
  return [comp('steel', mergeBufferGeometries([lever, head, beak, boss, springSide]))];
}

function crownAsset(): AssetComponent[] {
  // Top-view read: knurled crown outline with stem, for the side-plan in the gallery.
  const el: ElementDef = { teeth: 18, moduleMm: 0.5, pitchRadiusMm: 4.5, planeY: 0 };
  const crown = buildGearGeometry(el, { spokes: 0, thicknessMm: 1.4 });
  const cap = disc(2.6, 0.25, 1.45);
  const stem = disc(0.8, 1.8, -0.6);
  return [comp('steel', crown), comp('steel', cap), comp('pinionSteel', stem)];
}

function pusherAsset(): AssetComponent[] {
  const cap = disc(1.5, 1.2);
  const neck = ring(0.7, 1.05, 1.6, -1.2);
  const collar = disc(1.25, 0.3, -0.3);
  return [comp('steel', mergeBufferGeometries([cap, collar])), comp('pinionSteel', neck)];
}

function braceletAsset(): AssetComponent[] {
  const geos: THREE.BufferGeometry[] = [];
  const centre: THREE.BufferGeometry[] = [];
  for (let row = 0; row < 3; row++) {
    const y = -6 + row * 6;
    const taperW = 11 - row * 0.8;
    for (const side of [-1, 1]) {
      geos.push(box(taperW / 2 - 0.4, 5.2, 0.9, side * (taperW / 4 + 0.7), y, 0, 0));
    }
    centre.push(box(taperW / 2, 5.4, 1.15, 0, y, 0, 0.1));
  }
  return [comp('steel', mergeBufferGeometries(geos)), comp('bridge', mergeBufferGeometries(centre))];
}

/**
 * Going-train overview (Learn page only — not a PartDef): the canonical
 * barrel → centre → third → fourth → escape chain at the exact
 * EXAMPLE_TRAIN centre distances, components merged per material family.
 * Geometries are cloned before translation so cached gear geometry is
 * never mutated.
 */
function goingTrainAsset(): AssetComponent[] {
  const chainSlugs = ['mainspring-barrel', 'centre-wheel', 'third-wheel', 'fourth-wheel', 'escape-wheel'];
  const placements = EXAMPLE_TRAIN.filter((p) => chainSlugs.includes(p.slug));
  const cx = (Math.min(...placements.map((p) => p.x)) + Math.max(...placements.map((p) => p.x))) / 2;
  const cy = (Math.min(...placements.map((p) => p.y)) + Math.max(...placements.map((p) => p.y))) / 2;
  const byFamily = new Map<string, THREE.BufferGeometry[]>();
  const push = (family: string, geometry: THREE.BufferGeometry, zMm: number, x: number, y: number) => {
    const g = geometry.clone();
    g.translate(x - cx, y - cy, zMm);
    const list = byFamily.get(family) ?? [];
    list.push(g);
    byFamily.set(family, list);
  };
  for (const p of placements) {
    const parts = p.slug === 'mainspring-barrel' ? barrelAsset() : wheelAssembly(p.slug);
    const planeZ = (PART_BY_SLUG.get(p.slug)!.greatWheel ?? PART_BY_SLUG.get(p.slug)!.wheel)!.planeY * 0.35;
    for (const c of parts) push(c.family, c.geometry, planeZ + c.zMm, p.x, p.y);
  }
  return [...byFamily.entries()].map(([family, geos]) =>
    comp(family as AssetFamily, mergeBufferGeometries(geos)),
  );
}

const gearDefs: [string, string][] = [
  ['centre-wheel', 'Centre wheel & pinion'],
  ['third-wheel', 'Third wheel & pinion'],
  ['fourth-wheel', 'Fourth wheel & pinion'],
];

export const PART_ASSETS: PartAssetDef[] = [
  {
    id: 'mainspring-barrel',
    title: 'Mainspring barrel',
    source: 'AP 0:07 “MAINSPRING”; Omega 0:04 “MAINSPRING / WOUND BY HAND”',
    description:
      'Toothed drum (84T great wheel on the canonical train) with closed lid, concentric lid ring, three lid screws and a square-holed arbor boss. Omega shows the gold hand-wound drum; AP the dark self-wound drum.',
    build: barrelAsset,
  },
  ...gearDefs.map(([slug, title]) => ({
    id: slug,
    title,
    source: 'AP 0:04 “GEAR TRAIN”; Omega 0:09–0:13 train assembly',
    description:
      'Brass going-train wheel with five tapered crossings and a blued-steel leaf pinion one plane below, on a shared arbor tube with gold collet. Teeth/radii are the canonical PartDef values so the asset meshes at true centre distances.',
    build: () => wheelAssembly(slug),
  })),
  {
    id: 'escape-wheel',
    title: 'Escape wheel (club teeth)',
    source: 'AP 0:05 “ESCAPE WHEEL”, 0:12 close-up labelled ESCAPE WHEEL',
    description:
      'Light steel club-tooth wheel (15T canonical) with four crossings, pointed leaning tips and its 10-leaf pinion below. AP footage shows the large black spiky wheel locking against the pink pallet stones.',
    build: () => wheelAssembly('escape-wheel'),
  },
  {
    id: 'going-train',
    title: 'Going train (overview)',
    source: 'Learn READING_ORDER overview; canonical EXAMPLE_TRAIN placements from src/data/parts.ts',
    description:
      'The barrel → centre → third → fourth → escape chain laid out at true mesh centre distances (each wheel one sub-plane higher), centred on the chain midpoint. Learn-page overview asset; not a placeable PartDef.',
    build: goingTrainAsset,
  },
  {
    id: 'pallet-fork',
    title: 'Pallet fork (Swiss lever)',
    source: 'AP 0:08 “PALLET FORK”, 0:12 labelled PALLET FORK',
    description:
      'Polished steel lever: arbor boss, two arms to the ±30° ruby locking stones, tail lever ending in fork horns/slot, guard pin (dart) and flanking banking pins. Stone positions are the exact forkStoneLayout() used by the simulator.',
    build: palletForkAsset,
  },
  {
    id: 'coaxial-escape-wheel',
    title: 'Co-axial escape wheel',
    source: 'Omega 0:05 “CO-AXIAL — LESS FRICTION”',
    description:
      'Omega/Daniels stepped “castle” escape wheel: 20 teeth whose tips have a flat impulse face and a radial step, four crossings, driven pinion below. Unresolved in footage (teeth too small to count) — tooth count follows the production cal. 3861 references.',
    build: coaxialEscapeAsset,
  },
  {
    id: 'coaxial-pallet-fork',
    title: 'Co-axial pallet fork',
    source: 'Omega 0:05–0:08 co-axial sequence',
    description:
      'Twin-fork pallet lever engaging the stepped escape teeth at two levels, with entry/exit ruby stones and a single tail fork to the balance roller. Footage only shows it glimpsed under the balance cock; geometry follows the co-axial principle (locking + impulse separated).',
    build: coaxialPalletAsset,
  },
  {
    id: 'balance-wheel',
    title: 'Balance wheel',
    source: 'AP 0:09 “IT LIVES! 6 BEATS PER SECOND”; Omega 0:08 “HEARTBEAT”',
    description:
      'Gilded rim ring on three crossings, hub, four rim timing screws, large impulse roller with ruby impulse jewel on +x and the smaller safety roller below. Rim radius/staff geometry match geometry.ts.',
    build: balanceAsset,
  },
  {
    id: 'hairspring',
    title: 'Hairspring',
    source: 'Omega 0:08 close-up (blue spiral over balance); AP 0:09',
    description:
      'Blued-steel flat spiral (5.5 turns) modelled as a tube, rising into a Breguet overcoil terminal curve, with collet and stud block. Replaces the simulator’s 1px line with a real ribbon-section asset of the same centreline.',
    build: hairspringAsset,
  },
  {
    id: 'bridges-and-cocks',
    title: 'Bridges & balance cock',
    source: 'AP 0:08 train bridge, 0:10 back-in-place; Omega 0:10–0:13 sculpted bridges',
    description:
      'Côtes-striped finger bridge with polished chatons, ruby endstones in gold settings and heat-blued slotted screws at both feet. Omega’s large sculpted bridge and AP’s train bridge share this construction.',
    build: bridgesAsset,
  },
  {
    id: 'mainplate-and-jewels',
    title: 'Mainplate & jewels',
    source: 'AP 0:03 “MAIN PLATE”, 0:12 perlage close-up; Omega 0:04–0:07',
    description:
      'Rhodium mainplate disc with circular perlage recess rings, seven gold chatons with ruby bearings at the train pivots, and perimeter screws. The simulator’s static plate is the same disc at movement scale; this is the reusable close-up asset.',
    build: mainplateAsset,
  },
  {
    id: 'ratchet-wheel',
    title: 'Ratchet wheel (winding)',
    source: 'Omega 0:04 gold winding discs on the barrel arbor (partially obscured)',
    description:
      'Saw-tooth ratchet wheel with three blued arbor screws — the hand-wound barrel’s winding input. Only glimpsed in the Omega footage; included because the mainspring sequence shows the winding square and clicking work region. Assumption flagged in the plan.',
    build: ratchetAsset,
  },
  {
    id: 'rotor',
    title: 'Self-winding rotor',
    source: 'AP 0:07 “SELF-WINDING”, 0:10 “GOLD ROTOR — 21K GOLD WEIGHT”',
    description:
      'Semicircular oscillating weight: brushed steel sector plate, engraved arc lines, three blued screws, and the heavy 21K gold segment along the curved rim driven by the wrist.',
    build: rotorAsset,
  },
  {
    id: 'dial',
    title: 'Dial — Royal Oak tapisserie',
    source: 'AP 0:15 “DIAL — WAFFLE PATTERN”, 0:16 hands sequence',
    description:
      'Dark-blue petite-tapisserie dial: concentric relief rings, applied polished baton indices (double baton at 12), date window frame at 3 and a 60-minute track. Logo/text are intentionally not reproduced (trademark) — see plan gaps.',
    build: () => dialAsset(false),
  },
  {
    id: 'dial-chronograph',
    title: 'Dial — chronograph',
    source: 'Omega 0:00–0:01, 0:16–0:18 dial/hands/tachymeter sequence',
    description:
      'Matte-black Speedmaster-type dial: three recessed subdial rings (running seconds at 9, 30-min at 3, 12-hour at 6), applied baton indices and minute track.',
    build: () => dialAsset(true),
  },
  {
    id: 'hands',
    title: 'Hands',
    source: 'AP 0:16 “HANDS — HOURS, MINUTES, SECONDS”; Omega 0:17',
    description:
      'Hour and minute dauphine hands (faceted tapers), thin seconds hand with round counterweight, and centre boss. Chronograph seconds uses the same needle in gold.',
    build: () => handsAsset(false),
  },
  {
    id: 'hands-chronograph',
    title: 'Hands — chronograph set',
    source: 'Omega 0:17 “HANDS”',
    description:
      'Baton hour/minute hands with luminous-look proportions and a gold central chronograph-seconds needle. Subdial hands are omitted at this scale (noted as a gap).',
    build: () => handsAsset(true),
  },
  {
    id: 'case-royal-oak',
    title: 'Case — Royal Oak',
    source: 'AP 0:16 “CASE — ONE SOLID PIECE OF STEEL”, 0:20 final watch',
    description:
      'Octagonal-tonneau steel case body in one piece with four integrated corner lugs flowing into the bracelet. No crown is modelled on the case in the AP footage close-ups (gap noted).',
    build: royalOakCaseAsset,
  },
  {
    id: 'case-speedmaster',
    title: 'Case — Speedmaster',
    source: 'Omega 0:00–0:01, 0:17–0:19 assembled watch',
    description:
      'Round 42mm steel case with the signature twisted lugs at the four corners, sized for the tachymeter bezel above.',
    build: speedmasterCaseAsset,
  },
  {
    id: 'bezel-octagonal',
    title: 'Bezel — eight-sided, eight screws',
    source: 'AP 0:17 “BEZEL — EIGHT-SIDED”, 0:18–0:20 “SCREW 2/8 … 8/8”',
    description:
      'Brushed octagonal bezel ring with eight hexagonal white-gold screws seated at the vertices — the Royal Oak’s defining construction, shown being driven one by one in the footage.',
    build: royalOakBezelAsset,
  },
  {
    id: 'bezel-tachymeter',
    title: 'Bezel — tachymeter',
    source: 'Omega 0:18 “TACHYMETER”, 0:00 dial close-up',
    description:
      'Steel bezel with black aluminium insert, engraved-style minute/tachymeter ticks and the triangular marker at 12. Numerals are not reproduced (gap noted).',
    build: tachymeterBezelAsset,
  },
  {
    id: 'chronograph-wheel',
    title: 'Chronograph wheel',
    source: 'Omega 0:14 labelled CHRONO WHEEL, 0:11 “CHRONOGRAPH”',
    description:
      'Large gold chronograph wheel (72T) with five crossings, hub and ruby bearing — driven meshed from the fourth wheel while the chronograph runs (footage “START — THE WHEELS MESH”).',
    build: chronoWheelAsset,
  },
  {
    id: 'clutch-wheel',
    title: 'Clutch wheel (lateral clutch)',
    source: 'Omega 0:14–0:15 labelled CLUTCH WHEEL, START/STOP sequence',
    description:
      'Smaller gold clutch wheel that slides sideways into mesh with the chronograph wheel (“STOP — THE WHEELS PART”). Cal. 3861 uses a lateral (vertical) clutch moved by the operating lever, per references.',
    build: clutchWheelAsset,
  },
  {
    id: 'heart-cam',
    title: 'Heart cam (reset cam)',
    source: 'Omega 0:11 “CAM + HAMMER — MOVED BY THE BUTTONS”',
    description:
      'Heart-profile reset cam on the chronograph-wheel arbor: the single-lobed heart shape is what the hammer beak reads to snap all hands to zero. Exact cam phase is unresolved in footage — symmetric heart is the standard construction.',
    build: heartCamAsset,
  },
  {
    id: 'hammer',
    title: 'Chronograph hammer',
    source: 'Omega 0:11 “CAM + HAMMER”',
    description:
      'Lever pivoting on its boss, beak engaging the heart cam, striker head that drops onto the cam to reset, and return-spring tail. Released by the reset pusher through the operating lever (not separately modelled).',
    build: hammerAsset,
  },
  {
    id: 'screw',
    title: 'Screw — blued, slotted',
    source: 'Throughout both demos (bridge/mainplate/bezel screws driven by hand)',
    description:
      'Reusable fastener asset: polished dome pan head with a single straight slot, in steel or heat-blued finish via the bluedSteel family. Used by the bridges, mainplate and rotor assets.',
    build: () =>
      screwComponents().map((c) =>
        c.family === 'steel' ? { ...c, family: 'bluedSteel' as AssetFamily } : c,
      ),
  },
  {
    id: 'jewel-chaton',
    title: 'Jewel & gold chaton',
    source: 'Throughout: pink/red pivot bearings in every bridge close-up',
    description:
      'Ruby pivot jewel set in a polished gold chaton — the bearing repeated at every bridge, mainplate and cock pivot in both movements.',
    build: () => jewelComponents(0.7),
  },
  {
    id: 'crown',
    title: 'Crown & stem',
    source: 'Omega 0:17–0:19 side profile (between the pushers); AP case side',
    description:
      'Knurled winding crown with cap and stem, shown in the gallery top-view orientation. The AP footage never isolates the crown; included for case completeness.',
    build: crownAsset,
  },
  {
    id: 'pusher',
    title: 'Chronograph pusher',
    source: 'Omega 0:17–0:19 (two pump pushers flanking the crown)',
    description:
      'Pump-style chronograph pusher: cap, collar and stem — start/stop above, reset below.',
    build: pusherAsset,
  },
  {
    id: 'bracelet',
    title: 'Bracelet — three-link',
    source: 'AP 0:20 integrated bracelet; Omega 0:00/0:19 link bracelet',
    description:
      'Three-link steel bracelet segment (brushed outer links, polished centre links) tapering away from the case. Only the first links are resolved in footage; the clasp is not shown (gap noted).',
    build: braceletAsset,
  },
];

export const PART_ASSET_BY_ID: Map<string, PartAssetDef> = new Map(
  PART_ASSETS.map((a) => [a.id, a]),
);

/** Build an asset’s components by id (fresh geometries each call). */
export function buildPartAsset(id: string): AssetComponent[] {
  const def = PART_ASSET_BY_ID.get(id);
  if (!def) throw new Error(`unknown part asset: ${id}`);
  return def.build();
}

/**
 * Bounding radius (mm) of an asset, for camera framing in galleries.
 * Includes component z offsets via the z extent.
 */
export function assetBoundingRadius(components: readonly AssetComponent[]): number {
  let max = 0;
  for (const c of components) {
    c.geometry.computeBoundingSphere();
    const s = c.geometry.boundingSphere!;
    const centre = s.center.clone();
    centre.z += c.zMm;
    max = Math.max(max, centre.length() + s.radius);
  }
  return max;
}

/** Re-export used by the gallery/renderer so callers need one import. */
export { buildGearShape };
