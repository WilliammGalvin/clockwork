/**
 * Help overlay (S7). Opening auto-pauses; closing restores the play
 * state from before opening — unless the user pressed Pause inside
 * Help, which wins. All copy transcribed from copy doc §5.
 */

export interface HelpController {
  open(): void;
  close(): void;
  toggle(): void;
  isOpen(): boolean;
  noteUserPauseInsideHelp(): void;
  destroy(): void;
}

export function createHelpController(opts: {
  isPlaying(): boolean;
  pause(): void;
  resume(): void;
}): HelpController {
  let open = false;
  let wasPlayingBeforeOpen = false;
  let userPausedInside = false;
  return {
    open() {
      if (open) return;
      open = true;
      userPausedInside = false;
      wasPlayingBeforeOpen = opts.isPlaying();
      if (wasPlayingBeforeOpen) opts.pause();
    },
    close() {
      if (!open) return;
      open = false;
      if (wasPlayingBeforeOpen && !userPausedInside) opts.resume();
      wasPlayingBeforeOpen = false;
      userPausedInside = false;
    },
    toggle() {
      if (open) this.close();
      else this.open();
    },
    isOpen: () => open,
    noteUserPauseInsideHelp() {
      userPausedInside = true;
    },
    destroy() {
      open = false;
    },
  };
}

const SHORTCUTS: [string, string][] = [
  ['Space', 'play or pause'],
  ['Arrow keys', 'nudge the selected part (Shift for finer steps)'],
  ['Delete', 'send it back to the tray'],
  ['Esc', 'deselect, or cancel a drag'],
  ['F', 'fit the whole plate'],
  ['Ctrl+Z', 'undo'],
  ['?', 'this help'],
];

export interface HelpHandle extends HelpController {
  element: HTMLElement;
}

export function mountHelp(
  root: HTMLElement,
  opts: {
    isPlaying(): boolean;
    pause(): void;
    resume(): void;
    onClose?(): void;
  },
): HelpHandle {
  const controller = createHelpController(opts);

  const overlay = document.createElement('div');
  overlay.className = 'sim-help-overlay';
  overlay.hidden = true;

  const dialog = document.createElement('div');
  dialog.className = 'sim-help';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'sim-help-heading');
  overlay.appendChild(dialog);

  const heading = document.createElement('h2');
  heading.id = 'sim-help-heading';
  heading.className = 'sim-help-heading';
  heading.textContent = 'A quiet moment with the controls';
  dialog.appendChild(heading);

  const intro = document.createElement('p');
  intro.textContent = 'Everything here can be done with a mouse, touch, or the keyboard.';
  dialog.appendChild(intro);

  const table = document.createElement('dl');
  table.className = 'sim-help-shortcuts';
  for (const [key, meaning] of SHORTCUTS) {
    const term = document.createElement('dt');
    term.textContent = key;
    const desc = document.createElement('dd');
    desc.textContent = meaning;
    table.appendChild(term);
    table.appendChild(desc);
  }
  dialog.appendChild(table);

  const flick = document.createElement('p');
  flick.textContent =
    'To flick the balance, grab its rim and drag in a small circle. Grabbing the centre moves it instead.';
  dialog.appendChild(flick);

  const layers = document.createElement('p');
  layers.textContent =
    'Each part drops onto its own layer, and the tab follows it there. Switching layers changes only what you see — the watch keeps running.';
  dialog.appendChild(layers);

  const legend = document.createElement('p');
  // C2-02 (copy doc §5): no red-loop clause — unreachable with shipped parts.
  legend.textContent =
    'green and brighter means in tolerance · a lit path means power is flowing.';
  dialog.appendChild(legend);

  const honesty = document.createElement('p');
  honesty.textContent =
    'Your build lives in this tab. Learn pages open in a new tab so it survives.';
  dialog.appendChild(honesty);

  const pauseBtn = document.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.className = 'sim-help-pause';
  pauseBtn.textContent = 'Pause';
  const onPauseInside = () => {
    controller.noteUserPauseInsideHelp();
    opts.pause();
  };
  pauseBtn.addEventListener('click', onPauseInside);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'sim-help-close';
  closeBtn.textContent = 'Close';
  closeBtn.setAttribute('aria-label', 'Close help');
  const onCloseClick = () => handle.close();
  closeBtn.addEventListener('click', onCloseClick);
  dialog.appendChild(pauseBtn);
  dialog.appendChild(closeBtn);

  root.appendChild(overlay);

  let returnFocusTo: HTMLElement | null = null;
  const trapTab = (event: KeyboardEvent) => {
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => !el.hasAttribute('disabled'));
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (!controller.isOpen()) return;
    if (event.key === 'Escape') handle.close();
    else if (event.key === 'Tab') trapTab(event);
  };
  if (typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('keydown', onKeyDown as EventListener);
  }

  const handle: HelpHandle = {
    element: overlay,
    open() {
      if (controller.isOpen()) return;
      returnFocusTo =
        typeof HTMLElement !== 'undefined' &&
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      controller.open();
      overlay.hidden = false;
      closeBtn.focus();
    },
    close() {
      const wasOpen = controller.isOpen();
      controller.close();
      overlay.hidden = true;
      if (wasOpen) {
        opts.onClose?.();
        if (returnFocusTo?.isConnected) returnFocusTo.focus();
        returnFocusTo = null;
      }
    },
    toggle() {
      if (controller.isOpen()) handle.close();
      else handle.open();
    },
    isOpen: () => controller.isOpen(),
    noteUserPauseInsideHelp: () => controller.noteUserPauseInsideHelp(),
    destroy() {
      controller.destroy();
      pauseBtn.removeEventListener('click', onPauseInside);
      closeBtn.removeEventListener('click', onCloseClick);
      if (typeof globalThis.removeEventListener === 'function') {
        globalThis.removeEventListener('keydown', onKeyDown as EventListener);
      }
      overlay.remove();
    },
  };
  return handle;
}
