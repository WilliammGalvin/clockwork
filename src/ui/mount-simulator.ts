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
// Shell styles ship as a real stylesheet (CSP forbids inline <style>
// elements under default-src 'self' — see vercel.json).
import './simulator.css';

export type SimulatorChromeRegion =
  | 'tray'
  | 'layers'
  | 'inspector'
  | 'help'
  | 'onboarding'
  | 'captions';

export interface MountSimulatorOpts {
  session: Session;
  onEdit(e: Edit): void;
  onSelect?(id: string): void;
  onPlayPause?(playing: boolean): void;
  onPresetChange?(preset: SpeedPresetId): void;
  onFit?(): void;
  /** Ctrl+Z; Task 11 applies session undo and calls update(). */
  onUndo?(): void;
  onLayerChange?(id: LayerId): void;
  /** Cold visit (returning tab) shows the one-line onboarding. */
  coldVisit?: boolean;
  initialPreset?: SpeedPresetId;
  /** Per-region chrome inclusion; every region defaults to shown (sandbox shell unchanged). */
  chrome?: Partial<Record<SimulatorChromeRegion, boolean>>;
  transportVariant?: 'full' | 'minimal' | 'none';
  /** When false, no audio is unlocked or played (embeds stay silent). Defaults true. */
  sound?: boolean;
  /** When true, global ?/F/Ctrl+Z keys fire only inside this mount (embeds). */
  scopeKeysToRoot?: boolean;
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
  /** Absent when the tray chrome region is disabled (embeds). */
  tray: ReturnType<typeof mountTray> | undefined;
}



export function mountSimulator(
  root: HTMLElement,
  opts: MountSimulatorOpts,
): SimulatorHandle {
  const queue = new CaptionQueue();
  const chromeOn = (region: SimulatorChromeRegion): boolean =>
    opts.chrome?.[region] !== false;
  const soundOn = opts.sound !== false;
  let session = opts.session;
  let playing = false;
  let preset: SpeedPresetId = opts.initialPreset ?? DEFAULT_SPEED_PRESET;
  let beatCount = 0;
  const homeCaptionShownFor = new Set<LayerId>();
  const disposers: (() => void)[] = [];


  const shell = document.createElement('div');
  shell.className = 'sim-shell';
  root.appendChild(shell);

  // DOM order follows the visual grid (playback → layers → tray →
  // stage → inspector → transport actions) so Tab order matches what
  // is on screen; CSS grid placement is unchanged.
  const playbackMount = document.createElement('div');
  playbackMount.className = 'sim-playback-mount';
  shell.appendChild(playbackMount);

  const layersMount = document.createElement('div');
  layersMount.className = 'sim-layers-mount';
  if (chromeOn('layers')) shell.appendChild(layersMount);

  const trayMount = document.createElement('aside');
  trayMount.className = 'sim-tray';
  trayMount.setAttribute('aria-label', 'Parts tray');
  if (chromeOn('tray')) shell.appendChild(trayMount);

  const stage = document.createElement('div');
  stage.className = 'sim-stage';
  stage.setAttribute('data-sim-stage', '');
  // Programmatic focus target after keyboard tray placement (below):
  // tabindex=-1 keeps it out of the Tab order while letting focus land
  // here so arrow-key nudging and the Space play/pause shortcut apply
  // to the just-placed selection instead of the tray button.
  stage.setAttribute('tabindex', '-1');
  stage.setAttribute('role', 'img');
  stage.setAttribute('aria-label', 'Movement plate: no parts placed');
  shell.appendChild(stage);

  // Captions overlay the stage corner, never the layer tabs (C1-10).
  // The anchor is a sibling grid item in the stage's cell — NOT a
  // child of the stage: the stage carries role="img", whose children
  // are presentational in the accessibility tree, which would prune
  // the caption live region's announcements (C1-17/C1-20 round 1).
  const captionAnchor = document.createElement('div');
  captionAnchor.className = 'sim-caption-anchor';
  if (chromeOn('captions')) shell.appendChild(captionAnchor);
  const captionRegion = chromeOn('captions')
    ? mountCaptionRegion(captionAnchor, queue)
    : undefined;

  const inspectorMount = document.createElement('aside');
  inspectorMount.className = 'sim-inspector-mount';
  inspectorMount.setAttribute('aria-label', 'Part inspector');
  if (chromeOn('inspector')) shell.appendChild(inspectorMount);

  const onboardingMount = document.createElement('div');
  onboardingMount.className = 'sim-onboarding-mount';
  if (chromeOn('onboarding')) shell.appendChild(onboardingMount);

  const helpMount = document.createElement('div');
  helpMount.className = 'sim-help-mount';
  if (chromeOn('help')) shell.appendChild(helpMount);

  const onboarding = chromeOn('onboarding')
    ? mountOnboarding(onboardingMount, {
        coldVisit: opts.coldVisit,
        queue,
        // Stage is the shell's existing programmatic focus target
        // (tabindex=-1; see its creation above) — the least surprising
        // landing spot when the dismiss button is removed under focus.
        focusTarget: stage,
      })
    : undefined;

  let layers: ReturnType<typeof mountLayers> | undefined;
  const tray = chromeOn('tray')
    ? mountTray(trayMount, {
        session,
        onEdit: (e) => {
          if (e.kind === 'place') {
            const home = homeLayerForSlug(e.slug);
            if (home && layers && home !== layers.activeLayer()) {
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
      })
    : undefined;

  if (chromeOn('layers')) {
    layers = mountLayers(layersMount, {
      activeLayer: session.activeLayer,
      onChange: (id) => opts.onLayerChange?.(id),
    });
  }

  let helpHandle: ReturnType<typeof mountHelp> | undefined;
  const inspector = chromeOn('inspector')
    ? mountInspector(inspectorMount, {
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
      })
    : undefined;

  const transport =
    opts.transportVariant === 'none'
      ? undefined
      : mountTransport(playbackMount, {
          playing,
          preset,
          variant: opts.transportVariant === 'minimal' ? 'minimal' : 'full',
          scopeTo: opts.scopeKeysToRoot ? shell : null,
          onPlayPause: (next) => {
            playing = next;
            if (next) {
              if (soundOn) unlockAudio();
              if (session.instances.length === 0) {
                queue.push({
                  priority: 'mesh',
                  tier: 'state',
                  text: 'Empty plate. Drag in the barrel, or load the example train.',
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
          onHelp: () => helpHandle?.open(),
          onLoadExample: () => opts.onEdit({ kind: 'loadExample' }),
        });

  if (chromeOn('help')) {
    helpHandle = mountHelp(helpMount, {
      isPlaying: () => playing,
      pause: () => {
        if (playing) {
          playing = false;
          transport?.setState({ playing: false });
          opts.onPlayPause?.(false);
        }
      },
      resume: () => {
        if (!playing) {
          playing = true;
          if (soundOn) unlockAudio();
          transport?.setState({ playing: true });
          opts.onPlayPause?.(true);
        }
      },
    });
  }

  // '?' opens help; 'F' fits when nothing else owns the key.
  const onGlobalKey = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
    if (opts.scopeKeysToRoot && !(target && shell.contains(target))) return;
    if (event.key === '?') helpHandle?.toggle();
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
      if (event.kind === 'placed') onboarding?.notifyPlaced(event.slug);
      if (event.kind === 'meshed') {
        onboarding?.notifyMeshed();
        if (soundOn) playMeshClick();
      }
      if (event.kind === 'locked' && soundOn) playLockThunk();
      if (chromeOn('captions')) captionForEvent(queue, event, next.instances);
    }
  }

  const handle: SimulatorHandle = {
    captionQueue: queue,
    stage,
    tray,
    update(next, events = []) {
      session = next;
      handleEvents(events, next);
      inspector?.update(next, chainState(next.instances).solve);
      layers?.setActiveLayer(next.activeLayer);
      transport?.setState({ playing, preset });
    },
    notifyBeat(beat, phaseName, alt = false) {
      beatCount = beat;
      const mult = presetById(preset).multiplier;
      const gain = mult >= 1 ? 0.35 : mult >= 1 / 3 ? 0.7 : 1;
      if (soundOn) playTick(alt ?? beat % 2 === 1, gain);
      transport?.setState({
        statusText: phaseName ? `Beat ${beat} · ${phaseName.toLowerCase()}` : `Beat ${beat}`,
      });
      void beatCount;
    },
    notifyFirstBeat() {
      queue.noteFirstBeat();
      if (soundOn) playFirstBeatChime();
      queue.push({
        priority: 'milestone',
        tier: 'milestone',
        text: "It is ticking.",
        key: 'milestone:firstBeat',
      });
    },
    setPlaying(next) {
      playing = next;
      transport?.setState({ playing: next });
    },
    setPreset(next) {
      preset = next;
      transport?.setState({ preset: next });
    },
    setStatusText(text) {
      transport?.setState({ statusText: text });
    },
    destroy() {
      for (const dispose of disposers) dispose();
      disposers.length = 0;
      tray?.destroy();
      layers?.destroy();
      inspector?.destroy();
      transport?.destroy();
      onboarding?.destroy();
      helpHandle?.destroy();
      captionRegion?.destroy();
      shell.remove();
      void EMPTY_SELECTION_LINE;
      void PLATE_CENTRE;
    },
  };
  return handle;
}
