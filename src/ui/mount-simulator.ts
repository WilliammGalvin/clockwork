/**
 * Simulator UI shell composition (Task 10): tray, layers, transport,
 * inspector, captions, help and onboarding around a stage element that
 * Task 11 fills with the renderer canvas. DOM UI talks to the session
 * only through onEdit; Task 11 calls update(session, events) after each
 * applyEdit so captions/audio/inspector follow the new graph state.
 * Pitch rings stay prominent here: the overlay (Task 9/11) is the
 * discoverability aid at default framing, so this shell never covers
 * the stage with opaque panels.
 */
import type { LayerId } from '../data/types';
import {
  playFirstBeatChime,
  playLockThunk,
  playMeshClick,
  playTick,
  unlockAudio,
} from './audio';
import {
  CaptionQueue,
  captionForEvent,
  mountCaptionRegion,
  tier1Caption,
} from './captions';
import { mountHelp } from './help';
import {
  EMPTY_SELECTION_LINE,
  mountInspector,
} from './inspector';
import { homeLayerForSlug, layerLabel, mountLayers } from './layers';
import { mountOnboarding } from './onboarding';
import { PLATE_CENTRE, mountTray } from './tray';
import {
  DEFAULT_SPEED_PRESET,
  mountTransport,
  type SpeedPresetId,
  presetById,
} from './transport';
import type {
  Edit,
  Session,
  SimEvent,
} from '../sim/session';
import { chainState } from '../sim/session';

export interface MountSimulatorOpts {
  session: Session;
  onEdit(e: Edit): void;
  onSelect?(id: string): void;
  onPlayPause?(playing: boolean): void;
  onPresetChange?(preset: SpeedPresetId): void;
  onFit?(): void;
  onHome?(): void;
  /** Ctrl+Z; Task 11 applies session undo and calls update(). */
  onUndo?(): void;
  onLayerChange?(id: LayerId): void;
  /** Cold visit (returning tab) shows the one-line onboarding. */
  coldVisit?: boolean;
  initialPreset?: SpeedPresetId;
}

export interface SimulatorHandle {
  destroy(): void;
  update(session: Session, events?: SimEvent[]): void;
  /** Task 11 calls this when a beat lands (plus optional tick sound). */
  notifyBeat(beat: number, phaseName?: string, alt?: boolean): void;
  notifyFirstBeat(): void;
  setPlaying(playing: boolean): void;
  setPreset(preset: SpeedPresetId): void;
  /** Transport status line (e.g. the paused phase label), Task 11. */
  setStatusText(text: string): void;
  captionQueue: CaptionQueue;
  /** Element Task 11 mounts canvas + overlay into. */
  stage: HTMLElement;
  tray: ReturnType<typeof mountTray>;
}

const SHELL_CSS = `
.sim-shell { position: relative; display: grid; grid-template-columns: 13rem minmax(0,1fr) 15rem; grid-template-rows: auto minmax(0,1fr) auto; gap: 0.5rem; color: #f2ede3; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
.sim-shell button, .sim-shell a { color: #f2ede3; }
.sim-shell button:focus-visible, .sim-shell a:focus-visible { outline: 2px solid #d9b26a; outline-offset: 2px; }
.sim-captions { position: absolute; top: 0.5rem; left: 0.5rem; z-index: 20; max-width: 26rem; font-size: 16px; line-height: 1.45; color: #f2ede3; background: rgba(23,20,16,0.82); padding: 0.45rem 0.7rem; border-radius: 0.375rem; pointer-events: none; }
.sim-captions:empty { display: none; }
.sim-captions--typed { animation: sim-caption-reveal 1.2s steps(28, end); }
@keyframes sim-caption-reveal { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .sim-captions--typed { animation: none; } }
.sim-stage { position: relative; min-height: 24rem; }
.sim-caption-anchor, .sim-help-mount { display: contents; }
.sim-layers-mount { grid-column: 1 / -1; grid-row: 1; }
.sim-tray { grid-column: 1; grid-row: 2; }
.sim-stage { grid-column: 2; grid-row: 2; }
.sim-inspector-mount { grid-column: 3; grid-row: 2; }
.sim-transport-mount { grid-column: 1 / -1; grid-row: 3; }
.sim-onboarding-mount { grid-column: 1 / -1; grid-row: 4; }
.sim-tray { overflow-y: auto; }
.sim-tray-group-heading { color: #d9b26a; font-family: inherit; font-weight: 600; font-size: 0.95rem; margin: 0.6rem 0 0.3rem; }
.sim-tray-item { display: flex; flex-direction: column; gap: 0.1rem; width: 100%; text-align: left; background: transparent; border: 1px solid transparent; border-radius: 0.375rem; padding: 0.35rem 0.5rem; cursor: pointer; }
.sim-tray-item:hover, .sim-tray-item--highlighted { border-color: #d9b26a; }
.sim-tray-item-sub { opacity: 0.8; font-size: 0.85rem; }
.sim-layers { display: flex; flex-wrap: wrap; gap: 0.35rem; align-items: center; }
.sim-layer-tab--active { border-color: #d9b26a; }
.sim-transport { display: flex; flex-wrap: wrap; gap: 0.45rem; align-items: center; grid-column: 1 / -1; }
.sim-speed-badge { color: #d9b26a; }
.sim-speed-preset--active { border-color: #d9b26a; }
.sim-inspector-heading { color: #d9b26a; font-size: 1.05rem; margin: 0 0 0.4rem; }
.sim-onboarding { grid-column: 1 / -1; display: flex; gap: 0.6rem; align-items: center; font-size: 16px; }
.sim-help-overlay { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; background: rgba(10,8,6,0.72); }
.sim-help-overlay[hidden] { display: none; }
.sim-help { max-width: 34rem; background: #211c16; padding: 1.2rem 1.4rem; border-radius: 0.5rem; font-size: 16px; }
.sim-help-heading { color: #d9b26a; }
@media (max-width: 899px) {
  .sim-shell { grid-template-columns: minmax(0,1fr); grid-template-rows: auto minmax(0,1fr) auto auto auto auto; gap: 0.4rem; }
  .sim-layers-mount { grid-column: 1; grid-row: 1; }
  .sim-stage { grid-column: 1; grid-row: 2; min-height: 16rem; }
  .sim-transport-mount { grid-column: 1; grid-row: 3; }
  .sim-tray { grid-column: 1; grid-row: 4; display: flex; flex-direction: row; align-items: flex-start; overflow-x: auto; overflow-y: hidden; }
  .sim-tray-group { flex: 0 0 auto; padding-right: 0.5rem; }
  .sim-tray-item { width: auto; min-width: 8.5rem; }
  .sim-inspector-mount { grid-column: 1; grid-row: 5; }
  .sim-inspector { max-height: 8.5rem; overflow-y: auto; border-top: 1px solid #d9b26a; padding-top: 0.4rem; }
  .sim-onboarding-mount { grid-column: 1; grid-row: 6; }
  .sim-transport { flex-wrap: nowrap; overflow-x: auto; padding: 0.2rem 0; }
  .sim-transport button { flex: 0 0 auto; padding: 0.3rem 0.55rem; }
  .sim-captions { left: 0.4rem; right: 0.4rem; top: 0.4rem; max-width: none; }
  .sim-help { max-width: calc(100vw - 2rem); max-height: calc(100vh - 2rem); overflow-y: auto; }
}
`;

export function mountSimulator(
  root: HTMLElement,
  opts: MountSimulatorOpts,
): SimulatorHandle {
  const queue = new CaptionQueue();
  let session = opts.session;
  let playing = false;
  let preset: SpeedPresetId = opts.initialPreset ?? DEFAULT_SPEED_PRESET;
  let beatCount = 0;
  const homeCaptionShownFor = new Set<LayerId>();
  const disposers: (() => void)[] = [];

  const style = document.createElement('style');
  style.textContent = SHELL_CSS;
  root.appendChild(style);

  const shell = document.createElement('div');
  shell.className = 'sim-shell';
  root.appendChild(shell);

  const captionAnchor = document.createElement('div');
  captionAnchor.className = 'sim-caption-anchor';
  shell.appendChild(captionAnchor);
  const captionRegion = mountCaptionRegion(captionAnchor, queue);

  const trayMount = document.createElement('aside');
  trayMount.className = 'sim-tray';
  trayMount.setAttribute('aria-label', 'Parts tray');
  shell.appendChild(trayMount);

  const stage = document.createElement('div');
  stage.className = 'sim-stage';
  stage.setAttribute('data-sim-stage', '');
  // Programmatic focus target after keyboard tray placement (below):
  // tabindex=-1 keeps it out of the Tab order while letting focus land
  // here so arrow-key nudging and the Space play/pause shortcut apply
  // to the just-placed selection instead of the tray button.
  stage.setAttribute('tabindex', '-1');
  shell.appendChild(stage);

  const inspectorMount = document.createElement('aside');
  inspectorMount.className = 'sim-inspector-mount';
  inspectorMount.setAttribute('aria-label', 'Part inspector');
  shell.appendChild(inspectorMount);

  const layersMount = document.createElement('div');
  layersMount.className = 'sim-layers-mount';
  shell.appendChild(layersMount);

  const transportMount = document.createElement('div');
  transportMount.className = 'sim-transport-mount';
  shell.appendChild(transportMount);

  const onboardingMount = document.createElement('div');
  onboardingMount.className = 'sim-onboarding-mount';
  shell.appendChild(onboardingMount);

  const helpMount = document.createElement('div');
  helpMount.className = 'sim-help-mount';
  shell.appendChild(helpMount);

  const onboarding = mountOnboarding(onboardingMount, {
    coldVisit: opts.coldVisit,
    queue,
  });

  const tray = mountTray(trayMount, {
    session,
    onEdit: (e) => {
      if (e.kind === 'place') {
        const home = homeLayerForSlug(e.slug);
        if (home && home !== layers.activeLayer()) {
          layers.setActiveLayer(home);
          opts.onLayerChange?.(home);
          if (!homeCaptionShownFor.has(home)) {
            homeCaptionShownFor.add(home);
            queue.push({
              priority: 'mesh',
              tier: 'state',
              text: `On the ${layerLabel(home)} layer.`,
              key: `home-layer:${home}`,
            });
          }
        }
        const tier1 = tier1Caption(e.slug);
        if (tier1) {
          queue.push({ priority: 'tier1', tier: 'tier1', text: tier1, key: e.slug });
        }
      }
      opts.onEdit(e);
      if (e.kind === 'place') {
        // Keyboard tray placement (Enter/Space on the tray item) leaves
        // focus on that button, where the app's arrow-key nudge and the
        // transport's Space-to-play shortcuts deliberately do not fire.
        // Move focus to the stage so the placed selection can be nudged
        // and played with the keyboard path the help overlay documents.
        stage.focus({ preventScroll: true });
      }
    },
  });

  const layers = mountLayers(layersMount, {
    activeLayer: session.activeLayer,
    onChange: (id) => opts.onLayerChange?.(id),
  });

  let helpHandle: ReturnType<typeof mountHelp>;
  const inspector = mountInspector(inspectorMount, {
    session,
    onEdit: (e) => opts.onEdit(e),
    onSelect: (id) => opts.onSelect?.(id),
    balanceState: () => {
      const chain = chainState(session.instances);
      return {
        amplitudeDeg: session.amplitudeDeg,
        coupledRunning: chain.coupled && chain.eligible,
      };
    },
  });

  const transport = mountTransport(transportMount, {
    playing,
    preset,
    onPlayPause: (next) => {
      playing = next;
      if (next) {
        unlockAudio();
        if (session.instances.length === 0) {
          queue.push({
            priority: 'mesh',
            tier: 'state',
            text: 'An empty plate — drag the barrel in, or load the example train.',
          });
        }
      }
      opts.onPlayPause?.(next);
    },
    onPresetChange: (id) => {
      preset = id;
      opts.onPresetChange?.(id);
    },
    onFit: () => opts.onFit?.(),
    onHelp: () => helpHandle.open(),
    onLoadExample: () => opts.onEdit({ kind: 'loadExample' }),
    onHome: () => opts.onHome?.(),
  });

  helpHandle = mountHelp(helpMount, {
    isPlaying: () => playing,
    pause: () => {
      if (playing) {
        playing = false;
        transport.setState({ playing: false });
        opts.onPlayPause?.(false);
      }
    },
    resume: () => {
      if (!playing) {
        playing = true;
        unlockAudio();
        transport.setState({ playing: true });
        opts.onPlayPause?.(true);
      }
    },
  });

  // '?' opens help; 'F' fits when nothing else owns the key.
  const onGlobalKey = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
    if (event.key === '?') helpHandle.toggle();
    else if ((event.key === 'f' || event.key === 'F') && !event.metaKey && !event.ctrlKey) {
      opts.onFit?.();
    } else if (
      (event.ctrlKey || event.metaKey) &&
      (event.key === 'z' || event.key === 'Z')
    ) {
      event.preventDefault();
      opts.onUndo?.();
    }
  };
  if (typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('keydown', onGlobalKey as EventListener);
    disposers.push(() =>
      globalThis.removeEventListener('keydown', onGlobalKey as EventListener),
    );
  }

  function handleEvents(events: SimEvent[], next: Session) {
    for (const event of events) {
      if (event.kind === 'placed') onboarding.notifyPlaced(event.slug);
      if (event.kind === 'meshed') {
        onboarding.notifyMeshed();
        playMeshClick();
      }
      if (event.kind === 'locked') playLockThunk();
      captionForEvent(queue, event, next.instances);
    }
  }

  const handle: SimulatorHandle = {
    captionQueue: queue,
    stage,
    tray,
    update(next, events = []) {
      session = next;
      handleEvents(events, next);
      inspector.update(next, chainState(next.instances).solve);
      layers.setActiveLayer(next.activeLayer);
      transport.setState({ playing, preset });
    },
    notifyBeat(beat, phaseName, alt = false) {
      beatCount = beat;
      const mult = presetById(preset).multiplier;
      const gain = mult >= 1 ? 0.35 : mult >= 1 / 3 ? 0.7 : 1;
      playTick(alt ?? beat % 2 === 1, gain);
      transport.setState({
        statusText: phaseName ? `Beat ${beat} · ${phaseName.toLowerCase()}` : `Beat ${beat}`,
      });
      void beatCount;
    },
    notifyFirstBeat() {
      queue.noteFirstBeat();
      playFirstBeatChime();
      queue.push({
        priority: 'milestone',
        tier: 'milestone',
        text: "It's ticking — this is where time is cut.",
        key: 'milestone:firstBeat',
      });
    },
    setPlaying(next) {
      playing = next;
      transport.setState({ playing: next });
    },
    setPreset(next) {
      preset = next;
      transport.setState({ preset: next });
    },
    setStatusText(text) {
      transport.setState({ statusText: text });
    },
    destroy() {
      for (const dispose of disposers) dispose();
      tray.destroy();
      layers.destroy();
      inspector.destroy();
      transport.destroy();
      onboarding.destroy();
      helpHandle.destroy();
      captionRegion.destroy();
      style.remove();
      shell.remove();
      void EMPTY_SELECTION_LINE;
      void PLATE_CENTRE;
    },
  };
  return handle;
}
