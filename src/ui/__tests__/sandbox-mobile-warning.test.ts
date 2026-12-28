import { describe, expect, test } from 'vitest';
import {
  MOBILE_WARNING_IGNORED_VALUE,
  internalReferrerPath,
  mobileWarningBackTarget,
  shouldShowMobileSandboxWarning,
  type MobileWarningDecisionInput,
} from '../sandbox-mobile-warning';

const ORIGIN = 'https://clockwork.example';

function decision(overrides: Partial<MobileWarningDecisionInput> = {}): MobileWarningDecisionInput {
  return {
    viewportWidth: 390,
    referrer: `${ORIGIN}/learn/parts/pallet-fork/`,
    currentOrigin: ORIGIN,
    sessionShown: false,
    storedChoice: null,
    ...overrides,
  };
}

describe('shouldShowMobileSandboxWarning (copy doc section 20 trigger)', () => {
  test('mobile width with an internal learning referrer warns', () => {
    expect(shouldShowMobileSandboxWarning(decision())).toBe(true);
  });

  test('the 899px boundary warns and 900px does not', () => {
    expect(shouldShowMobileSandboxWarning(decision({ viewportWidth: 899 }))).toBe(true);
    expect(shouldShowMobileSandboxWarning(decision({ viewportWidth: 900 }))).toBe(false);
  });

  test('desktop width never warns, even from a learning page', () => {
    expect(shouldShowMobileSandboxWarning(decision({ viewportWidth: 1440 }))).toBe(false);
  });

  test('a direct mobile visit by typed URL does not warn', () => {
    expect(shouldShowMobileSandboxWarning(decision({ referrer: '' }))).toBe(false);
  });

  test('a cross-origin referrer does not warn', () => {
    expect(
      shouldShowMobileSandboxWarning(decision({ referrer: 'https://elsewhere.example/learn/' })),
    ).toBe(false);
  });

  test('a same tab session that already saw the warning re-warns on reload', () => {
    expect(
      shouldShowMobileSandboxWarning(
        decision({ referrer: `${ORIGIN}/sandbox`, sessionShown: true }),
      ),
    ).toBe(true);
  });

  test('a stored remembered ignore never warns again', () => {
    expect(
      shouldShowMobileSandboxWarning(
        decision({ storedChoice: MOBILE_WARNING_IGNORED_VALUE, sessionShown: true }),
      ),
    ).toBe(false);
  });

  test('any other stored value is treated as no remembered choice', () => {
    expect(shouldShowMobileSandboxWarning(decision({ storedChoice: 'something-else' }))).toBe(true);
  });
});

describe('internalReferrerPath', () => {
  test('keeps path, query and fragment of a same-origin referrer', () => {
    expect(internalReferrerPath(`${ORIGIN}/learn/parts/?part=x#frag`, ORIGIN)).toBe(
      '/learn/parts/?part=x#frag',
    );
  });

  test('rejects empty, unparsable, cross-origin and sandbox referrers', () => {
    expect(internalReferrerPath('', ORIGIN)).toBeNull();
    expect(internalReferrerPath('not a url', ORIGIN)).toBeNull();
    expect(internalReferrerPath('https://elsewhere.example/', ORIGIN)).toBeNull();
    expect(internalReferrerPath(`${ORIGIN}/sandbox?part=x`, ORIGIN)).toBeNull();
    expect(internalReferrerPath(`${ORIGIN}/simulator`, ORIGIN)).toBeNull();
  });
});

describe('mobileWarningBackTarget', () => {
  test('returns to the referring page', () => {
    expect(mobileWarningBackTarget(`${ORIGIN}/learn/guided/centre-wheel/`, ORIGIN)).toBe(
      '/learn/guided/centre-wheel/',
    );
  });

  test('falls back to Learn without a usable referrer', () => {
    expect(mobileWarningBackTarget('', ORIGIN)).toBe('/learn/');
    expect(mobileWarningBackTarget(`${ORIGIN}/sandbox`, ORIGIN)).toBe('/learn/');
  });
});
