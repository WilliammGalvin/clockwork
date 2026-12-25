/**
 * Headless determinism harness (test-only, not shipped in the sim bundle).
 *
 * Fast-forwards a build by a fixed amount of sim time through the pure core
 * APIs only: the fixed-step clock (seeded identically on every call) plus
 * `chainState`/`solveTrain` ratios and the escapement phase curves. Angles
 * are analytic functions of the clock's step count — beat index × 12° plus
 * the within-beat curve — never accumulated per-step floats, so two runs of
 * the same build agree exactly.
 *
 * A build only beats when its chain is eligible (coupled, powered and
 * solver-running). Ineligible builds credit no beats and their shafts keep
 * their initial angles; `finalPhase` still reports the seeded clock's phase
 * fraction at the requested sim time.
 */
import { FIXED_STEP_S, MAX_CATCH_UP_S, createClock } from '../clock';
import {
  ESCAPE_ADVANCE_RAD,
  balanceAngleAt,
  escapeAngleForBeat,
} from '../escapement';
import { chainState } from '../session';
import type { Instance } from '../types';

export interface HeadlessResult {
  beatCount: number;
  finalPhase: number;
  shaftAngles: Map<string, number>;
}

export function runHeadless(
  build: Instance[],
  simSeconds: number,
  speedMult: number,
): HeadlessResult {
  if (!Number.isFinite(simSeconds) || simSeconds < 0) {
    throw new RangeError(`simSeconds must be finite and >= 0, got ${simSeconds}`);
  }
  if (!Number.isFinite(speedMult) || speedMult <= 0) {
    throw new RangeError(`speed multiplier must be positive and finite, got ${speedMult}`);
  }

  const instances = build.map((i) => ({ ...i }));
  const chain = chainState(instances);

  const clock = createClock();
  clock.setSpeed(speedMult);
  // Seed by whole fixed steps: group the largest whole number of steps whose
  // wall time fits the catch-up cap (24 at REAL, 8 at SLOW, 2 at STUDY), so
  // the accumulator never straddles a step boundary on float dust and the
  // same simSeconds lands on the same step count at every preset.
  const totalSteps = Math.round(simSeconds / FIXED_STEP_S);
  const stepsPerCall = Math.floor((MAX_CATCH_UP_S * speedMult) / FIXED_STEP_S + 1e-9);
  if (stepsPerCall >= 1) {
    let done = 0;
    while (done < totalSteps) {
      const n = Math.min(stepsPerCall, totalSteps - done);
      clock.advance((n * FIXED_STEP_S) / speedMult, speedMult);
      done += n;
    }
  } else {
    // Exotic sub-preset speeds: one step's wall time exceeds the cap, so
    // feed cap-sized wall chunks and let the accumulator carry remainders.
    let remainingWallS = simSeconds / speedMult;
    while (remainingWallS > 1e-12) {
      const chunk = Math.min(MAX_CATCH_UP_S, remainingWallS);
      clock.advance(chunk, speedMult);
      remainingWallS -= chunk;
    }
  }

  const phase = clock.phaseAt();
  const shaftAngles = new Map<string, number>();
  if (!chain.eligible || chain.escapeId === undefined) {
    for (const inst of instances) shaftAngles.set(inst.id, inst.shaftAngle);
    return { beatCount: 0, finalPhase: phase.fraction, shaftAngles };
  }

  const escapeTotalRad =
    clock.beatCount * ESCAPE_ADVANCE_RAD + escapeAngleForBeat(phase.fraction);
  const balanceRad = balanceAngleAt(clock.simTimeS, 0);

  for (const inst of instances) {
    const state = chain.solve.shafts.get(inst.id);
    let angle = inst.shaftAngle;
    if (state?.state === 'running' && state.ratioToEscape) {
      angle += escapeTotalRad * (state.ratioToEscape.num / state.ratioToEscape.den);
    } else if (inst.slug === 'balance-wheel') {
      angle += balanceRad;
    }
    shaftAngles.set(inst.id, angle);
  }

  return { beatCount: clock.beatCount, finalPhase: phase.fraction, shaftAngles };
}
