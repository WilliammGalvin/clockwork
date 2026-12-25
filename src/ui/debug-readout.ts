/**
 * Dev/preview-only `?debug=1` readout (frame-time p95, beat count,
 * part count). The readout element is created only when
 * DEBUG_BUILD_ENABLED is statically true, so production builds strip
 * it entirely (asserted by the build-output grep test).
 */

export const DEBUG_READOUT_ATTR = 'data-sim-debug-readout';

/**
 * Build-time gate: true in dev-server builds and in builds produced
 * with preview mode; false in production builds. Vite statically
 * replaces DEV and MODE, so the false branch is eliminated from
 * `astro build` output.
 */
export const DEBUG_BUILD_ENABLED: boolean = Boolean(
  import.meta.env.DEV || import.meta.env.MODE === 'preview',
);

export interface DebugEnv {
  dev?: boolean;
  preview?: boolean;
}

export function hasDebugFlag(search: string): boolean {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  return params.get('debug') === '1';
}

/** Enabled only with `?debug=1` in a dev or preview build. */
export function isDebugReadoutEnabled(
  search: string,
  env: DebugEnv = { dev: false, preview: false },
): boolean {
  return hasDebugFlag(search) && Boolean(env.dev || env.preview);
}

/** 95th-percentile frame time in ms over finite, non-negative samples. */
export function frameTimeP95Ms(samples: readonly number[]): number {
  const tidy = samples.filter((s) => Number.isFinite(s) && s >= 0).sort((a, b) => a - b);
  if (tidy.length === 0) return 0;
  const index = Math.max(0, Math.ceil(tidy.length * 0.95) - 1);
  return tidy[Math.min(index, tidy.length - 1)];
}

export interface DebugReadoutValues {
  frameP95Ms: number;
  beatCount: number;
  partCount: number;
}

/** Sentence-case readout text, e.g. "Frame p95 12.3 ms · Beat 142 · Parts 9". */
export function formatDebugReadout(values: DebugReadoutValues): string {
  const p95 = Number.isFinite(values.frameP95Ms) ? values.frameP95Ms.toFixed(1) : '0.0';
  return `Frame p95 ${p95} ms · Beat ${Math.max(0, Math.floor(values.beatCount))} · Parts ${Math.max(0, Math.floor(values.partCount))}`;
}
