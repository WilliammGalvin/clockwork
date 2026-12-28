/**
 * Escapement phase kinematics and the amplitude model (pure TS, no DOM).
 *
 * The beat cycle is kinematics, not contact physics: escape-wheel angle is a
 * function of the fraction through the current beat, and the balance angle is
 * an analytic sinusoid of sim time. A beat lasts 1/6 s (21,600 vph, 3 Hz,
 * 6 beats/s); the escape wheel advances half a tooth (12° of its 15 teeth)
 * per beat. The tick sound fires when DROP completes — exactly at the beat
 * boundary — never at impulse start.
 */

export const ESCAPEMENT = {
  palletArborRatio: 1.155,
  palletDistanceTolPct: 3,
  balanceDistanceTolMm: 0.15,
  liftDeg: 52,
  beatRateS: 1 / 6,
} as const;

export type PhaseName = 'LOCK' | 'UNLOCK' | 'IMPULSE' | 'DROP';

/**
 * Builder constants for the per-beat staging. Fractions sum to 1. Order
 * within a beat: dwell locked, unlock with draw recoil, shared impulse,
 * drop onto the opposite stone (the tick).
 */
export const PHASE_SEGMENTS: readonly { name: PhaseName; fraction: number }[] = [
  { name: 'LOCK', fraction: 0.4 },
  { name: 'UNLOCK', fraction: 0.15 },
  { name: 'IMPULSE', fraction: 0.35 },
  { name: 'DROP', fraction: 0.1 },
] as const;

/** Cumulative start fraction of each segment, keyed by phase name. */
const SEGMENT_START: Record<PhaseName, number> = (() => {
  const starts = {} as Record<PhaseName, number>;
  let acc = 0;
  for (const seg of PHASE_SEGMENTS) {
    starts[seg.name] = acc;
    acc += seg.fraction;
  }
  return starts;
})();

/** Escape-wheel advance per beat: half of one 15-tooth pitch = 12°, in radians. */
export const ESCAPE_ADVANCE_RAD = (12 * Math.PI) / 180;
/** Draw recoil during UNLOCK, in radians (≈1.5° backwards — the only
 * backwards motion in the machine). */
const RECOIL_RAD = (1.5 * Math.PI) / 180;
/** Distance the wheel falls free during DROP, in radians (1.5°). */
const DROP_RAD = (1.5 * Math.PI) / 180;
/** Coupled-running amplitude held by the escapement, in degrees. */
export const COUPLED_AMPLITUDE_DEG = 290;
/** Amplitude decay half-life in sim seconds when not driven. */
export const AMPLITUDE_HALF_LIFE_S = 20;
/** Hard amplitude clamp, in degrees. */
export const MAX_AMPLITUDE_DEG = 315;
/** Balance frequency: 3 Hz (21,600 vph). */
export const BALANCE_FREQ_HZ = 3;

const DEG_TO_RAD = Math.PI / 180;

export interface PhaseInfo {
  beat: number;
  fraction: number;
  name: PhaseName;
}

/** Phase of the beat containing `simTimeS`. */
export function phaseAt(simTimeS: number): PhaseInfo {
  const beatFloat = simTimeS / ESCAPEMENT.beatRateS;
  const beat = Math.floor(beatFloat);
  const fraction = beatFloat - beat;
  for (const seg of PHASE_SEGMENTS) {
    const start = SEGMENT_START[seg.name];
    if (fraction < start + seg.fraction || seg === PHASE_SEGMENTS[PHASE_SEGMENTS.length - 1]) {
      return { beat, fraction, name: seg.name };
    }
  }
  // Unreachable: segments sum to 1 and the last branch always returns.
  return { beat, fraction, name: 'DROP' };
}

function smoothstep(p: number): number {
  return p * p * (3 - 2 * p);
}

/**
 * Escape-wheel angle within a beat, in radians relative to the beat start.
 * LOCK dwell at 0 → UNLOCK recoil to −1.5° → IMPULSE to 12°−drop → DROP
 * landing exactly on +12°. Accepts fraction 1 (returns the full advance).
 */
export function escapeAngleForBeat(fraction: number): number {
  if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1) {
    throw new RangeError(`fraction must be within [0, 1], got ${fraction}`);
  }
  if (fraction === 1) return ESCAPE_ADVANCE_RAD;

  const lockEnd = SEGMENT_START.UNLOCK;
  const unlockEnd = SEGMENT_START.IMPULSE;
  const impulseEnd = SEGMENT_START.DROP;

  if (fraction < lockEnd) {
    return 0;
  }
  if (fraction < unlockEnd) {
    const p = (fraction - lockEnd) / PHASE_SEGMENTS[1].fraction;
    return -RECOIL_RAD * smoothstep(p);
  }
  if (fraction < impulseEnd) {
    const p = (fraction - unlockEnd) / PHASE_SEGMENTS[2].fraction;
    const from = -RECOIL_RAD;
    const to = ESCAPE_ADVANCE_RAD - DROP_RAD;
    return from + (to - from) * smoothstep(p);
  }
  const p = (fraction - impulseEnd) / PHASE_SEGMENTS[3].fraction;
  const from = ESCAPE_ADVANCE_RAD - DROP_RAD;
  // Free-fall ease-in: slow at release, landing at full advance at p = 1.
  return from + DROP_RAD * (p * p);
}

/**
 * Balance angle in radians at sim time `simTimeS`, as an analytic sinusoid
 * (never dt-integrated): peak amplitude is the nominal coupled-running
 * 290° from equilibrium. Callers rendering a decaying/flicked balance scale
 * by `amplitudeDeg / COUPLED_AMPLITUDE_DEG` — see `scaledBalanceAngleAt`.
 */
export function balanceAngleAt(simTimeS: number, phaseOffset: number): number {
  return (
    COUPLED_AMPLITUDE_DEG * DEG_TO_RAD *
    Math.sin(2 * Math.PI * BALANCE_FREQ_HZ * simTimeS + phaseOffset)
  );
}

/**
 * Phase offset that puts the balance at `releaseAngleRad` at
 * `simTimeS` with angular velocity in the flick's direction
 * (`sweptDeg` sign). The balance angle is A·sin(ωt+φ): θ=asin(angle/A)
 * sits in the rising half (cos θ>0) for a counter-clockwise flick and
 * the falling half (π−θ) for a clockwise one. Degenerate inputs fall
 * back to angle zero rising (φ=−ωt).
 */
export function flickPhaseOffset(
  releaseAngleRad: number,
  sweptDeg: number,
  amplitudeDeg: number,
  simTimeS: number,
): number {
  const omega = 2 * Math.PI * BALANCE_FREQ_HZ;
  const t = Number.isFinite(simTimeS) ? simTimeS : 0;
  const ampRad =
    Number.isFinite(amplitudeDeg) && amplitudeDeg > 0
      ? Math.min(MAX_AMPLITUDE_DEG, amplitudeDeg) * DEG_TO_RAD
      : 0;
  if (
    ampRad <= 0 ||
    !Number.isFinite(releaseAngleRad) ||
    !Number.isFinite(sweptDeg)
  ) {
    return -omega * t;
  }
  const clamped = Math.max(-ampRad, Math.min(ampRad, releaseAngleRad));
  let theta = Math.asin(Math.max(-1, Math.min(1, clamped / ampRad)));
  if (sweptDeg < 0) theta = Math.PI - theta;
  return theta - omega * t;
}

/** Balance angle at a live amplitude (degrees, peak from equilibrium). */
export function scaledBalanceAngleAt(
  simTimeS: number,
  phaseOffset: number,
  amplitudeDeg: number,
): number {
  const clamped = Math.min(MAX_AMPLITUDE_DEG, Math.max(0, amplitudeDeg));
  return (
    clamped * DEG_TO_RAD *
    Math.sin(2 * Math.PI * BALANCE_FREQ_HZ * simTimeS + phaseOffset)
  );
}

/**
 * Live balance amplitude in degrees (peak from equilibrium, one side).
 * Coupled-and-running holds 290° (energy injected at impulse); in every
 * other state — uncoupled, or coupled with the train locked — the swing
 * decays exponentially with a 20 s sim-time half-life from the flick
 * amplitude. Always clamped to [0°, 315°].
 */
export function amplitudeAt(
  state: { coupled: boolean; running: boolean },
  flickAmpDeg: number,
  tSinceFlickS: number,
): number {
  if (state.coupled && state.running) {
    return COUPLED_AMPLITUDE_DEG;
  }
  const start = Math.min(MAX_AMPLITUDE_DEG, Math.max(0, flickAmpDeg));
  const t = Math.max(0, tSinceFlickS);
  const decayed = start * Math.pow(0.5, t / AMPLITUDE_HALF_LIFE_S);
  return Math.min(MAX_AMPLITUDE_DEG, Math.max(0, decayed));
}
