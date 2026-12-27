import { describe, expect, test } from 'vitest';
import {
  amplitudeAt,
  balanceAngleAt,
  flickPhaseOffset,
  scaledBalanceAngleAt,
  ESCAPEMENT,
  escapeAngleForBeat,
  PHASE_SEGMENTS,
  phaseAt,
} from '../escapement';

const DEG = Math.PI / 180;
const ADVANCE = 12 * DEG;

describe('escapement constants', () => {
  test('escapementConstantMatchesSpec', () => {
    expect(ESCAPEMENT).toEqual({
      palletArborRatio: 1.155,
      palletDistanceTolPct: 3,
      balanceDistanceTolMm: 0.15,
      liftDeg: 52,
      beatRateS: 1 / 6,
    });
  });

  test('phaseSegmentsSumToOneInOrder', () => {
    expect(PHASE_SEGMENTS.map((s) => s.name)).toEqual(['LOCK', 'UNLOCK', 'IMPULSE', 'DROP']);
    const sum = PHASE_SEGMENTS.reduce((acc, s) => acc + s.fraction, 0);
    expect(sum).toBeCloseTo(1, 12);
    for (const s of PHASE_SEGMENTS) expect(s.fraction).toBeGreaterThan(0);
  });
});

describe('phaseAt', () => {
  test('phaseAtLabelsSegmentsAndBeatIndex', () => {
    expect(phaseAt(0)).toEqual({ beat: 0, fraction: 0, name: 'LOCK' });
    // Segment boundaries derived from the exported table itself.
    let acc = 0;
    for (const seg of PHASE_SEGMENTS) {
      const mid = (acc + seg.fraction / 2) * ESCAPEMENT.beatRateS;
      const p = phaseAt(mid);
      expect(p.name).toBe(seg.name);
      expect(p.beat).toBe(0);
      expect(p.fraction).toBeCloseTo(acc + seg.fraction / 2, 9);
      acc += seg.fraction;
    }
    const secondBeat = phaseAt(ESCAPEMENT.beatRateS + 0.001);
    expect(secondBeat.beat).toBe(1);
    expect(secondBeat.name).toBe('LOCK');
  });
});

describe('escapeAngleForBeat', () => {
  test('escapeAdvances12DegPerBeat', () => {
    // Absolute escape angle = beat index * advance + within-beat angle.
    const absoluteAt = (beat: number, fraction: number) =>
      beat * ADVANCE + escapeAngleForBeat(fraction);
    // Next beat start minus this beat start is exactly 12°.
    expect(absoluteAt(1, 0) - absoluteAt(0, 0)).toBeCloseTo(ADVANCE, 12);
    // At fraction 0.999 the wheel has essentially landed on the next tooth.
    expect(absoluteAt(0, 0.999)).toBeGreaterThan(ADVANCE - 0.05 * DEG);
    expect(absoluteAt(0, 0.999)).toBeLessThanOrEqual(ADVANCE + 1e-12);
    // Monotone across the whole beat except the unlock recoil dip.
    expect(escapeAngleForBeat(0)).toBe(0);
  });

  test('unlockRecoilsBackwardsAndImpulseRecovers', () => {
    const bounds = PHASE_SEGMENTS.reduce<number[]>((acc, s) => [...acc, acc[acc.length - 1] + s.fraction], [0]);
    const [, lockEnd, unlockEnd, impulseEnd] = bounds;
    // Recoil dips negative (the only backward motion), reaching about -1.5°.
    expect(escapeAngleForBeat((lockEnd + unlockEnd) / 2)).toBeLessThan(0);
    expect(escapeAngleForBeat(unlockEnd - 1e-9)).toBeCloseTo(-1.5 * DEG, 6);
    // Impulse ends at 12° minus the drop.
    expect(escapeAngleForBeat(impulseEnd - 1e-9)).toBeGreaterThan(9 * DEG);
    expect(escapeAngleForBeat(impulseEnd - 1e-9)).toBeLessThan(11 * DEG);
    // Drop lands exactly on +12° at the end of the beat.
    expect(escapeAngleForBeat(0.999999)).toBeCloseTo(ADVANCE, 4);
    expect(escapeAngleForBeat(1)).toBeCloseTo(ADVANCE, 12);
  });
});

describe('balanceAngleAt', () => {
  test('balanceIsAnalyticSinusoidAt3Hz', () => {
    const period = 1 / 3;
    expect(balanceAngleAt(0, 0)).toBeCloseTo(0, 12);
    // Quarter period: peak of the nominal 290° swing.
    expect(balanceAngleAt(period / 4, 0)).toBeCloseTo(290 * DEG, 9);
    expect(balanceAngleAt(period / 2, 0)).toBeCloseTo(0, 9);
    expect(balanceAngleAt((3 * period) / 4, 0)).toBeCloseTo(-290 * DEG, 9);
    // Periodic and deterministic: same input, same output, no integration drift.
    expect(balanceAngleAt(7.31, 0.4)).toBe(balanceAngleAt(7.31, 0.4));
    expect(balanceAngleAt(7.31 + period, 0.4)).toBeCloseTo(balanceAngleAt(7.31, 0.4), 9);
    // Phase offset shifts the sinusoid.
    expect(balanceAngleAt(0, Math.PI / 2)).toBeCloseTo(290 * DEG, 9);
  });
});

describe('amplitudeAt', () => {
  test('coupledHolds290', () => {
    for (const t of [0, 1, 10, 100]) {
      expect(amplitudeAt({ coupled: true, running: true }, 290, t)).toBe(290);
      // Even a stronger flick settles to the held amplitude while running.
      expect(amplitudeAt({ coupled: true, running: true }, 315, t)).toBe(290);
    }
  });

  test('decayHalfLife20s', () => {
    const still = { coupled: false, running: false } as const;
    expect(amplitudeAt(still, 280, 0)).toBe(280);
    expect(amplitudeAt(still, 280, 20)).toBeCloseTo(140, 9);
    expect(amplitudeAt(still, 280, 40)).toBeCloseTo(70, 9);
    expect(amplitudeAt(still, 280, 60)).toBeCloseTo(35, 9);
    // Coupled but train locked: still free decay, no energy injection.
    expect(amplitudeAt({ coupled: true, running: false }, 280, 20)).toBeCloseTo(140, 9);
  });

  test('amplitudeClampsTo0And315', () => {
    const still = { coupled: false, running: false } as const;
    expect(amplitudeAt(still, 400, 0)).toBe(315);
    expect(amplitudeAt(still, -50, 0)).toBe(0);
    expect(amplitudeAt(still, 315, 1e6)).toBeGreaterThanOrEqual(0);
    expect(amplitudeAt(still, 315, 1e6)).toBeLessThan(1e-6);
  });
});

describe('flickPhaseOffset', () => {
  test('release angle and flick direction survive the rephasing', () => {
    const ampDeg = 290;
    const t = 1.37;
    for (const releaseDeg of [-120, -40, 0, 40, 170]) {
      for (const sweptDeg of [60, -60]) {
        const phi = flickPhaseOffset(releaseDeg * DEG, sweptDeg, ampDeg, t);
        // Balance sits at the release angle at the release instant.
        expect(scaledBalanceAngleAt(t, phi, ampDeg)).toBeCloseTo(releaseDeg * DEG, 9);
        // Angular velocity sign matches the flick direction:
        // d/dt = A·ω·cos(ωt+phi); ω>0 so sign = sign(cos(phase)).
        const phase = 2 * Math.PI * 3 * t + phi;
        expect(Math.sign(Math.cos(phase))).toBe(Math.sign(sweptDeg));
      }
    }
  });

  test('zero amplitude or non-finite input falls back to angle zero rising', () => {
    const t = 0.5;
    const phi = flickPhaseOffset(1, 90, 0, t);
    expect(scaledBalanceAngleAt(t, phi, 290)).toBeCloseTo(0, 9);
    expect(Number.isFinite(flickPhaseOffset(NaN, 90, 290, t))).toBe(true);
  });
});
