import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { EXAMPLE_TRAIN, PART_BY_SLUG } from '../../data/parts';
import type { Instance } from '../../sim/types';
import {
  PLACEMENT_GRID_STEP_MM,
  bootSimulator,
  flickAmplitudeDeg,
  flickVsMove,
  magnetToleranceWindow,
  parseBootParams,
  pickInstanceAt,
  resolveDragPosition,
  screenToWorld,
  boundsOfParts,
  defaultSimulatorCamera,
  fitAllCamera,
  maxPitchRadiusMm,
} from '../simulator-app';

const inst = (id: string, slug: string, x: number, y: number): Instance => ({
  id,
  slug,
  x,
  y,
  shaftAngle: 0,
});

describe('caption live region vs role="img" stage (C1-17/C1-20 fix round 1)', () => {
  test('caption anchor is a shell sibling of the stage, never its child', () => {
    const src = readFileSync(new URL('../mount-simulator.ts', import.meta.url), 'utf8');
    expect(src).toContain("stage.setAttribute('role', 'img')");
    expect(src).toContain('shell.appendChild(captionAnchor)');
    expect(src).not.toContain('stage.appendChild(captionAnchor)');
  });
});

describe('parseBootParams allowlist table', () => {
  test('empty search gives defaults', () => {
    expect(parseBootParams('')).toEqual({ unknownPart: false });
    expect(parseBootParams('?')).toEqual({ unknownPart: false });
  });

  test('valid train, speed and part are kept', () => {
    expect(parseBootParams('?train=example')).toMatchObject({ train: 'example' });
    expect(parseBootParams('?speed=real')).toMatchObject({ speed: 'real' });
    expect(parseBootParams('?speed=slow')).toMatchObject({ speed: 'slow' });
    expect(parseBootParams('?speed=study')).toMatchObject({ speed: 'study' });
    expect(parseBootParams('?part=pallet-fork')).toMatchObject({ part: 'pallet-fork' });
  });

  test('unknown train, speed and part values are ignored', () => {
    expect(parseBootParams('?train=bogus').train).toBeUndefined();
    expect(parseBootParams('?speed=fast').speed).toBeUndefined();
    const bad = parseBootParams('?part=no-such-part');
    expect(bad.part).toBeUndefined();
    expect(bad.unknownPart).toBe(true);
  });

  test('oversize part value is ignored as unknown', () => {
    const bad = parseBootParams(`?part=${'x'.repeat(200)}`);
    expect(bad.part).toBeUndefined();
    expect(bad.unknownPart).toBe(true);
  });

  test('focus without a valid part is inert', () => {
    expect(parseBootParams('?focus=escape-wheel').focus).toBeUndefined();
    expect(parseBootParams('?part=bogus&focus=escape-wheel').focus).toBeUndefined();
    expect(parseBootParams('?part=pallet-fork&focus=bogus').focus).toBeUndefined();
  });

  test('focus with a valid part is kept', () => {
    expect(parseBootParams('?part=pallet-fork&focus=escape-wheel')).toMatchObject({
      part: 'pallet-fork',
      focus: 'escape-wheel',
    });
  });

  test('going-train has no PartDef, so it is not a valid part param', () => {
    expect(PART_BY_SLUG.has('going-train')).toBe(false);
    expect(parseBootParams('?part=going-train').part).toBeUndefined();
  });
});

describe('bootSimulator', () => {
  test('empty plate with no params starts empty at study speed', () => {
    expect(bootSimulator('')).toEqual({ start: 'empty', speedPreset: 'study' });
  });

  test('trainExampleOnNonEmptyRequiresConfirm', () => {
    expect(bootSimulator('?train=example')).toMatchObject({ start: 'example' });
    expect(bootSimulator('?train=example', { nonEmpty: true })).toMatchObject({
      start: 'confirm-replace',
    });
    expect(bootSimulator('?train=example', { instanceCount: 3 })).toMatchObject({
      start: 'confirm-replace',
    });
    expect(bootSimulator('?train=example', { instanceCount: 0 })).toMatchObject({
      start: 'example',
    });
  });

  test('part on its own is part-focused and never loads the example train', () => {
    expect(bootSimulator('?part=pallet-fork')).toMatchObject({
      start: 'part-focused',
      partSlug: 'pallet-fork',
    });
    expect(bootSimulator('?part=pallet-fork', { nonEmpty: true })).toMatchObject({
      start: 'part-focused',
      partSlug: 'pallet-fork',
    });
  });

  test('train plus part keeps both instructions', () => {
    expect(bootSimulator('?train=example&part=escape-wheel')).toMatchObject({
      start: 'example',
      partSlug: 'escape-wheel',
    });
    expect(bootSimulator('?train=example&part=escape-wheel', { nonEmpty: true })).toMatchObject({
      start: 'confirm-replace',
      partSlug: 'escape-wheel',
    });
  });

  test('speed param wins for the next play, whatever the start', () => {
    expect(bootSimulator('?speed=real')).toMatchObject({ speedPreset: 'real', start: 'empty' });
    expect(bootSimulator('?train=example&speed=slow')).toMatchObject({
      speedPreset: 'slow',
      start: 'example',
    });
    expect(bootSimulator('?part=dial&speed=bogus')).toMatchObject({
      speedPreset: 'study',
      start: 'part-focused',
    });
  });
});

describe('magnetToleranceWindow', () => {
  const ideal = 12; // barrel great wheel 10.5 + centre pinion 1.5

  test('inside tolerance snaps, within twice tolerance brightens, outside is outside', () => {
    expect(magnetToleranceWindow(ideal, ideal)).toBe('in-tolerance');
    expect(magnetToleranceWindow(ideal * 1.02, ideal)).toBe('in-tolerance');
    expect(magnetToleranceWindow(ideal * 0.98, ideal)).toBe('in-tolerance');
    expect(magnetToleranceWindow(ideal * 1.03, ideal)).toBe('brightened');
    expect(magnetToleranceWindow(ideal * 1.04, ideal)).toBe('brightened');
    expect(magnetToleranceWindow(ideal * 0.96, ideal)).toBe('brightened');
    expect(magnetToleranceWindow(ideal * 1.05, ideal)).toBe('outside');
    expect(magnetToleranceWindow(ideal * 0.9, ideal)).toBe('outside');
  });
});

describe('resolveDragPosition (magnet vs grid vs spring-back)', () => {
  const barrel = inst('mainspring-barrel-1', 'mainspring-barrel', 0, 0);
  // Barrel great wheel (10.5) to centre pinion (1.5): ideal centre distance 12.
  const centreIdeal = 12;

  test('inside tolerance snaps to the exact centre distance along the mate bearing', () => {
    const res = resolveDragPosition({
      slug: 'centre-wheel',
      pointer: { x: centreIdeal * 1.01, y: 0 },
      instances: [barrel],
    });
    expect(res.kind).toBe('magnet');
    if (res.kind !== 'magnet') return;
    expect(res.mateId).toBe(barrel.id);
    expect(Math.hypot(res.position.x - barrel.x, res.position.y - barrel.y)).toBeCloseTo(
      centreIdeal,
      9,
    );
    expect(res.position.y).toBeCloseTo(0, 9);
  });

  test('brightened window reports the mate but keeps the grid position', () => {
    const res = resolveDragPosition({
      slug: 'centre-wheel',
      pointer: { x: centreIdeal * 1.03, y: 0 },
      instances: [barrel],
    });
    expect(res.kind).toBe('brightened');
    if (res.kind !== 'brightened') return;
    expect(res.mateId).toBe(barrel.id);
    expect(Math.hypot(res.magnetTarget.x - barrel.x, res.magnetTarget.y - barrel.y)).toBeCloseTo(
      centreIdeal,
      9,
    );
    // Grid position: on the placement grid, not the magnet target.
    expect(res.position.x / PLACEMENT_GRID_STEP_MM).toBeCloseTo(
      Math.round(res.position.x / PLACEMENT_GRID_STEP_MM),
      9,
    );
  });

  test('outside the brightened window falls back to the grid', () => {
    const res = resolveDragPosition({
      slug: 'centre-wheel',
      pointer: { x: 20.3, y: 5.1 },
      instances: [barrel],
    });
    expect(res.kind).toBe('grid');
    if (res.kind !== 'grid') return;
    expect(res.position.x).toBeCloseTo(Math.round(20.3 / PLACEMENT_GRID_STEP_MM) * PLACEMENT_GRID_STEP_MM, 9);
    expect(res.position.y).toBeCloseTo(Math.round(5.1 / PLACEMENT_GRID_STEP_MM) * PLACEMENT_GRID_STEP_MM, 9);
  });

  test('grid step is itself within the smallest mesh tolerance', () => {
    // Smallest mating sum is third wheel 7.5 + fourth pinion 1.0 = 8.5mm;
    // its 2% mesh tolerance is 0.17mm, and the grid step must not exceed it.
    expect(PLACEMENT_GRID_STEP_MM).toBeLessThanOrEqual(0.17);
  });

  test('coincident shaft spring-back wins over magnet', () => {
    const res = resolveDragPosition({
      slug: 'centre-wheel',
      pointer: { x: 0, y: 0 },
      instances: [barrel],
      original: { x: 30, y: 30 },
    });
    expect(res.kind).toBe('spring-back');
    if (res.kind !== 'spring-back') return;
    expect(res.position).toEqual({ x: 30, y: 30 });

    // Grid-predicted: the pointer is a fraction of a grid step away,
    // but the snapped drop point lands exactly on the placed centre.
    const snapped = resolveDragPosition({
      slug: 'centre-wheel',
      pointer: { x: 0.06, y: 0 },
      instances: [barrel],
      original: { x: 30, y: 30 },
    });
    expect(snapped.kind).toBe('spring-back');
  });

  test('hands magnet-snap coaxially onto centre/fourth shafts only', () => {
    const centre = inst('centre-wheel-1', 'centre-wheel', 10, 5);
    const near = resolveDragPosition({
      slug: 'hands',
      pointer: { x: 11, y: 5.8 },
      instances: [centre],
    });
    expect(near.kind).toBe('magnet');
    if (near.kind === 'magnet') {
      expect(near.mateId).toBe(centre.id);
      expect(near.position).toEqual({ x: 10, y: 5 });
    }
    // Exact centre: coaxial snap wins over spring-back for hands.
    const exact = resolveDragPosition({
      slug: 'hands',
      pointer: { x: 10, y: 5 },
      instances: [centre],
      original: { x: 40, y: 40 },
    });
    expect(exact.kind).toBe('magnet');

    // Just outside the seat window: near, so the drop seats on release.
    const nearArbor = resolveDragPosition({
      slug: 'hands',
      pointer: { x: 12, y: 5 },
      instances: [centre],
    });
    expect(nearArbor.kind).toBe('brightened');
    if (nearArbor.kind === 'brightened') {
      expect(nearArbor.mateId).toBe(centre.id);
      expect(nearArbor.magnetTarget).toEqual({ x: 10, y: 5 });
    }

    const far = resolveDragPosition({
      slug: 'hands',
      pointer: { x: 20, y: 5 },
      instances: [centre],
    });
    expect(far.kind).toBe('grid');

    const third = inst('third-wheel-1', 'third-wheel', 30, 5);
    const onThird = resolveDragPosition({
      slug: 'hands',
      pointer: { x: 30.5, y: 5 },
      instances: [third],
    });
    expect(onThird.kind).toBe('grid');
  });

  test('a non-mateable part never magnet-snaps', () => {
    const res = resolveDragPosition({
      slug: 'pallet-fork',
      pointer: { x: centreIdeal, y: 0 },
      instances: [barrel],
    });
    expect(res.kind).toBe('grid');
  });

  test('module-equal wheel-to-pinion only: wheel-to-wheel never snaps', () => {
    // Centre wheel (80T wheel) dragged near another centre wheel's wheel:
    // the only element pair at a plausible distance is wheel-to-wheel.
    const other = inst('centre-wheel-1', 'centre-wheel', 0, 0);
    const res = resolveDragPosition({
      slug: 'centre-wheel',
      pointer: { x: 11.5, y: 0 }, // 10 + 1.5 would be wheel-to-pinion of the same part shape
      instances: [other],
      excludeId: 'centre-wheel-2',
    });
    // A centre wheel's pinion (1.5) to the other's wheel (10) is a legal
    // mating pair at 11.5, so magnet is acceptable here; wheel-wheel at
    // 20mm must not snap when only wheel radii could produce it.
    const far = resolveDragPosition({
      slug: 'centre-wheel',
      pointer: { x: 20, y: 0 },
      instances: [other],
    });
    expect(far.kind).toBe('grid');
    void res;
  });
});

describe('flickVsMove classifier', () => {
  test('rim grab with at least 20 degrees tangential travel flicks', () => {
    expect(
      flickVsMove({ slug: 'balance-wheel', grabOffsetMm: 4.5, sweptTangentialDeg: 25 }),
    ).toBe('flick');
    expect(flickVsMove({ slug: 'balance-wheel', grabOffsetMm: 4, sweptTangentialDeg: -90 })).toBe(
      'flick',
    );
  });

  test('centre grab moves even with large tangential travel', () => {
    expect(flickVsMove({ slug: 'balance-wheel', grabOffsetMm: 0.5, sweptTangentialDeg: 120 })).toBe(
      'move',
    );
    expect(flickVsMove({ slug: 'balance-wheel', grabOffsetMm: 1, sweptTangentialDeg: 90 })).toBe(
      'move',
    );
  });

  test('rim grab below 20 degrees tangential moves', () => {
    expect(flickVsMove({ slug: 'balance-wheel', grabOffsetMm: 4.5, sweptTangentialDeg: 19 })).toBe(
      'move',
    );
  });

  test('non-balance parts always move', () => {
    expect(flickVsMove({ slug: 'centre-wheel', grabOffsetMm: 9, sweptTangentialDeg: 180 })).toBe(
      'move',
    );
  });

  test('flick amplitude grows with flick speed and clamps to 315 degrees', () => {
    const slow = flickAmplitudeDeg(30, 1);
    const fast = flickAmplitudeDeg(90, 0.25);
    expect(fast).toBeGreaterThan(slow);
    expect(flickAmplitudeDeg(720, 0.1)).toBe(315);
    expect(flickAmplitudeDeg(0, 1)).toBe(0);
  });
});

describe('picking: active layer first', () => {
  test('an active-layer part wins over a nearer inactive-layer part', () => {
    const dial = inst('dial-1', 'dial', 0, 0);
    const centre = inst('centre-wheel-1', 'centre-wheel', 2, 0);
    // Pointer is nearer the dial centre, but the gear-train layer is active.
    expect(pickInstanceAt({ x: 0.5, y: 0 }, [dial, centre], 'gear-train')?.id).toBe(centre.id);
    expect(pickInstanceAt({ x: 0.5, y: 0 }, [dial, centre], 'dial-hands')?.id).toBe(dial.id);
  });

  test('no instance within reach picks nothing', () => {
    const centre = inst('centre-wheel-1', 'centre-wheel', 0, 0);
    expect(pickInstanceAt({ x: 60, y: 60 }, [centre], 'gear-train')).toBeUndefined();
  });
});

describe('camera helpers and default framing', () => {
  test('screenToWorld inverts the overlay transform', () => {
    const camera = { cx: 3, cy: -2, zoom: 20 };
    const centre = screenToWorld(400, 300, 800, 600, camera);
    expect(centre.x).toBeCloseTo(3, 9);
    expect(centre.y).toBeCloseTo(-2, 9);
    const right = screenToWorld(600, 300, 800, 600, camera);
    expect(right.x).toBeCloseTo(13, 9);
    const up = screenToWorld(400, 100, 800, 600, camera);
    expect(up.y).toBeCloseTo(8, 9);
  });

  test('default framing is closer than fit-all and centres on the gear-train area', () => {
    const w = 900;
    const h = 600;
    const fit = fitAllCamera(w, h, []);
    const dflt = defaultSimulatorCamera(w, h, []);
    expect(dflt.zoom).toBeGreaterThan(fit.zoom);
    // C2-05: centre is the radii-expanded bounds centre, not centres-only.
    const b = boundsOfParts(EXAMPLE_TRAIN);
    const cx = (b.minX + b.maxX) / 2;
    const cy = (b.minY + b.maxY) / 2;
    expect(dflt.cx).toBeCloseTo(cx, 9);
    expect(dflt.cy).toBeCloseTo(cy, 9);
  });

  test('boundsOfParts expands by max pitch radius so wheels are not clipped (C2-05)', () => {
    expect(maxPitchRadiusMm('fourth-wheel')).toBeCloseTo(15, 9);
    expect(maxPitchRadiusMm('mainspring-barrel')).toBeCloseTo(10.5, 9);
    expect(maxPitchRadiusMm('balance-wheel')).toBeGreaterThan(0);
    const b = boundsOfParts([{ slug: 'fourth-wheel', x: 0, y: 0 }]);
    expect(b).toEqual({ minX: -15, maxX: 15, minY: -15, maxY: 15 });
    const fit = fitAllCamera(900, 600, [inst('fourth-wheel-1', 'fourth-wheel', 0, 0)]);
    // Fit view must cover the whole 30mm wheel at 0.85 fill, not just centre.
    expect(fit.zoom).toBeLessThanOrEqual((900 * 0.85) / 34);
  });
});
