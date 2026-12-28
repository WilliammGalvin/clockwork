/**
 * Generated WebAudio sounds (no assets): mesh-snap click, tick/tock at
 * drop-to-lock landing (alternate, gain speed-scaled), lock thunk, one
 * soft first-beat chime. A single AudioContext is created lazily — only
 * on the first sound played after a user gesture (the first Play press,
 * via unlockAudio). Master mute is in-memory only (no localStorage v1).
 */

export interface AudioParamLike {
  value: number;
  setValueAtTime(value: number, startTime: number): void;
  exponentialRampToValueAtTime(value: number, endTime: number): void;
}

export interface OscillatorLike {
  type: string;
  frequency: AudioParamLike;
  connect(node: unknown): void;
  start(when?: number): void;
  stop(when?: number): void;
}

export interface GainLike {
  gain: AudioParamLike;
  connect(node: unknown): void;
}

export interface AudioContextLike {
  currentTime: number;
  destination: unknown;
  resume(): Promise<void> | void;
  close?(): Promise<void> | void;
  createOscillator(): OscillatorLike;
  createGain(): GainLike;
}

type AudioContextFactory = () => AudioContextLike;

let context: AudioContextLike | undefined;
let gestureUnlocked = false;
let muted = false;
let factoryOverride: AudioContextFactory | undefined;

function defaultFactory(): AudioContextLike | undefined {
  const ctor =
    (globalThis as { AudioContext?: new () => AudioContextLike }).AudioContext ??
    (globalThis as { webkitAudioContext?: new () => AudioContextLike })
      .webkitAudioContext;
  return ctor ? new ctor() : undefined;
}

function ensureContext(): AudioContextLike | undefined {
  if (!gestureUnlocked) return undefined;
  if (!context) {
    context = factoryOverride ? factoryOverride() : defaultFactory();
  }
  if (context) void context.resume();
  return context;
}

/** Called on the first Play gesture. Creates nothing by itself. */
export function unlockAudio(): void {
  gestureUnlocked = true;
  if (context) void context.resume();
}

/**
 * Close the shared context and clear the gesture flag, so no new sound
 * is created until the next Play gesture. Called when the last
 * sound-enabled simulator mount is destroyed (Phase 1 lifecycle fix:
 * previously the context leaked for the page's lifetime).
 */
export function disposeAudio(): void {
  const ctx = context;
  context = undefined;
  gestureUnlocked = false;
  if (ctx) void ctx.close?.();
}

export function setMuted(value: boolean): void {
  muted = value;
}

export function isMuted(): boolean {
  return muted;
}

/** Test hook: inject a mock AudioContext factory. */
export function setAudioContextFactoryForTests(
  factory: AudioContextFactory | null,
): void {
  factoryOverride = factory ?? undefined;
  context = undefined;
}

export function resetAudioForTests(): void {
  context = undefined;
  gestureUnlocked = false;
  muted = false;
  factoryOverride = undefined;
}

function blip(
  freqStart: number,
  freqEnd: number,
  durationS: number,
  peakGain: number,
  type = 'square',
): void {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), t + durationS);
  gain.gain.setValueAtTime(peakGain, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + durationS);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + durationS + 0.02);
}

export function playMeshClick(): void {
  blip(1900, 900, 0.06, 0.12);
}

export function playTick(alt: boolean, gain: number): void {
  const g = Math.max(0, Math.min(1, gain)) * 0.18;
  if (alt) blip(2400, 1400, 0.045, g);
  else blip(2000, 1100, 0.045, g);
}

export function playLockThunk(): void {
  blip(180, 60, 0.16, 0.25, 'sine');
}

export function playFirstBeatChime(): void {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  [880, 1318.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = t + i * 0.14;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.55);
  });
}
