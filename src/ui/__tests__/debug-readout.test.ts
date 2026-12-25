import { describe, expect, test } from 'vitest';
import {
  DEBUG_READOUT_ATTR,
  formatDebugReadout,
  frameTimeP95Ms,
  isDebugReadoutEnabled,
} from '../debug-readout';

describe('isDebugReadoutEnabled', () => {
  test('enabled only with ?debug=1 in a dev or preview build', () => {
    expect(isDebugReadoutEnabled('?debug=1', { dev: true, preview: false })).toBe(true);
    expect(isDebugReadoutEnabled('?debug=1', { dev: false, preview: true })).toBe(true);
    expect(isDebugReadoutEnabled('?debug=1&train=example', { dev: true })).toBe(true);
  });

  test('absent in production builds even with ?debug=1', () => {
    expect(isDebugReadoutEnabled('?debug=1', { dev: false, preview: false })).toBe(false);
    expect(isDebugReadoutEnabled('?debug=1', {})).toBe(false);
  });

  test('absent without the debug flag', () => {
    expect(isDebugReadoutEnabled('', { dev: true })).toBe(false);
    expect(isDebugReadoutEnabled('?train=example', { dev: true })).toBe(false);
    expect(isDebugReadoutEnabled('?debug=0', { dev: true })).toBe(false);
    expect(isDebugReadoutEnabled('?debug=true', { dev: true })).toBe(false);
  });
});

describe('frameTimeP95Ms', () => {
  test('returns the 95th percentile frame time', () => {
    const samples = Array.from({ length: 100 }, (_, i) => i + 1); // 1..100 ms
    expect(frameTimeP95Ms(samples)).toBe(95);
    expect(frameTimeP95Ms([16.7])).toBeCloseTo(16.7, 9);
    // Nearest-rank: ceil(5 × 0.95) = 5th of 5 sorted samples.
    expect(frameTimeP95Ms([8, 8, 8, 8, 40])).toBe(40);
  });

  test('empty or non-finite samples give 0', () => {
    expect(frameTimeP95Ms([])).toBe(0);
    expect(frameTimeP95Ms([Number.NaN, 10])).toBe(10);
  });
});

describe('formatDebugReadout', () => {
  test('shows frame p95, beat count and part count in sentence case', () => {
    const text = formatDebugReadout({ frameP95Ms: 12.34, beatCount: 142, partCount: 9 });
    expect(text).toContain('12.3 ms');
    expect(text).toContain('142');
    expect(text).toContain('9');
    expect(text).not.toMatch(/[A-Z]{4,}/);
  });

  test('readout element marker is stable', () => {
    expect(DEBUG_READOUT_ATTR).toBe('data-sim-debug-readout');
  });
});
