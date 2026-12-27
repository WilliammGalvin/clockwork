import { describe, expect, test } from 'vitest';
import { EXAMPLE_TRAIN } from '../../data/parts';
import { createMotionState, advanceMotion, componentRatios, strainOffsetRad } from '../motion';
import { chainState } from '../session';
import type { Instance } from '../types';

function trainInstances(): Instance[] {
  return EXAMPLE_TRAIN.map((p) => ({
    id: `${p.slug}-1`,
    slug: p.slug,
    x: p.x,
    y: p.y,
    shaftAngle: 0,
  }));
}

describe('advanceMotion (running)', () => {
  test('telescopes: partitioned steps equal one step, angle = escapeTotal × ratio', () => {
    const train = trainInstances();
    const chain = chainState(train);
    expect(chain.eligible).toBe(true);

    const a = createMotionState();
    for (const t of [0.3, 0.9, 1.7]) advanceMotion(a, train, chain, t, 0.1);
    const b = createMotionState();
    advanceMotion(b, train, chain, 1.7, 0.1);

    // First advance from null prev is 0, so the partitioned run sees
    // deltas 0.6 + 0.8 = 1.4 while the single step sees 0. Seed both
    // at 0 first so the comparison is like-for-like.
    const a2 = createMotionState();
    advanceMotion(a2, train, chain, 0, 0);
    for (const t of [0.3, 0.9, 1.7]) advanceMotion(a2, train, chain, t, 0.1);
    const b2 = createMotionState();
    advanceMotion(b2, train, chain, 0, 0);
    advanceMotion(b2, train, chain, 1.7, 0.1);

    expect(a2.angles.get('escape-wheel-1')).toBeCloseTo(1.7, 12);
    expect(a2.angles.get('escape-wheel-1')).toBeCloseTo(b2.angles.get('escape-wheel-1')!, 12);
    // Barrel ratio to escape is 1/5040 (5 s vs 7 h canonical periods).
    expect(a2.angles.get('mainspring-barrel-1')).toBeCloseTo(1.7 / 5040, 9);
    expect(a.angles.get('escape-wheel-1')).toBeCloseTo(1.4, 12);
  });

  test('re-mesh continuity: breaking the chain freezes wheels instead of snapping them', () => {
    const train = trainInstances();
    const state = createMotionState();
    advanceMotion(state, train, chainState(train), 0, 0);
    advanceMotion(state, train, chainState(train), 2.0, 0.1);
    const before = state.angles.get('centre-wheel-1')!;
    expect(before).not.toBe(0);

    // Remove the pallet fork: chain no longer eligible; the powered
    // train is ungated, so the centre spins down from its accumulated
    // angle instead of snapping back to its stored shaftAngle.
    const broken = train.filter((i) => i.slug !== 'pallet-fork');
    advanceMotion(state, broken, chainState(broken), 3.0, 0.1);
    const ungated = state.angles.get('centre-wheel-1')!;
    expect(ungated).not.toBe(0);
    expect(Math.abs(ungated - before)).toBeLessThan(0.01);

    // Re-mesh: motion resumes from the accumulated angle, no jump.
    advanceMotion(state, train, chainState(train), 3.1, 0.016);
    const after = state.angles.get('centre-wheel-1')!;
    expect(Math.abs(after - ungated)).toBeLessThan(0.01);
  });
});

describe('advanceMotion (powered-ungated spin-down)', () => {
  test('spins initially, decays, and stalls', () => {
    // Barrel→fourth train with escape mesh present but fork/balance
    // absent: solver marks the barrel component ungated.
    const train = trainInstances().filter(
      (i) => i.slug !== 'pallet-fork' && i.slug !== 'balance-wheel',
    );
    const chain = chainState(train);
    expect(chain.solve.shafts.get('fourth-wheel-1')?.state).toBe('ungated');

    const state = createMotionState();
    let escape = 0;
    advanceMotion(state, train, chain, escape, 0);
    const speeds: number[] = [];
    let prevFourth = state.angles.get('fourth-wheel-1')!;
    for (let step = 0; step < 60; step++) {
      escape += (2 * Math.PI) / 30; // escape wheel: 12° per beat, 5 s/turn
      advanceMotion(state, train, chainState(train), escape, 5 / 30);
      const cur = state.angles.get('fourth-wheel-1')!;
      speeds.push(Math.abs(cur - prevFourth));
      prevFourth = cur;
    }
    const firstHalfSecond = speeds.slice(0, 3).reduce((s, v) => s + v, 0);
    const lastTwoSeconds = speeds.slice(-12).reduce((s, v) => s + v, 0);
    expect(firstHalfSecond).toBeGreaterThan(0);
    expect(lastTwoSeconds).toBeLessThan(firstHalfSecond * 0.2);
    expect(state.angles.get('fourth-wheel-1')).not.toBe(0);
  });
});

describe('advanceMotion (ungated scope: B4 only)', () => {
  test('B3: barrel train with no escape wheel holds still (strain only, never spins)', () => {
    const train = trainInstances().filter(
      (i) => !['escape-wheel', 'pallet-fork', 'balance-wheel'].includes(i.slug),
    );
    const chain = chainState(train);
    expect(chain.solve.shafts.get('centre-wheel-1')?.state).toBe('ungated');
    const state = createMotionState();
    advanceMotion(state, train, chain, 0, 0);
    advanceMotion(state, train, chain, 5, 1);
    expect(state.angles.get('centre-wheel-1')).toBe(0);
    expect(state.angles.get('fourth-wheel-1')).toBe(0);
  });

  test('B5: fork engaged but balance absent holds at the pallets (no spin-down)', () => {
    const train = trainInstances().filter((i) => i.slug !== 'balance-wheel');
    const chain = chainState(train);
    const state = createMotionState();
    advanceMotion(state, train, chain, 0, 0);
    advanceMotion(state, train, chain, 5, 1);
    expect(state.angles.get('fourth-wheel-1')).toBe(0);
  });

  test('decreasing escape total (example-load clock reset) rebases instead of reversing wheels', () => {
    const train = trainInstances();
    const chain = chainState(train);
    const state = createMotionState();
    advanceMotion(state, train, chain, 0, 0);
    advanceMotion(state, train, chain, 2, 0.1);
    const before = state.angles.get('escape-wheel-1')!;
    advanceMotion(state, train, chain, 0.5, 0.1); // clock reset: total went backwards
    expect(state.angles.get('escape-wheel-1')).toBe(before);
  });
});

describe('advanceMotion (held-ungated strain)', () => {
  test('B3 shafts accumulate held time; strain is bounded, ramped, and zero at rest', () => {
    const train = trainInstances().filter(
      (i) => !['escape-wheel', 'pallet-fork', 'balance-wheel'].includes(i.slug),
    );
    const chain = chainState(train);
    const state = createMotionState();
    advanceMotion(state, train, chain, 0, 0);
    expect(state.heldElapsedS.get('centre-wheel-1') ?? 0).toBe(0);
    advanceMotion(state, train, chain, 1, 0.5);
    advanceMotion(state, train, chain, 2, 0.5);
    expect(state.heldElapsedS.get('centre-wheel-1')).toBeCloseTo(1, 9);

    expect(strainOffsetRad(0, 1.25)).toBe(0);
    // Bounded by the strain amplitude (< 0.5°) at every phase.
    for (let t = 0; t < 2; t += 0.05) {
      expect(Math.abs(strainOffsetRad(2, t))).toBeLessThanOrEqual(0.0088);
    }
    // Ramps in: early held time strains less than settled held time at
    // the same phase (sin(2π·2·0.125)=1 peak).
    expect(Math.abs(strainOffsetRad(0.05, 0.125))).toBeLessThan(
      Math.abs(strainOffsetRad(2, 0.125)),
    );
    // Frozen sim time freezes the shiver (paused mid-stain holds still).
    expect(strainOffsetRad(2, 0.3)).toBe(strainOffsetRad(2, 0.3));
  });

  test('running shafts clear held time', () => {
    const train = trainInstances();
    const state = createMotionState();
    advanceMotion(state, train, chainState(train), 0, 0);
    advanceMotion(state, train, chainState(train), 1, 0.5);
    expect(state.heldElapsedS.size).toBe(0);
  });
});

describe('advanceMotion (bookkeeping)', () => {
  test('seeds new instances at shaftAngle and prunes removed ones', () => {
    const train = trainInstances().map((i) =>
      i.slug === 'centre-wheel' ? { ...i, shaftAngle: 1.25 } : i,
    );
    const state = createMotionState();
    advanceMotion(state, train, chainState(train), 0, 0);
    expect(state.angles.get('centre-wheel-1')).toBe(1.25);

    const fewer = train.filter((i) => i.slug !== 'centre-wheel');
    advanceMotion(state, fewer, chainState(fewer), 0, 0);
    expect(state.angles.has('centre-wheel-1')).toBe(false);
  });

  test('negative dt is clamped; paused (dt=0, same escape) changes nothing', () => {
    const train = trainInstances();
    const state = createMotionState();
    advanceMotion(state, train, chainState(train), 0, 0);
    advanceMotion(state, train, chainState(train), 1, 0.1);
    const snap = new Map(state.angles);
    advanceMotion(state, train, chainState(train), 1, -5);
    for (const [id, v] of snap) expect(state.angles.get(id)).toBe(v);
  });
});

describe('componentRatios', () => {
  test('root-relative signed ratios match the canonical chain', () => {
    const ratios = componentRatios(trainInstances());
    // Root is the first instance (barrel). Centre pinion is driven at
    // -84/12 relative to the barrel great wheel.
    expect(ratios.get('mainspring-barrel-1')).toEqual({ num: 1, den: 1 });
    const centre = ratios.get('centre-wheel-1')!;
    expect(centre.num / centre.den).toBeCloseTo(-7, 12);
  });
});
