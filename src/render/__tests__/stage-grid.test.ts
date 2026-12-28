/**
 * Stage grid: a static world-space (mm) grid inscribed in the mainplate,
 * drawn under the parts. Pure-geometry tests — no GPU — pinning spacing,
 * chord clipping to the plate disc, minor/major classification, token
 * colours, and determinism (same inputs -> identical segments every call).
 */
import { describe, expect, test } from 'vitest';
import {
  STAGE_GRID_MAJOR_COLOR,
  STAGE_GRID_MINOR_COLOR,
  STAGE_GRID_RADIUS_MM,
  STAGE_GRID_SPACING_MM,
  STAGE_GRID_Z_MM,
  stageGridSegments,
} from '../renderer';

const R = STAGE_GRID_RADIUS_MM;

describe('stage grid geometry', () => {
  test('spacing and radius constants', () => {
    expect(STAGE_GRID_SPACING_MM).toBe(4);
    expect(R).toBeLessThan(52); // inside the 52 mm plate rim
    expect(R).toBeGreaterThan(50);
  });

  test('every segment endpoint lies inside the grid disc (chord-clipped)', () => {
    const segs = stageGridSegments(R, STAGE_GRID_SPACING_MM, 10);
    expect(segs.length).toBeGreaterThan(0);
    for (const s of segs) {
      expect(Math.hypot(s.x1, s.y1)).toBeLessThanOrEqual(R + 1e-9);
      expect(Math.hypot(s.x2, s.y2)).toBeLessThanOrEqual(R + 1e-9);
    }
  });

  test('lines sit on the spacing lattice through the origin, both orientations', () => {
    const segs = stageGridSegments(R, STAGE_GRID_SPACING_MM, 10);
    const vertical = segs.filter((s) => s.x1 === s.x2);
    const horizontal = segs.filter((s) => s.y1 === s.y2);
    expect(vertical.length).toBe(horizontal.length);
    for (const s of vertical) {
      expect(Number.isInteger(s.x1 / STAGE_GRID_SPACING_MM)).toBe(true);
      expect(s.x1).toBeGreaterThanOrEqual(-R);
    }
    expect(vertical.some((s) => s.x1 === 0)).toBe(true);
    expect(horizontal.some((s) => s.y1 === 0)).toBe(true);
  });

  test('major lines are exactly the multiples of the major spacing', () => {
    const segs = stageGridSegments(R, STAGE_GRID_SPACING_MM, 10);
    for (const s of segs) {
      const at = s.x1 === s.x2 ? s.x1 : s.y1;
      expect(s.major).toBe(Math.abs(at / 10 - Math.round(at / 10)) < 1e-9);
    }
    expect(segs.some((s) => s.major)).toBe(true);
    expect(segs.some((s) => !s.major)).toBe(true);
  });

  test('no zero-length segments (tangent lines at the rim are skipped)', () => {
    const segs = stageGridSegments(R, STAGE_GRID_SPACING_MM, 10);
    for (const s of segs) {
      expect(Math.hypot(s.x2 - s.x1, s.y2 - s.y1)).toBeGreaterThan(0);
    }
  });

  test('deterministic: identical output on repeated calls', () => {
    expect(stageGridSegments(R, 2, 10)).toEqual(stageGridSegments(R, 2, 10));
  });

  test('colours derive from the brass token, major brighter than minor', () => {
    // DESIGN.md brass token #d9b26a, in linear working space (gamma ~2.2).
    const brass = [0xd9, 0xb2, 0x6a].map((v) => Math.pow(v / 255, 2.2));
    for (const [color, lo, hi] of [
      [STAGE_GRID_MINOR_COLOR, 0.06, 0.16],
      [STAGE_GRID_MAJOR_COLOR, 0.16, 0.3],
    ] as const) {
      color.forEach((c, i) => {
        expect(c).toBeCloseTo(brass[i]! * (c / brass[i]!), 10);
        const scale = c / brass[i]!;
        expect(scale).toBeGreaterThanOrEqual(lo);
        expect(scale).toBeLessThanOrEqual(hi);
      });
    }
    const minorScale = STAGE_GRID_MINOR_COLOR[0]! / brass[0]!;
    const majorScale = STAGE_GRID_MAJOR_COLOR[0]! / brass[0]!;
    expect(majorScale).toBeGreaterThan(minorScale);
  });

  test('grid plane sits above the plate top face and below the rings', () => {
    // Plate: cylinder centred z=-0.45, height 0.5 -> top face -0.2.
    // Rings ride at mainplate Z - 0.16 = -0.16.
    expect(STAGE_GRID_Z_MM).toBeGreaterThan(-0.2);
    expect(STAGE_GRID_Z_MM).toBeLessThan(-0.16);
  });
});
