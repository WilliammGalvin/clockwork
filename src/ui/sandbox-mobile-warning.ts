/**
 * Mobile sandbox warning (copy doc section 20).
 *
 * Trigger: narrow viewport (at most 899px, the site's mobile
 * breakpoint, judged at load with no user-agent sniffing) AND an
 * internal arrival (same-origin referrer that is not the sandbox
 * page itself) or a same-tab session that already saw the warning.
 * Desktop-width and direct typed-URL visits never warn.
 *
 * Storage: `clockwork:sandbox-mobile-warning` in localStorage.
 * Continuing with the checkbox ticked stores `ignored` and the
 * warning never shows again; continuing unticked stores nothing, so
 * the next internal arrival asks again. Back and Escape store
 * nothing. A sessionStorage flag records that this tab saw the
 * warning, so a reload after an unticked continue re-asks even
 * though the reload referrer is the sandbox itself.
 */

export const MOBILE_SANDBOX_MAX_WIDTH_PX = 899;
export const MOBILE_WARNING_STORAGE_KEY = 'clockwork:sandbox-mobile-warning';
export const MOBILE_WARNING_SESSION_KEY = 'clockwork:sandbox-mobile-warning:session';
export const MOBILE_WARNING_IGNORED_VALUE = 'ignored';
const SANDBOX_PATH_PREFIXES = ['/sandbox', '/simulator'];

function isSandboxPath(pathname: string): boolean {
  return SANDBOX_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * The referring page as a same-origin path, or null when the arrival
 * is direct, cross-origin, unparsable, or from the sandbox itself.
 */
export function internalReferrerPath(
  referrer: string,
  currentOrigin: string,
): string | null {
  if (!referrer) return null;
  let url: URL;
  try {
    url = new URL(referrer);
  } catch {
    return null;
  }
  if (url.origin !== currentOrigin || isSandboxPath(url.pathname)) return null;
  return `${url.pathname}${url.search}${url.hash}`;
}

export interface MobileWarningDecisionInput {
  viewportWidth: number;
  referrer: string;
  currentOrigin: string;
  sessionShown: boolean;
  storedChoice: string | null;
}

export function shouldShowMobileSandboxWarning(input: MobileWarningDecisionInput): boolean {
  if (input.viewportWidth > MOBILE_SANDBOX_MAX_WIDTH_PX) return false;
  if (input.storedChoice === MOBILE_WARNING_IGNORED_VALUE) return false;
  return (
    input.sessionShown ||
    internalReferrerPath(input.referrer, input.currentOrigin) !== null
  );
}

/** Where "Back to previous page" goes: the referrer, else Learn. */
export function mobileWarningBackTarget(referrer: string, currentOrigin: string): string {
  return internalReferrerPath(referrer, currentOrigin) ?? '/learn/';
}

export type MobileWarningOutcome = 'continue' | 'back' | 'dismissed';

function readStorage(storage: Storage | null, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function writeStorage(storage: Storage | null, key: string, value: string | null): void {
  try {
    if (value === null) storage?.removeItem(key);
    else storage?.setItem(key, value);
  } catch {
    // Private mode or blocked storage: the choice lasts this page only.
  }
}

export interface MobileWarningEnv {
  viewportWidth: number;
  referrer: string;
  currentOrigin: string;
  localStorage: Storage | null;
  sessionStorage: Storage | null;
}

function browserEnv(): MobileWarningEnv {
  const pick = (get: () => Storage): Storage | null => {
    try {
      return get();
    } catch {
      return null;
    }
  };
  return {
    viewportWidth: window.innerWidth,
    referrer: document.referrer,
    currentOrigin: location.origin,
    localStorage: pick(() => window.localStorage),
    sessionStorage: pick(() => window.sessionStorage),
  };
}

/**
 * Show the warning dialog when the trigger rule fires. Resolves null
 * when no warning is needed (the caller then boots the sandbox
 * straight away); otherwise resolves with how the dialog ended.
 * 'back' navigates away, so the caller must not boot on it.
 */
export function maybeShowMobileSandboxWarning(
  dialog: HTMLDialogElement | null,
  env: MobileWarningEnv = browserEnv(),
): Promise<MobileWarningOutcome | null> {
  if (!dialog || typeof dialog.showModal !== 'function') return Promise.resolve(null);

  const storedChoice = readStorage(env.localStorage, MOBILE_WARNING_STORAGE_KEY);
  const sessionShown =
    readStorage(env.sessionStorage, MOBILE_WARNING_SESSION_KEY) !== null;
  const show = shouldShowMobileSandboxWarning({
    viewportWidth: env.viewportWidth,
    referrer: env.referrer,
    currentOrigin: env.currentOrigin,
    sessionShown,
    storedChoice,
  });
  if (!show) return Promise.resolve(null);

  const checkbox = dialog.querySelector<HTMLInputElement>('#sim-mobile-warning-remember');
  const continueButton = dialog.querySelector<HTMLButtonElement>(
    '#sim-mobile-warning-continue',
  );
  const backButton = dialog.querySelector<HTMLButtonElement>('#sim-mobile-warning-back');
  if (!checkbox || !continueButton || !backButton) return Promise.resolve(null);

  // Mark this tab session before opening, so a reload re-asks when
  // the choice was not remembered.
  writeStorage(
    env.sessionStorage,
    MOBILE_WARNING_SESSION_KEY,
    mobileWarningBackTarget(env.referrer, env.currentOrigin),
  );

  const syncLabel = (): void => {
    continueButton.textContent = checkbox.checked
      ? 'Continue and remember my choice'
      : 'Continue to the sandbox';
  };
  syncLabel();
  checkbox.addEventListener('change', syncLabel);

  return new Promise<MobileWarningOutcome>((resolve) => {
    let outcome: MobileWarningOutcome = 'dismissed';

    const finish = (next: MobileWarningOutcome): void => {
      outcome = next;
      if (dialog.open) dialog.close();
    };

    continueButton.addEventListener(
      'click',
      () => {
        if (checkbox.checked) {
          writeStorage(env.localStorage, MOBILE_WARNING_STORAGE_KEY, MOBILE_WARNING_IGNORED_VALUE);
          writeStorage(env.sessionStorage, MOBILE_WARNING_SESSION_KEY, null);
        } else {
          writeStorage(env.localStorage, MOBILE_WARNING_STORAGE_KEY, null);
        }
        finish('continue');
      },
      { once: true },
    );
    backButton.addEventListener(
      'click',
      () => {
        // Persist nothing: the next internal arrival asks again.
        location.href = mobileWarningBackTarget(env.referrer, env.currentOrigin);
        finish('back');
      },
      { once: true },
    );
    dialog.addEventListener('close', () => {
      checkbox.removeEventListener('change', syncLabel);
      if (outcome !== 'back') {
        // Continue, or Escape with nothing saved: hand focus to the
        // page heading and reveal the sandbox.
        document.querySelector('h1')?.focus();
      }
      resolve(outcome);
    });
    try {
      dialog.showModal();
    } catch {
      // No modal available: reveal the sandbox as if dismissed.
      resolve('dismissed');
    }
  });
}
