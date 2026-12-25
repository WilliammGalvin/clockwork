import { describe, expect, test } from 'vitest';
import { MAX_CATCH_UP_S, createClock } from '../clock';
import { PHASE_SEGMENTS, phaseAt } from '../escapement';

const BEAT_S = 1 / 6;

/** Advance wall time in cap-sized frames so nothing is discarded. */
function advanceSim(clock: ReturnType<typeof createClock>, simSeconds: number, speed = 1): void {
  let remainingWall = simSeconds / speed;
  while (remainingWall > 1e-12) {
    const chunk = Math.min(MAX_CATCH_UP_S, remainingWall);
    clock.advance(chunk, speed);
    remainingWall -= chunk;
  }
}

/** Fraction where the DROP segment ends (landing), as a fraction of a beat. */
const dropEndFraction = PHASE_SEGMENTS.reduce((acc, s) => acc + s.fraction, 0);

describe('createClock', () => {
  test('tickFiresOnlyAtLanding', () => {
    const clock = createClock();
    const ticks: number[] = [];
    clock.onTick = (beat) => ticks.push(beat);
    // Through LOCK/UNLOCK into the middle of IMPULSE: no tick yet.
    const impulseStart = PHASE_SEGMENTS[0].fraction + PHASE_SEGMENTS[1].fraction;
    const impulseMidSim = BEAT_S * (impulseStart + PHASE_SEGMENTS[2].fraction / 2);
    advanceSim(clock, impulseMidSim);
    expect(ticks).toEqual([]);
    // Still inside DROP (which ends at fraction 1), before it completes: no tick.
    advanceSim(clock, BEAT_S * (dropEndFraction - (impulseStart + PHASE_SEGMENTS[2].fraction / 2)) - 0.002);
    expect(ticks).toEqual([]);
    // Crossing the DROP end (the beat boundary) fires exactly one tick.
    advanceSim(clock, BEAT_S);
    expect(ticks).toEqual([1]);
    advanceSim(clock, BEAT_S * 3);
    expect(ticks).toEqual([1, 2, 3, 4]);
    expect(clock.beatCount).toBe(4);
    // Drained events agree with the callback.
    expect(clock.drainTicks()).toEqual([1, 2, 3, 4]);
    expect(clock.drainTicks()).toEqual([]);
  });

  test('pauseFreezesPhaseFraction', () => {
    const clock = createClock();
    const ticks: number[] = [];
    clock.onTick = (beat) => ticks.push(beat);
    // 0.375 of a beat is exactly 15 fixed steps, so the frozen fraction is exact.
    advanceSim(clock, BEAT_S * 2 + BEAT_S * 0.375);
    const frozen = clock.phaseAt();
    expect(frozen.fraction).toBeCloseTo(0.375, 6);
    clock.pause();
    expect(clock.paused).toBe(true);
    // Wall time flowing while paused consumes nothing and fires nothing.
    expect(clock.advance(0.1, 1)).toBe(0);
    expect(clock.advance(5, 1)).toBe(0);
    expect(clock.phaseAt()).toEqual(frozen);
    expect(ticks).toEqual([1, 2]);
    clock.resume();
    expect(clock.paused).toBe(false);
    expect(clock.phaseAt()).toEqual(frozen);
    // No skipped or doubled tick over 1000 beats, with pauses sprinkled in.
    advanceSim(clock, BEAT_S * 500);
    clock.pause();
    clock.advance(1, 1);
    clock.resume();
    advanceSim(clock, BEAT_S * 497 + BEAT_S * (1 - 0.375));
    expect(clock.beatCount).toBe(1000);
    expect(ticks.length).toBe(1000);
    expect(ticks[0]).toBe(1);
    expect(ticks[999]).toBe(1000);
    expect(new Set(ticks).size).toBe(1000);
  });

  test('speedChangePreservesPhase', () => {
    const clock = createClock();
    advanceSim(clock, BEAT_S * 0.61, 1);
    const before = clock.phaseAt();
    const timeBefore = clock.simTimeS;
    clock.setSpeed(1 / 3);
    expect(clock.speed).toBeCloseTo(1 / 3, 12);
    expect(clock.simTimeS).toBe(timeBefore);
    expect(clock.phaseAt()).toEqual(before);
    // While paused, the new speed applies on resume only.
    clock.pause();
    clock.setSpeed(0.1);
    expect(clock.simTimeS).toBe(timeBefore);
    clock.resume();
    const resumedAt = clock.simTimeS;
    clock.advance(0.1, 0.1);
    // 0.1 s wall at 0.1× is 0.01 s sim, consumed in whole 1/240 s steps.
    expect(clock.simTimeS - resumedAt).toBeGreaterThan(0.005);
    expect(clock.simTimeS - resumedAt).toBeLessThanOrEqual(0.01 + 1e-9);
    expect(clock.phaseAt().beat).toBe(before.beat);
  });

  test('catchUpCapDiscardsExcess', () => {
    const clock = createClock();
    expect(MAX_CATCH_UP_S).toBe(0.1);
    const consumed = clock.advance(10, 1);
    expect(consumed).toBeCloseTo(0.1, 9);
    expect(clock.simTimeS).toBeCloseTo(0.1, 9);
    // Excess was discarded, not banked: the next small frame adds only itself.
    const second = clock.advance(1 / 240, 1);
    expect(second).toBeCloseTo(1 / 240, 12);
    expect(clock.simTimeS).toBeCloseTo(0.1 + 1 / 240, 9);
  });

  test('advanceConsumesWholeFixedSteps', () => {
    const clock = createClock();
    // Less than one 1/240 s step: nothing consumed yet, remainder carried.
    expect(clock.advance(0.001, 1)).toBe(0);
    expect(clock.simTimeS).toBe(0);
    const consumed = clock.advance(0.01, 1);
    // 0.011 s total -> two whole steps banked into sim time.
    expect(consumed).toBeCloseTo(2 / 240, 12);
    expect(clock.simTimeS).toBeCloseTo(2 / 240, 12);
    expect(phaseAt(clock.simTimeS).beat).toBe(0);
  });

  test('hiddenTabPausesAndNeverAutoResumes', () => {
    const clock = createClock();
    advanceSim(clock, BEAT_S * 0.5);
    clock.setHidden(true);
    expect(clock.hiddenPaused).toBe(true);
    expect(clock.paused).toBe(true);
    const frozen = clock.simTimeS;
    expect(clock.advance(0.1, 1)).toBe(0);
    expect(clock.simTimeS).toBe(frozen);
    // Becoming visible again does not resume by itself.
    clock.setHidden(false);
    expect(clock.hiddenPaused).toBe(false);
    expect(clock.paused).toBe(true);
    expect(clock.advance(0.1, 1)).toBe(0);
    clock.resume();
    expect(clock.paused).toBe(false);
    advanceSim(clock, BEAT_S * 0.5);
    expect(clock.beatCount).toBe(1);
  });

  test('invalidSpeedAndDtRejected', () => {
    const clock = createClock();
    expect(() => clock.setSpeed(0)).toThrow(RangeError);
    expect(() => clock.setSpeed(-1)).toThrow(RangeError);
    expect(() => clock.setSpeed(Number.NaN)).toThrow(RangeError);
    expect(clock.advance(-1, 1)).toBe(0);
    expect(clock.simTimeS).toBe(0);
  });
});
