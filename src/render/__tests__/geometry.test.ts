import type * as THREE from 'three';
import { describe, expect, test } from 'vitest';
import { EXAMPLE_TRAIN, PART_BY_SLUG } from '../../data/parts';
import type { ElementDef } from '../../data/types';
import { ESCAPE_PITCH_RADIUS_MM, FORK_LENGTH_MM } from '../../sim/session';
import type { Instance } from '../../sim/types';
import {
  BALANCE_JEWEL_OFFSET_MM,
  BALANCE_RIM_RADIUS_MM,
  FORK_BANKING_PIN_POSITIONS_MM,
  FORK_GUARD_PIN_POSITION_MM,
  PALLET_STONE_ANGLE_DEG,
  buildBalanceGeometry,
  buildForkGeometry,
  buildGearGeometry,
  buildGearShape,
  clubLeanRad,
  disposeGeometryCache,
  forkStoneLayout,
  gearGeometryKey,
  gearProfilePoints,
  gearRadii,
  geometryKey,
} from '../geometry';
import { drawOverlay } from '../overlay';
import { PIXELATION_SCALE, pixelBlockSize, pixelationScaleForZoom } from '../renderer';

const centreWheel = PART_BY_SLUG.get('centre-wheel')!;
const escapeWheel = PART_BY_SLUG.get('escape-wheel')!;
const wheelEl = centreWheel.wheel!;
const escapeEl = escapeWheel.wheel!;

function maxRadial(geometry: THREE.BufferGeometry): number {
  const arr = geometry.attributes.position.array;
  let max = 0;
  for (let i = 0; i < arr.length; i += 3) {
    max = Math.max(max, Math.hypot(arr[i], arr[i + 1]));
  }
  return max;
}

function hasVertexNear(
  geometry: THREE.BufferGeometry,
  x: number,
  y: number,
  tolerance: number,
): boolean {
  const arr = geometry.attributes.position.array;
  for (let i = 0; i < arr.length; i += 3) {
    if (Math.hypot(arr[i] - x, arr[i + 1] - y) <= tolerance) return true;
  }
  return false;
}

describe('geometryKey', () => {
  test('stable and in slug:teeth:module form for the primary element', () => {
    expect(geometryKey(centreWheel)).toBe('centre-wheel:80:0.25');
    expect(geometryKey(centreWheel)).toBe(geometryKey(centreWheel));
    expect(geometryKey(PART_BY_SLUG.get('mainspring-barrel')!)).toBe(
      'mainspring-barrel:84:0.25',
    );
    expect(geometryKey(escapeWheel)).toBe('escape-wheel:15:0.25');
  });

  test('distinguishes module and teeth', () => {
    const coarser: ElementDef = { ...wheelEl, moduleMm: 0.3 };
    const def = { ...centreWheel, wheel: coarser };
    expect(geometryKey(def)).not.toBe(geometryKey(centreWheel));
    expect(geometryKey(def)).toContain(':0.3');
    expect(gearGeometryKey(wheelEl)).not.toBe(gearGeometryKey(coarser));
    expect(gearGeometryKey(wheelEl)).toBe(gearGeometryKey({ ...wheelEl }));
  });

  test('ungeared defs get a deterministic key', () => {
    const fork = PART_BY_SLUG.get('pallet-fork')!;
    expect(geometryKey(fork)).toBe(geometryKey(fork));
    expect(geometryKey(fork)).toContain('pallet-fork');
  });
});

describe('gear geometry', () => {
  test('outer radius = pitch radius + undersized addendum (clearance)', () => {
    const radii = gearRadii(wheelEl);
    expect(radii.tipRadiusMm).toBeCloseTo(wheelEl.pitchRadiusMm + radii.addendumMm, 9);
    // Slightly undersized addendum (spec C5) so mates interleave.
    expect(radii.addendumMm).toBeLessThan(wheelEl.moduleMm);
    expect(radii.addendumMm).toBeGreaterThan(0);
    // Tip must not reach the mate's root: addendum < dedendum.
    expect(radii.addendumMm).toBeLessThan(radii.dedendumMm);
    const geometry = buildGearGeometry(wheelEl, { spokes: 4 });
    expect(Math.abs(maxRadial(geometry) - radii.tipRadiusMm)).toBeLessThan(0.02);
  });

  test('tooth count preserved: at least 4 profile points per tooth', () => {
    const points = gearProfilePoints(wheelEl);
    expect(points.length).toBeGreaterThanOrEqual(wheelEl.teeth * 4);
    const tipPoints = points.filter(
      (p) => Math.abs(p.radiusMm - gearRadii(wheelEl).tipRadiusMm) < 1e-9,
    );
    expect(tipPoints.length).toBeGreaterThanOrEqual(wheelEl.teeth * 2);
    const shape = buildGearShape(wheelEl, { spokes: 4 });
    expect(shape.getPoints().length).toBeGreaterThanOrEqual(wheelEl.teeth * 4);
  });

  test('tooth gap straddles 0 rad', () => {
    const points = gearProfilePoints(wheelEl);
    const pitch = (2 * Math.PI) / wheelEl.teeth;
    const nearZero = points.filter((p) => Math.abs(p.angleRad) < pitch / 4);
    expect(nearZero.length).toBeGreaterThan(0);
    for (const p of nearZero) {
      expect(p.radiusMm).toBeCloseTo(gearRadii(wheelEl).rootRadiusMm, 9);
    }
  });

  test('spokes cut spoke openings plus the centre bore', () => {
    const shape = buildGearShape(wheelEl, { spokes: 5 });
    expect(shape.holes.length).toBe(6);
    expect(buildGearShape(wheelEl, { spokes: 0 }).holes.length).toBe(1);
  });

  test('club-tooth profile leans and differs from the plain profile', () => {
    expect(clubLeanRad(escapeEl)).toBeGreaterThan(0);
    const club = gearProfilePoints(escapeEl, { club: true });
    const plain = gearProfilePoints(escapeEl);
    expect(club).not.toEqual(plain);
    // Pointed club tooth: exactly one tip point per tooth.
    const tip = gearRadii(escapeEl).tipRadiusMm;
    const clubTips = club.filter((p) => Math.abs(p.radiusMm - tip) < 1e-9);
    expect(clubTips.length).toBe(escapeEl.teeth);
    const plainTips = plain.filter((p) => Math.abs(p.radiusMm - tip) < 1e-9);
    expect(plainTips.length).toBeGreaterThan(clubTips.length);
    // Lean: each club tip sits ahead of its tooth centre.
    const pitch = (2 * Math.PI) / escapeEl.teeth;
    for (const tipPoint of clubTips) {
      const centre = Math.round((tipPoint.angleRad / pitch - 0.5)) * pitch + pitch / 2;
      expect(tipPoint.angleRad - centre).toBeGreaterThan(0);
      expect(tipPoint.angleRad - centre).toBeLessThan(pitch / 2);
    }
    expect(
      Math.abs(maxRadial(buildGearGeometry(escapeEl, { club: true, spokes: 4 })) - tip),
    ).toBeLessThan(0.02);
  });

  test('gear geometry carries a raised hub and rim ring inside the tip radius', () => {
    const geometry = buildGearGeometry(wheelEl, { spokes: 4 });
    geometry.computeBoundingBox();
    // Plain extrusion is 0.38mm thick (+bevel); the merged hub stands proud.
    expect(geometry.boundingBox!.max.z).toBeGreaterThan(0.44);
    // Hub + rim detail must not exceed the tooth tips.
    expect(Math.abs(maxRadial(geometry) - gearRadii(wheelEl).tipRadiusMm)).toBeLessThan(0.02);
    // Vertices exist on the rim ring band (rootRadius×0.82) raised above
    // the gear face plane z=0..0.38: some vertex near that radius.
    const arr = geometry.attributes.position.array;
    let onRim = false;
    for (let i = 0; i < arr.length; i += 3) {
      const r = Math.hypot(arr[i], arr[i + 1]);
      if (Math.abs(r - gearRadii(wheelEl).rootRadiusMm * 0.82) < 0.05 && arr[i + 2] > 0.38) {
        onRim = true;
        break;
      }
    }
    expect(onRim).toBe(true);
  });

  test('geometry cache returns the same instance until disposed', () => {
    const a = buildGearGeometry(wheelEl, { spokes: 4 });
    const b = buildGearGeometry({ ...wheelEl }, { spokes: 4 });
    expect(b).toBe(a);
    const different = buildGearGeometry({ ...wheelEl, moduleMm: 0.3 }, { spokes: 4 });
    expect(different).not.toBe(a);
    disposeGeometryCache();
    expect(buildGearGeometry(wheelEl, { spokes: 4 })).not.toBe(a);
  });
});

describe('fork geometry', () => {
  test('pallet stones sit at ±30° ±2° around the line of centres from the escape centre', () => {
    expect(PALLET_STONE_ANGLE_DEG).toBe(30);
    const layout = forkStoneLayout();
    expect(layout.escapePitchRadiusMm).toBeCloseTo(ESCAPE_PITCH_RADIUS_MM, 9);
    expect(layout.stonesDegFromEscapeCentre).toHaveLength(2);
    for (const deg of layout.stonesDegFromEscapeCentre) {
      expect(Math.abs(deg)).toBeGreaterThanOrEqual(28);
      expect(Math.abs(deg)).toBeLessThanOrEqual(32);
    }
    expect(layout.stonesDegFromEscapeCentre[0]).toBeCloseTo(-30, 6);
    expect(layout.stonesDegFromEscapeCentre[1]).toBeCloseTo(30, 6);
    // Stone distance from the pallet arbor follows from 1.155R at ±30°.
    const r = layout.escapePitchRadiusMm;
    const dx = r * Math.cos((30 * Math.PI) / 180) - layout.palletArborRatio * r;
    const dy = r * Math.sin((30 * Math.PI) / 180);
    for (const stone of layout.stonePositionsMm) {
      expect(Math.hypot(stone.x, stone.y)).toBeCloseTo(Math.hypot(dx, dy), 6);
      expect(Math.abs(stone.y)).toBeCloseTo(dy, 6);
    }
    // Escape centre in fork-local space sits 1.155R toward -x.
    expect(layout.escapeCentreMm.x).toBeCloseTo(-layout.palletArborRatio * r, 6);
    expect(layout.escapeCentreMm.y).toBeCloseTo(0, 9);
  });

  test('fork geometry reaches the stones, horns, guard pin and banking pins', () => {
    const geometry = buildForkGeometry();
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    // Horns reach fork length toward the balance (+x local).
    expect(box.max.x).toBeGreaterThanOrEqual(FORK_LENGTH_MM);
    for (const stone of forkStoneLayout().stonePositionsMm) {
      expect(hasVertexNear(geometry, stone.x, stone.y, 0.45)).toBe(true);
    }
    expect(hasVertexNear(geometry, FORK_GUARD_PIN_POSITION_MM.x, FORK_GUARD_PIN_POSITION_MM.y, 0.3)).toBe(
      true,
    );
    for (const pin of FORK_BANKING_PIN_POSITIONS_MM) {
      expect(hasVertexNear(geometry, pin.x, pin.y, 0.35)).toBe(true);
    }
  });
});

describe('balance geometry', () => {
  test('rim radius, impulse jewel offset and safety roller are present', () => {
    const geometry = buildBalanceGeometry();
    expect(Math.abs(maxRadial(geometry) - BALANCE_RIM_RADIUS_MM)).toBeLessThan(0.02);
    expect(BALANCE_JEWEL_OFFSET_MM).toBeGreaterThan(0);
    expect(
      hasVertexNear(geometry, BALANCE_JEWEL_OFFSET_MM, 0, BALANCE_JEWEL_OFFSET_MM * 0.75),
    ).toBe(true);
  });
});

describe('overlay', () => {
  test('draws pitch circles, reach rings and mesh link lines without throwing', () => {
    const instances: Instance[] = EXAMPLE_TRAIN.map((p, i) => ({
      id: `${p.slug}-${i + 1}`,
      slug: p.slug,
      x: p.x,
      y: p.y,
      shaftAngle: 0,
    }));
    const arcs: { x: number; y: number; r: number }[] = [];
    const lines: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const ctx = {
      canvas: { width: 1440, height: 900 },
      clearRect: () => undefined,
      beginPath: () => undefined,
      arc: (x: number, y: number, r: number) => arcs.push({ x, y, r }),
      moveTo: (x1: number, y1: number) => lines.push({ x1, y1, x2: x1, y2: y1 }),
      lineTo: (x2: number, y2: number) => {
        const last = lines[lines.length - 1];
        if (last) {
          last.x2 = x2;
          last.y2 = y2;
        }
      },
      stroke: () => undefined,
      setLineDash: () => undefined,
      strokeStyle: '',
      lineWidth: 1,
    };
    const camera = { cx: 0, cy: 0, zoom: 10, width: 1440, height: 900 };
    const centre = instances.find((i) => i.slug === 'centre-wheel')!;
    drawOverlay(
      ctx as never,
      { instances, emphasisedIds: new Set([centre.id]) },
      camera,
    );
    // Pitch circles only for emphasised instances (2026-12-27 de-noising):
    // the barrel's great-wheel ring is not drawn when unemphasised.
    const barrelDef = PART_BY_SLUG.get('mainspring-barrel')!;
    expect(
      arcs.some((a) => Math.abs(a.r - barrelDef.greatWheel!.pitchRadiusMm * camera.zoom) < 1e-6),
    ).toBe(false);
    const centreDef = PART_BY_SLUG.get('centre-wheel')!;
    const expectedRadii = [centreDef.wheel!.pitchRadiusMm, centreDef.pinion!.pitchRadiusMm].map(
      (r) => r * camera.zoom,
    );
    for (const r of expectedRadii) {
      expect(arcs.some((a) => Math.abs(a.r - r) < 1e-6)).toBe(true);
    }
    // Escape reach ring around the escape instance: 1.155R.
    const escape = instances.find((i) => i.slug === 'escape-wheel')!;
    const escapeScreenX = (escape.x - camera.cx) * camera.zoom + 720;
    const reachRing = arcs.find(
      (a) =>
        Math.abs(a.x - escapeScreenX) < 1e-6 &&
        Math.abs(a.r - 1.155 * ESCAPE_PITCH_RADIUS_MM * camera.zoom) < 1e-6,
    );
    expect(reachRing).toBeDefined();
    // At least the four canonical mesh links are drawn.
    expect(lines.length).toBeGreaterThanOrEqual(4);
  });

  test('running-component mesh links are lit brighter than idle links', () => {
    const instances: Instance[] = EXAMPLE_TRAIN.map((p, i) => ({
      id: `${p.slug}-${i + 1}`,
      slug: p.slug,
      x: p.x,
      y: p.y,
      shaftAngle: 0,
    }));
    const strokes: { style: string; width: number }[] = [];
    const ctx = {
      canvas: { width: 1440, height: 900 },
      clearRect: () => undefined,
      beginPath: () => undefined,
      arc: () => undefined,
      moveTo: () => undefined,
      lineTo: () => undefined,
      stroke: function (this: { strokeStyle: string; lineWidth: number }) {
        strokes.push({ style: this.strokeStyle, width: this.lineWidth });
      },
      setLineDash: () => undefined,
      strokeStyle: '',
      lineWidth: 1,
    };
    const barrel = instances.find((i) => i.slug === 'mainspring-barrel')!;
    const centre = instances.find((i) => i.slug === 'centre-wheel')!;
    const camera = { cx: 0, cy: 0, zoom: 10, width: 1440, height: 900 };
    drawOverlay(
      ctx as never,
      { instances, runningIds: new Set([barrel.id, centre.id]) },
      camera,
    );
    expect(
      strokes.some((s) => s.style === 'rgba(240, 208, 140, 0.98)' && s.width > 1),
    ).toBe(true);
    expect(strokes.some((s) => s.style === 'rgba(216, 178, 106, 0.8)')).toBe(true);
  });
});

describe('pixelation policy', () => {
  test('0.85x target (legibility at default framing), block clamped to [1,4], scale rises with zoom', () => {
    expect(PIXELATION_SCALE).toBe(0.85);
    expect(pixelBlockSize(1)).toBe(1);
    expect(pixelBlockSize(2.6)).toBe(3);
    expect(pixelBlockSize(99)).toBe(4);
    expect(pixelationScaleForZoom(1)).toBeLessThanOrEqual(pixelationScaleForZoom(50));
    expect(pixelationScaleForZoom(50)).toBeGreaterThan(pixelationScaleForZoom(1));
    expect(pixelationScaleForZoom(100000)).toBeLessThanOrEqual(1);
  });
});

describe('createRenderer headless', () => {
  test('a canvas without WebGL yields webglOK=false and safe no-ops', async () => {
    const { createRenderer } = await import('../renderer');
    const fakeCanvas = {
      width: 300,
      height: 200,
      clientWidth: 300,
      clientHeight: 200,
      style: {},
      getContext: () => null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    };
    const renderer = createRenderer(fakeCanvas as never);
    expect(renderer.webglOK).toBe(false);
    expect(() => {
      renderer.setCamera({ cx: 0, cy: 0, zoom: 10 });
      renderer.render({ instances: [] });
      renderer.dispose();
    }).not.toThrow();
  });
});
