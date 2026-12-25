import { describe, expect, test } from 'vitest';
import { EXAMPLE_TRAIN } from '../../data/parts';
import {
  BALANCE_DISTANCE_MM,
  PALLET_DISTANCE_MM,
} from '../session';
import type { Instance } from '../types';
import { runHeadless } from './harness';

/** Canonical complete build: EXAMPLE_TRAIN plus a coupled fork and balance. */
function canonicalBuild(): Instance[] {
  const instances: Instance[] = EXAMPLE_TRAIN.map((p) => ({
    id: `${p.slug}-1`,
    slug: p.slug,
    x: p.x,
    y: p.y,
    shaftAngle: 0,
  }));
  const escape = instances.find((i) => i.slug === 'escape-wheel')!;
  const fork: Instance = {
    id: 'pallet-fork-1',
    slug: 'pallet-fork',
    x: escape.x + PALLET_DISTANCE_MM,
    y: escape.y,
    shaftAngle: 0,
  };
  instances.push(fork);
  instances.push({
    id: 'balance-wheel-1',
    slug: 'balance-wheel',
    x: fork.x + BALANCE_DISTANCE_MM,
    y: fork.y,
    shaftAngle: 0,
  });
  return instances;
}

describe('headless determinism probe', () => {
  test('canonicalBuildFastForward60sTwiceIsDeterministic', () => {
    const build = canonicalBuild();
    const first = runHeadless(build, 60, 1);
    const second = runHeadless(build, 60, 1);

    expect(first.beatCount).toBe(360);
    expect(second.beatCount).toBe(360);
    expect(Math.abs(first.finalPhase - second.finalPhase)).toBeLessThanOrEqual(1e-12);

    const escapeAngle = first.shaftAngles.get('escape-wheel-1');
    expect(escapeAngle).toBeDefined();
    // 360 beats × 12° = 4320° = 12 full turns.
    expect(Math.abs(escapeAngle! - 12 * 2 * Math.PI)).toBeLessThanOrEqual(1e-9);
    expect(Math.abs(second.shaftAngles.get('escape-wheel-1')! - escapeAngle!)).toBeLessThanOrEqual(1e-12);

    for (const [id, angle] of first.shaftAngles) {
      expect(Math.abs(second.shaftAngles.get(id)! - angle), id).toBeLessThanOrEqual(1e-12);
    }
  });

  test('sameSimSecondsAtDifferentSpeedsAgrees', () => {
    const build = canonicalBuild();
    const study = runHeadless(build, 60, 0.1);
    const real = runHeadless(build, 60, 1);

    expect(study.beatCount).toBe(360);
    expect(real.beatCount).toBe(360);
    expect(Math.abs(study.finalPhase - real.finalPhase)).toBeLessThanOrEqual(1e-12);
    expect(
      Math.abs(
        study.shaftAngles.get('escape-wheel-1')! - real.shaftAngles.get('escape-wheel-1')!,
      ),
    ).toBeLessThanOrEqual(1e-9);
  });

  test('runHeadlessDoesNotMutateBuild', () => {
    const build = canonicalBuild();
    const before = build.map((i) => ({ ...i }));
    runHeadless(build, 5, 1);
    expect(build).toEqual(before);
  });
});
