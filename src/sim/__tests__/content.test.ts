import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import captions from '../../generated/captions.json';
import { PART_BY_SLUG, PART_DEFS } from '../../data/parts';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const CONTENT_DIR = join(ROOT, 'src', 'content', 'parts');
const VALIDATOR = join(ROOT, 'scripts', 'validate-content.mjs');

type Caption = { tier1: string; tier2: string[]; tier3: string };
const CAPTIONS = captions as Record<string, Caption>;

const LEARN_SLUGS = [...PART_DEFS.map((d) => d.slug), 'going-train'];

const wordCount = (s: string): number =>
  (s.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) ?? []).length;

const upperShare = (s: string): number => {
  const letters = s.replace(/[^A-Za-z]/g, '');
  if (letters.length === 0) return 0;
  return letters.replace(/[^A-Z]/g, '').length / letters.length;
};

describe('generated captions.json', () => {
  test('has exactly the 13 Learn slugs (12 PartDefs + going-train)', () => {
    expect(Object.keys(CAPTIONS).sort()).toEqual([...LEARN_SLUGS].sort());
    expect(CAPTIONS['going-train']).toBeDefined();
    expect(PART_BY_SLUG.has('going-train')).toBe(false);
  });

  test('every slug has tier1/tier2/tier3 strings in the right shape', () => {
    for (const slug of LEARN_SLUGS) {
      const c = CAPTIONS[slug];
      expect(c, slug).toBeDefined();
      expect(typeof c.tier1, slug).toBe('string');
      expect(Array.isArray(c.tier2), slug).toBe(true);
      expect(c.tier2.length, slug).toBeGreaterThan(0);
      for (const line of c.tier2) expect(typeof line, slug).toBe('string');
      expect(typeof c.tier3, slug).toBe('string');
      expect(c.tier3.length, slug).toBeGreaterThan(0);
    }
  });

  test('Tier-1 lines are at most 7 words and never ALL-CAPS', () => {
    for (const slug of LEARN_SLUGS) {
      const c = CAPTIONS[slug];
      expect(wordCount(c.tier1), `${slug}: ${c.tier1}`).toBeLessThanOrEqual(7);
      expect(upperShare(c.tier1), `${slug}: ${c.tier1}`).toBeLessThanOrEqual(0.8);
      for (const line of [...c.tier2, c.tier3]) {
        expect(upperShare(line), `${slug}: ${line}`).toBeLessThanOrEqual(0.8);
      }
    }
  });

  test('Tier-1 lines transcribed from the copy doc (spot checks)', () => {
    expect(CAPTIONS['mainspring-barrel']?.tier1).toBe(
      'Stores the power. Slowest turn here.',
    );
    expect(CAPTIONS['pallet-fork']?.tier1).toBe(
      'Barely ten degrees. Cuts power into beats.',
    );
    expect(CAPTIONS['going-train']?.tier1).toBe(
      'Multiplies speed five-thousandfold, barrel to escape.',
    );
    expect(CAPTIONS['hands']?.tier2).toEqual([
      'On the arbor, driven. Anywhere else, decoration.',
    ]);
  });
});

describe('validate-content script (fixture dirs)', () => {
  const temps: string[] = [];
  afterEach(() => {
    for (const d of temps) rmSync(d, { recursive: true, force: true });
    temps.length = 0;
  });

  const fixtureDir = (): string => {
    const dir = mkdtempSync(join(tmpdir(), 'timepiece-content-'));
    temps.push(dir);
    const dest = join(dir, 'parts');
    cpSync(CONTENT_DIR, dest, { recursive: true });
    expect(readdirSync(dest).length).toBe(13);
    return dest;
  };

  const runValidator = (dir: string) =>
    spawnSync(process.execPath, [VALIDATOR, `--content-dir=${dir}`], {
      cwd: ROOT,
      encoding: 'utf8',
    });

  const editFile = (dir: string, name: string, edit: (s: string) => string) => {
    const path = join(dir, name);
    writeFileSync(path, edit(readFileSync(path, 'utf8')));
  };

  test('passes on the real content', () => {
    const dest = fixtureDir();
    const r = runValidator(dest);
    expect(r.status, r.stderr + r.stdout).toBe(0);
  });

  test('missing sourceUrl in a history item exits 1', () => {
    const dest = fixtureDir();
    editFile(dest, 'mainspring-barrel.md', (s) =>
      s.replace(/\n\s*sourceUrl:.*$/m, ''),
    );
    const r = runValidator(dest);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/sourceUrl/);
  });

  test('Tier-1 of 8 words exits 1', () => {
    const dest = fixtureDir();
    editFile(dest, 'dial.md', (s) =>
      s.replace(/^tier1:.*$/m, 'tier1: One two three four five six seven eight.'),
    );
    const r = runValidator(dest);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/Tier-1|tier1/i);
  });

  test('slug with no matching PartDef (and not going-train) exits 1', () => {
    const dest = fixtureDir();
    writeFileSync(
      join(dest, 'bogus-part.md'),
      [
        '---',
        'slug: bogus-part',
        'name: Bogus part',
        'tier1: A pretend part here.',
        'tier2:',
        '  - A pretend second line.',
        'tier3: A pretend third line.',
        'role: Pretend.',
        'connections: Pretend.',
        'inSimulator: Pretend.',
        'history: []',
        'seeAlso: []',
        '---',
        '',
      ].join('\n'),
    );
    const r = runValidator(dest);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/bogus-part/);
  });

  const learnFile = (): string => {
    const dir = mkdtempSync(join(tmpdir(), 'timepiece-learn-'));
    temps.push(dir);
    const dest = join(dir, 'learn.ts');
    cpSync(join(ROOT, 'src', 'data', 'learn.ts'), dest);
    return dest;
  };

  const runValidatorWithLearn = (dir: string, learn: string) =>
    spawnSync(process.execPath, [VALIDATOR, `--content-dir=${dir}`, `--learn-file=${learn}`], {
      cwd: ROOT,
      encoding: 'utf8',
    });

  test('guided intro with an em dash exits 1', () => {
    const dest = fixtureDir();
    const learn = learnFile();
    writeFileSync(
      learn,
      readFileSync(learn, 'utf8').replace(
        'Power starts in the mainspring barrel and ends at the dial.',
        'Power starts in the barrel — the dial shows the result.',
      ),
    );
    const r = runValidatorWithLearn(dest, learn);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/em dash|—/);
  });

  test('guided intro of 26 words exits 1', () => {
    const dest = fixtureDir();
    const learn = learnFile();
    writeFileSync(
      learn,
      readFileSync(learn, 'utf8').replace(
        'Power starts in the mainspring barrel and ends at the dial. Each step follows that flow and names one part in turn.',
        'One two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twentyone twentytwo twentythree twentyfour twentyfive twentysix.',
      ),
    );
    const r = runValidatorWithLearn(dest, learn);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/26 words|intro.*25|25 words/i);
  });

  test('ALL-CAPS Tier-1 exits 1', () => {
    const dest = fixtureDir();
    editFile(dest, 'dial.md', (s) =>
      s.replace(/^tier1:.*$/m, 'tier1: THE FACE THE TRAIN IS FOR.'),
    );
    const r = runValidator(dest);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/ALL-CAPS|uppercase/i);
  });
});
