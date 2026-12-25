/**
 * First-run onboarding (S8): a 3-beat dismissible caption sequence
 * (never a modal) for a first visit that places the barrel, or the
 * one-line shortened variant on a cold visit. Lines transcribed from
 * copy doc §6.3.
 */
import { CaptionQueue } from './captions';

export const ONBOARDING_BEATS: string[] = [
  'Mainspring barrel — drag it onto the plate.',
  "Centre wheel — settle its pinion into the barrel's teeth.",
  'Meshed — the teeth are talking now.',
];

export const COLD_VISIT_LINE =
  'Drag parts on. Mesh them. Press Play — or load the example train.';

export interface OnboardingState {
  beatIndex(): number;
  isDismissed(): boolean;
  /** Caption to show next, or undefined when onboarding is done/dismissed. */
  notifyPlaced(slug: string): string | undefined;
  notifyMeshed(): string | undefined;
  dismiss(): void;
}

export function createOnboardingState(opts: {
  coldVisit?: boolean;
}): OnboardingState {
  let beat = opts.coldVisit ? 3 : 0;
  let dismissed = false;
  const active = () => !dismissed && beat < ONBOARDING_BEATS.length;
  return {
    beatIndex: () => beat,
    isDismissed: () => dismissed,
    notifyPlaced(slug) {
      if (!active()) return undefined;
      if (beat === 0 && slug === 'mainspring-barrel') {
        beat = 1;
        return ONBOARDING_BEATS[1];
      }
      return ONBOARDING_BEATS[beat];
    },
    notifyMeshed() {
      if (!active()) return undefined;
      beat = ONBOARDING_BEATS.length;
      return ONBOARDING_BEATS[2];
    },
    dismiss() {
      dismissed = true;
    },
  };
}

export interface OnboardingHandle {
  destroy(): void;
  dismiss(): void;
  notifyPlaced(slug: string): void;
  notifyMeshed(): void;
  isDismissed(): boolean;
}

export function mountOnboarding(
  root: HTMLElement,
  opts: {
    coldVisit?: boolean;
    queue?: CaptionQueue;
    /**
     * Element to focus when the dismiss button held focus and is
     * removed by dismissing (the mount passes the stage, the shell's
     * existing programmatic focus target).
     */
    focusTarget?: HTMLElement;
  },
): OnboardingHandle {
  const state = createOnboardingState({ coldVisit: opts.coldVisit });
  const region = document.createElement('div');
  region.className = 'sim-onboarding';
  // Captions already cover announcements; a second polite region
  // would double-announce placement/mesh moments (C1-22).
  region.setAttribute('aria-live', 'off');

  const dismissBtn = document.createElement('button');
  dismissBtn.type = 'button';
  dismissBtn.className = 'sim-onboarding-dismiss';
  // Visible text names what is dismissed (C2-01): in the shipped app the
  // tips ride the caption queue, so this button is the only control in the
  // onboarding row and a lone "Dismiss" would not say what it dismisses.
  dismissBtn.textContent = 'Dismiss tips';
  dismissBtn.setAttribute('aria-label', 'Dismiss tips');
  const onDismissClick = () => handle.dismiss();
  dismissBtn.addEventListener('click', onDismissClick);

  function show(text: string | undefined) {
    if (!text) {
      region.textContent = '';
      return;
    }
    if (opts.queue) {
      opts.queue.push({ priority: 'mesh', tier: 'state', text, key: `onboarding:${text}` });
      // C2-01 rendering model (a): the caption queue carries the tip text
      // and announcements, so the onboarding region itself holds only the
      // dismiss control — appended here too, not just in the queue-less /
      // cold-visit branches the shipped app never takes (it always mounts
      // with a queue and coldVisit:false). This avoids duplicating the tip
      // text visually (caption slot + onboarding row) while making the
      // control actually exist next to the tip it dismisses.
      if (!region.contains(dismissBtn)) region.appendChild(dismissBtn);
    } else {
      region.textContent = '';
      const span = document.createElement('span');
      span.textContent = text;
      region.appendChild(span);
      region.appendChild(dismissBtn);
    }
  }

  const handle: OnboardingHandle = {
    notifyPlaced(slug) {
      if (opts.coldVisit) return;
      show(state.notifyPlaced(slug));
    },
    notifyMeshed() {
      show(state.notifyMeshed());
    },
    dismiss() {
      // Capture focus before removing the button under it; the tip
      // text itself lives in the caption queue (C2-01 model a), so
      // clear the onboarding-keyed caption too — only that key, so
      // a superseding non-onboarding caption keeps its C1-20
      // persistence.
      const hadFocus =
        typeof document !== 'undefined' && document.activeElement === dismissBtn;
      state.dismiss();
      opts.queue?.dismissKeyed('onboarding:');
      region.textContent = '';
      region.hidden = true;
      if (hadFocus) {
        const target =
          opts.focusTarget ??
          (root.querySelector?.('[data-sim-stage]') as HTMLElement | null) ??
          (root.parentElement?.querySelector?.('[data-sim-stage]') as HTMLElement | null) ??
          undefined;
        target?.focus({ preventScroll: true });
      }
    },
    isDismissed: () => state.isDismissed(),
    destroy() {
      dismissBtn.removeEventListener('click', onDismissClick);
      region.remove();
    },
  };

  if (opts.coldVisit) {
    const span = document.createElement('span');
    span.textContent = COLD_VISIT_LINE;
    region.appendChild(span);
    region.appendChild(dismissBtn);
  } else {
    show(ONBOARDING_BEATS[0]);
  }
  root.appendChild(region);
  return handle;
}
