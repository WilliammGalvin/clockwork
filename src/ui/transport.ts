/**
 * Transport bar: Play/Pause (Space), speed presets only (STUDY 0.1× /
 * SLOW ⅓× / REAL 1× — no slider in v1; first Play defaults to STUDY),
 * a badge whose text always matches the multiplier, prominent mute,
 * Fit view, Help, Load example train, Go home. Labels transcribed from
 * copy doc §5; phase status lines from copy doc §6.4.
 */
import { isMuted, setMuted, unlockAudio } from './audio';
import { uiIcon } from './icons';

export type SpeedPresetId = 'study' | 'slow' | 'real';

export interface SpeedPreset {
  id: SpeedPresetId;
  multiplier: number;
  label: string;
  badge: string;
}

export const SPEED_PRESETS: SpeedPreset[] = [
  { id: 'study', multiplier: 0.1, label: 'Study speed', badge: 'Study speed · 10× slower' },
  { id: 'slow', multiplier: 1 / 3, label: 'Slow', badge: 'Slow · 3× slower' },
  { id: 'real', multiplier: 1, label: 'Real time', badge: 'Real time' },
];

export const DEFAULT_SPEED_PRESET: SpeedPresetId = 'study';

export function presetById(id: SpeedPresetId): SpeedPreset {
  return SPEED_PRESETS.find((p) => p.id === id) ?? SPEED_PRESETS[0];
}

export function badgeForPreset(id: SpeedPresetId): string {
  return presetById(id).badge;
}

const PHASE_WORDS: Record<string, string> = {
  LOCK: 'locked',
  UNLOCK: 'unlocking',
  IMPULSE: 'impulse',
  DROP: 'drop',
};

/** Paused-at-STUDY phase label (copy doc §6.4). Empty while playing. */
export function formatPhaseStatus(playing: boolean, phaseName?: string): string {
  if (playing) return '';
  const word = phaseName ? (PHASE_WORDS[phaseName] ?? phaseName.toLowerCase()) : undefined;
  return word ? `Paused: ${word}` : 'Paused';
}

/** Text tick equivalent that survives reduced-motion and mute. */
export function beatReadout(beat: number, phaseName?: string): string {
  const word = phaseName ? (PHASE_WORDS[phaseName] ?? phaseName.toLowerCase()) : undefined;
  return word ? `Beat ${beat} · ${word}` : `Beat ${beat}`;
}

export interface TransportState {
  playing: boolean;
  preset: SpeedPresetId;
  /** Beat/phase readout text, e.g. "Beat 142 · impulse". */
  statusText?: string;
}

export interface TransportHandle {
  destroy(): void;
  setState(state: Partial<TransportState>): void;
  state(): TransportState;
}

export type TransportVariant = 'full' | 'minimal';

export function mountTransport(
  playbackMount: HTMLElement,
  opts: TransportState & {
    onPlayPause?(playing: boolean): void;
    onPresetChange?(preset: SpeedPresetId): void;
    onToggleMute?(muted: boolean): void;
    onFit?(): void;
    onHelp?(): void;
    onLoadExample?(): void;
    /** 'minimal' (embeds): Play/Pause + presets + Fit only, no mute/help/example, no live region. */
    variant?: TransportVariant;
    /** When set, the global Space shortcut fires only for events inside this subtree (embeds). */
    scopeTo?: HTMLElement | null;
  },
): TransportHandle {
  const minimal = opts.variant === 'minimal';
  let playing = opts.playing;
  let preset: SpeedPresetId = opts.preset ?? DEFAULT_SPEED_PRESET;
  let presetChosen = opts.preset !== undefined;
  const disposers: (() => void)[] = [];

  const playbackBar = document.createElement('div');
  playbackBar.className = 'sim-playback';

  // Grouped clusters (2026-12-29 sim UI redesign): the primary
  // transport cluster (Play + Fit view, adjacent to each other) reads
  // first; the speed cluster (segmented presets + current-speed badge)
  // is one labelled group; the remaining full-variant actions sit
  // quieter to its right. Tab order follows this visual grouping.
  const primaryCluster = document.createElement('div');
  primaryCluster.className = 'sim-transport-cluster sim-transport-cluster--primary';
  const speedCluster = document.createElement('div');
  speedCluster.className = 'sim-transport-cluster sim-speed-cluster';
  const speedGroup = document.createElement('div');
  speedGroup.className = 'sim-speed-group';
  speedGroup.setAttribute('role', 'group');
  speedGroup.setAttribute('aria-label', 'Speed');
  const secondaryCluster = document.createElement('div');
  secondaryCluster.className = 'sim-transport-cluster sim-transport-cluster--secondary';
  playbackBar.append(primaryCluster, speedCluster);
  speedCluster.appendChild(speedGroup);

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'sim-transport-play';
  // Decorative glyph + text label spans: refresh() rewrites only the
  // label text (and swaps the glyph), never the whole button, so the
  // accessible name stays the visible text via aria-label below.
  const playIcon = document.createElement('span');
  playIcon.className = 'sim-transport-icon';
  const playLabel = document.createElement('span');
  playBtn.append(playIcon, playLabel);
  const badge = document.createElement('span');
  badge.className = 'sim-speed-badge';
  const status = document.createElement('span');
  status.className = 'sim-transport-status';
  status.setAttribute('aria-live', 'off');
  // Polite announcements for phase/preset changes only (C1-20); the
  // visible beat readout above stays aria-live="off" so beats are
  // never announced one by one.
  const live = minimal ? null : document.createElement('span');
  if (live) {
    live.className = 'sim-sr-only';
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
  }
  let lastAnnounced = '';
  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.className = 'sim-transport-mute';
  const muteIcon = document.createElement('span');
  muteIcon.className = 'sim-transport-icon';
  muteIcon.replaceChildren(uiIcon('speaker'));
  const muteLabel = document.createElement('span');
  muteBtn.append(muteIcon, muteLabel);

  const presetBtns = new Map<SpeedPresetId, HTMLElement>();

  function refresh() {
    playLabel.textContent = playing ? 'Pause' : 'Play';
    playIcon.replaceChildren(uiIcon(playing ? 'pause' : 'play', 20));
    playBtn.setAttribute(
      'aria-label',
      playing ? 'Pause the simulation' : 'Play the simulation',
    );
    playBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    badge.textContent = badgeForPreset(preset);
    if (!minimal) {
      muteLabel.textContent = isMuted() ? 'Turn sound on' : 'Turn sound off';
      muteBtn.setAttribute('aria-pressed', isMuted() ? 'true' : 'false');
    }
    for (const [id, el] of presetBtns) {
      el.setAttribute('aria-pressed', id === preset ? 'true' : 'false');
      el.classList.toggle('sim-speed-preset--active', id === preset);
    }
    const phase = status.getAttribute('data-phase') ?? undefined;
    const visualStatus = opts.statusText ?? formatPhaseStatus(playing, phase);
    status.textContent = visualStatus;
    // C2-03: a preset change while paused must announce the new speed,
    // not only "Paused" (the badge is visual-only otherwise).
    const announcement = playing
      ? badgeForPreset(preset)
      : visualStatus.startsWith('Paused')
        ? `${visualStatus} · ${badgeForPreset(preset)}`
        : `Paused · ${badgeForPreset(preset)}`;
    if (live && announcement && announcement !== lastAnnounced) {
      lastAnnounced = announcement;
      live.textContent = announcement;
    }
  }

  function togglePlay() {
    if (!presetChosen) preset = DEFAULT_SPEED_PRESET;
    playing = !playing;
    if (playing) unlockAudio();
    refresh();
    opts.onPlayPause?.(playing);
  }

  const onPlayClick = () => togglePlay();
  playBtn.addEventListener('click', onPlayClick);
  disposers.push(() => playBtn.removeEventListener('click', onPlayClick));
  primaryCluster.appendChild(playBtn);

  SPEED_PRESETS.forEach((p, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sim-speed-preset';
    if (i === 0) btn.classList.add('sim-speed-preset--first');
    if (i === SPEED_PRESETS.length - 1) btn.classList.add('sim-speed-preset--last');
    btn.textContent = p.label;
    const onClick = () => {
      preset = p.id;
      presetChosen = true;
      refresh();
      opts.onPresetChange?.(p.id);
    };
    btn.addEventListener('click', onClick);
    disposers.push(() => btn.removeEventListener('click', onClick));
    presetBtns.set(p.id, btn);
    speedGroup.appendChild(btn);
  });
  // The badge sits beside the group it describes: a pill readout of
  // the active preset (non-interactive; live announcements separate).
  speedCluster.appendChild(badge);

  const onMuteClick = () => {
    setMuted(!isMuted());
    refresh();
    opts.onToggleMute?.(isMuted());
  };
  if (!minimal) {
    muteBtn.addEventListener('click', onMuteClick);
    disposers.push(() => muteBtn.removeEventListener('click', onMuteClick));
    secondaryCluster.appendChild(muteBtn);
  }

  const action = (
    label: string,
    ariaLabel: string,
    fn: (() => void) | undefined,
    container: HTMLElement,
    extraClass = '',
  ): HTMLElement => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = extraClass ? `sim-transport-action ${extraClass}` : 'sim-transport-action';
    const iconName = label === 'Fit view' ? 'fit' : label === 'Open help' ? 'help' : 'layers';
    const icon = document.createElement('span');
    icon.className = 'sim-transport-icon';
    icon.replaceChildren(uiIcon(iconName));
    const text = document.createElement('span');
    text.textContent = label;
    btn.append(icon, text);
    btn.setAttribute('aria-label', ariaLabel);
    const onClick = () => fn?.();
    btn.addEventListener('click', onClick);
    disposers.push(() => btn.removeEventListener('click', onClick));
    container.appendChild(btn);
    return btn;
  };
  // Fit view lives in the primary cluster, directly beside Play (its
  // icon+label name and F-key behaviour are unchanged). It now tabs
  // second, right after the control it frames for.
  action('Fit view', 'Fit view', opts.onFit, primaryCluster, 'sim-transport-fit');
  if (!minimal) {
    playbackBar.appendChild(secondaryCluster);
    action('Open help', 'Open help', opts.onHelp, secondaryCluster);
    action('Load example train', 'Load example train', opts.onLoadExample, secondaryCluster);
  }

  playbackBar.appendChild(status);
  if (live) playbackBar.appendChild(live);
  playbackMount.appendChild(playbackBar);

  // Space toggles play/pause except when a control already owns Space.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== ' ') return;
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (target?.isContentEditable) return;
    // Embeds scope Space to their own subtree so reading the host page
    // never toggles the simulation (Phase 1 module boundary).
    if (opts.scopeTo && !(target && opts.scopeTo.contains(target))) return;
    event.preventDefault();
    togglePlay();
  };
  if (typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('keydown', onKeyDown as EventListener);
    disposers.push(() =>
      globalThis.removeEventListener('keydown', onKeyDown as EventListener),
    );
  }

  refresh();
  return {
    setState(state) {
      if (state.playing !== undefined) playing = state.playing;
      if (state.preset !== undefined) {
        preset = state.preset;
        presetChosen = true;
      }
      if (state.statusText !== undefined) opts.statusText = state.statusText;
      refresh();
    },
    state: () => ({ playing, preset, statusText: opts.statusText }),
    destroy() {
      for (const dispose of disposers) dispose();
      playbackMount.textContent = '';
    },
  };
}
