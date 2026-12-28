import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const readRoot = (rel: string): string => readFileSync(join(ROOT, rel), 'utf8');
const readLower = (rel: string): string => readRoot(rel).toLowerCase();

// Task 8 (test-suite plan): the strategy doc, PR template, launch
// checklist and README must describe the suite as it actually runs
// (Tasks 2-7 outputs), including measured runtimes, coverage
// rationale, baseline-update procedure and the manual gates that
// automation cannot cover.
describe('test strategy doc (Task 8)', () => {
  test('docs/qa/test-strategy.md maps every suite and where it runs', () => {
    const path = join(ROOT, 'docs/qa/test-strategy.md');
    expect(existsSync(path), 'docs/qa/test-strategy.md should exist').toBe(true);
    const doc = readFileSync(path, 'utf8');
    for (const needle of [
      'npm run validate:content',
      'npm test',
      '--coverage',
      'npm run test:e2e',
      'npm run test:visual',
      'npm run test:a11y',
      'npm audit',
      'astro check',
      'astro preview',
    ]) {
      expect(doc, `test-strategy.md should mention ${needle}`).toContain(needle);
    }
    for (const job of ['verify', 'e2e', 'visual', 'a11y', 'audit']) {
      expect(doc.toLowerCase(), `test-strategy.md should name CI job ${job}`).toContain(job);
    }
  });

  test('docs/qa/test-strategy.md records measured runtimes', () => {
    const doc = readLower('docs/qa/test-strategy.md');
    expect(doc).toContain('runtime');
    expect(doc).toMatch(/\d+\s*(s|sec|seconds|ms)\b/);
  });

  test('docs/qa/test-strategy.md states coverage-threshold rationale from the measured baseline', () => {
    const doc = readRoot('docs/qa/test-strategy.md');
    const lower = doc.toLowerCase();
    expect(lower).toContain('src/sim');
    expect(lower).toContain('src/ui');
    expect(lower).toContain('src/render');
    expect(lower).toContain('ratchet');
    expect(lower).toContain('baseline');
    expect(lower).toContain('coverage');
  });

  test('docs/qa/test-strategy.md documents the visual baseline-update procedure', () => {
    const doc = readRoot('docs/qa/test-strategy.md');
    expect(doc).toContain('--update-snapshots');
    expect(doc.toLowerCase()).toContain('inspect');
  });

  test('docs/qa/test-strategy.md keeps the manual gates manual', () => {
    const doc = readRoot('docs/qa/test-strategy.md');
    const lower = doc.toLowerCase();
    expect(lower).toContain('manual');
    expect(doc).toContain('16.7');
    expect(lower).toContain('reference');
    expect(lower).toContain('swiftshader');
    expect(doc).toContain('3 of 4');
    expect(lower).toContain('user test');
    expect(doc).toContain('2026-12-25-timepiece-copy.md');
  });
});

describe('PR template evidence checklist (Task 8)', () => {
  test('.github/pull_request_template.md asks for test evidence, screenshots and copy conformance', () => {
    const tpl = readRoot('.github/pull_request_template.md');
    const lower = tpl.toLowerCase();
    expect(lower).toContain('validate:content');
    expect(lower).toContain('npm test');
    expect(lower).toContain('astro check');
    expect(lower).toContain('test:e2e');
    expect(lower).toContain('test:visual');
    expect(lower).toContain('test:a11y');
    expect(lower).toContain('screenshot');
    expect(lower).toContain('2026-12-25-timepiece-copy.md');
    expect(lower).toContain('coverage');
  });
});

describe('cross-links (Task 8)', () => {
  test('README suite summary links the test strategy and names the browser suites', () => {
    const readme = readRoot('README.md');
    expect(readme).toContain('docs/qa/test-strategy.md');
    expect(readme).toContain('npm run test:e2e');
    expect(readme).toContain('npm run test:visual');
    expect(readme).toContain('npm run test:a11y');
    expect(readme).toContain('--coverage');
  });

  test('launch checklist cross-links the test strategy', () => {
    expect(readRoot('docs/qa/launch-checklist.md')).toContain('docs/qa/test-strategy.md');
  });

  test('CONTRIBUTING no longer defers the test strategy to a future task', () => {
    const contrib = readLower('CONTRIBUTING.md');
    expect(contrib).toContain('docs/qa/test-strategy.md');
    expect(contrib).not.toContain('once task 8 lands');
    expect(contrib).not.toContain('until then follow');
  });
});
