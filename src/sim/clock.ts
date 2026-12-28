/**
 * Fixed-step simulation clock (pure TS, no DOM).
 *
 * Wall time is converted to sim time by a speed multiplier (presets only in
 * the UI: STUDY 0.1× / SLOW ⅓× / REAL 1×) and consumed in fixed 1/240 s
 * sim steps. At most 100 ms of wall time is caught up per frame; excess is
 * discarded, never banked. A tick event (see `onTick` / `drainTicks`) fires
 * exactly when a step crosses a beat boundary — the moment DROP completes —
 * so pausing mid-beat and resuming can never skip or double a tick.
 * Hiding the tab auto-pauses and never auto-resumes.
 */
import { ESCAPEMENT, phaseAt, type PhaseInfo } from './escapement';

/** Fixed sim step, in seconds (240 steps per sim second; 40 per beat). */
export const FIXED_STEP_S = 1 / 240;
/** Maximum wall time caught up per advance call, in seconds. */
export const MAX_CATCH_UP_S = 0.1;
/** Fixed steps per beat: (1/6 s) / (1/240 s) = 40, exactly. */
const STEPS_PER_BEAT = Math.round(ESCAPEMENT.beatRateS / FIXED_STEP_S);

export interface SimClock {
  /** Sim seconds consumed so far. */
  readonly simTimeS: number;
  /** Current speed multiplier. */
  readonly speed: number;
  /** True while paused (including the hidden-tab auto-pause). */
  readonly paused: boolean;
  /** True while the hidden-tab auto-pause is in effect. */
  readonly hiddenPaused: boolean;
  /** Beats landed so far (DROP completions). */
  readonly beatCount: number;
  /**
   * Called synchronously for each beat landing during `advance`, with the
   * 1-based beat number. This is the tick/tock trigger point: it fires at
   * landing, not at impulse start.
   */
  onTick: ((beat: number) => void) | null;
  /**
   * Consume up to `wallDtS` of wall time at `speed` (defaults to the
   * clock's current speed; an explicit speed also sets it). Returns the
   * sim-seconds actually consumed — whole fixed steps only, capped at
   * 100 ms of wall time. While paused, consumes nothing.
   */
  advance(wallDtS: number, speed?: number): number;
  pause(): void;
  resume(): void;
  /** Change the rate only; sim time and phase fraction are preserved. */
  setSpeed(mult: number): void;
  /**
   * Tab visibility: hiding pauses (and flags `hiddenPaused`); showing
   * again never auto-resumes — an explicit `resume()` is required.
   */
  setHidden(hidden: boolean): void;
  /** Current beat phase at the frozen sim time. */
  phaseAt(): PhaseInfo;
  /** Beat numbers landed since the last drain (or creation). */
  drainTicks(): number[];
}

function assertValidSpeed(mult: number): void {
  if (!Number.isFinite(mult) || mult <= 0) {
    throw new RangeError(`speed multiplier must be positive and finite, got ${mult}`);
  }
}

class FixedStepClock implements SimClock {
  onTick: ((beat: number) => void) | null = null;

  #stepCount = 0;
  #speed = 0.1; // First Play defaults to STUDY; the UI drives this via advance/setSpeed.
  #paused = false;
  #hiddenPaused = false;
  #accumulatorS = 0;
  #pendingTicks: number[] = [];

  get simTimeS(): number {
    return this.#stepCount * FIXED_STEP_S;
  }

  get speed(): number {
    return this.#speed;
  }

  get paused(): boolean {
    return this.#paused;
  }

  get hiddenPaused(): boolean {
    return this.#hiddenPaused;
  }

  get beatCount(): number {
    return Math.floor(this.#stepCount / STEPS_PER_BEAT);
  }

  advance(wallDtS: number, speed?: number): number {
    if (speed !== undefined) {
      assertValidSpeed(speed);
      this.#speed = speed;
    }
    if (this.#paused || !Number.isFinite(wallDtS) || wallDtS <= 0) {
      return 0;
    }
    const cappedWallS = Math.min(wallDtS, MAX_CATCH_UP_S);
    this.#accumulatorS += cappedWallS * this.#speed;

    const steps = Math.floor(this.#accumulatorS / FIXED_STEP_S + 1e-9);
    if (steps <= 0) return 0;
    this.#accumulatorS -= steps * FIXED_STEP_S;
    // Guard against float dust turning a whole step into a negative remainder.
    if (this.#accumulatorS < 0 && this.#accumulatorS > -1e-12) this.#accumulatorS = 0;

    for (let i = 0; i < steps; i++) {
      this.#stepCount += 1;
      if (this.#stepCount % STEPS_PER_BEAT === 0) {
        const beat = this.#stepCount / STEPS_PER_BEAT;
        this.#pendingTicks.push(beat);
        this.onTick?.(beat);
      }
    }
    return steps * FIXED_STEP_S;
  }

  pause(): void {
    this.#paused = true;
  }

  resume(): void {
    this.#paused = false;
    this.#hiddenPaused = false;
  }

  setSpeed(mult: number): void {
    assertValidSpeed(mult);
    // Rate only: step count, accumulator and phase fraction are untouched,
    // so a paused clock shows the new speed on resume with no phase jump.
    this.#speed = mult;
  }

  setHidden(hidden: boolean): void {
    if (hidden) {
      this.#hiddenPaused = true;
      this.#paused = true;
    } else {
      // Never auto-resume: the pause stays until an explicit resume().
      this.#hiddenPaused = false;
    }
  }

  phaseAt(): PhaseInfo {
    return phaseAt(this.simTimeS);
  }

  drainTicks(): number[] {
    const ticks = this.#pendingTicks;
    this.#pendingTicks = [];
    return ticks;
  }
}

export function createClock(): SimClock {
  return new FixedStepClock();
}
