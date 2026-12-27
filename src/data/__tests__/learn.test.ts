import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  GUIDED_STEPS,
  READING_ORDER,
  guidedIndexForSlug,
  guidedStepForSlug,
} from '../learn';

const words = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;

describe('READING_ORDER copies', () => {
  test('scripts/build-captions.mjs mirror matches src/data/learn.ts order', () => {
    // The validator/captions script is plain Node ESM and cannot import
    // the TS module, so it carries its own copy of the order. Pin the
    // two copies together so simulator captions and Learn navigation
    // can never drift apart silently.
    const script = readFileSync(
      join(import.meta.dirname, '..', '..', '..', 'scripts', 'build-captions.mjs'),
      'utf8',
    );
    const block = script.match(/READING_ORDER\s*=\s*\[([\s\S]*?)\]/)?.[1] ?? '';
    const scriptOrder = [...block.matchAll(/'([^']+)'/g)].map((m) => m[1]);
    expect(scriptOrder).toEqual([...READING_ORDER]);
  });
});

describe('GUIDED_STEPS', () => {
  test('curriculum order equals reading order after the overview', () => {
    expect(GUIDED_STEPS.map((s) => s.slug)).toEqual(['overview', ...READING_ORDER]);
    expect(READING_ORDER).toEqual([
      'mainspring-barrel',
      'centre-wheel',
      'third-wheel',
      'fourth-wheel',
      'going-train',
      'escape-wheel',
      'pallet-fork',
      'balance-wheel',
      'hairspring',
      'bridges-and-cocks',
      'mainplate-and-jewels',
      'dial',
      'hands',
    ]);
  });

  test('every step intro is short, plain, and dash-free', () => {
    for (const step of GUIDED_STEPS) {
      expect(words(step.intro), `${step.slug}: ${step.intro}`).toBeLessThanOrEqual(25);
      for (const field of [step.title, step.intro, step.recallQuestion, step.recallAnswer]) {
        expect(field, `${step.slug}: ${field}`).not.toContain('—');
        expect(field, `${step.slug}: ${field}`).not.toContain('!');
      }
      expect(words(step.recallQuestion), `${step.slug}: ${step.recallQuestion}`).toBeLessThanOrEqual(20);
      expect(words(step.recallAnswer), `${step.slug}: ${step.recallAnswer}`).toBeLessThanOrEqual(20);
      expect(step.title.trim(), step.slug).not.toBe('');
      expect(step.intro.trim(), step.slug).not.toBe('');
      expect(step.recallQuestion.trim(), step.slug).not.toBe('');
      expect(step.recallAnswer.trim(), step.slug).not.toBe('');
    }
  });

  test('slug lookup round-trips', () => {
    expect(guidedStepForSlug('escape-wheel')?.slug).toBe('escape-wheel');
    expect(guidedStepForSlug('overview')?.slug).toBe('overview');
    expect(guidedStepForSlug('no-such-step')).toBeUndefined();
    for (const step of GUIDED_STEPS) {
      expect(guidedStepForSlug(step.slug), step.slug).toBe(step);
    }
  });

  test('guided index is 0-based over part steps and -1 when absent', () => {
    expect(guidedIndexForSlug('mainspring-barrel')).toBe(0);
    expect(guidedIndexForSlug('hands')).toBe(READING_ORDER.length - 1);
    expect(guidedIndexForSlug('overview')).toBe(-1);
    expect(guidedIndexForSlug('no-such-step')).toBe(-1);
    READING_ORDER.forEach((slug, i) => {
      expect(guidedIndexForSlug(slug), slug).toBe(i);
    });
  });
});
