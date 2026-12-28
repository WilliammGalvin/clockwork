import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { PART_BY_SLUG, PART_DEFS } from '../../data/parts';
import { READING_ORDER } from '../../data/learn';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const CONTENT_DIR = join(ROOT, 'src', 'content', 'parts');
const VALIDATOR = join(ROOT, 'scripts', 'validate-content.mjs');

const LEARN_SLUGS = [...PART_DEFS.map((d) => d.slug), 'going-train'];

/**
 * Tier-1 lead line per slug, read straight from the part frontmatter —
 * the single source the Learn pages render (the generated captions.json
 * pipeline was removed with the dormant tier2/tier3 lines in the
 * 2026-12-28 simulator refactor).
 */
const TIER1_BY_SLUG: Record<string, string> = {};
for (const file of readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.md'))) {
  const text = readFileSync(join(CONTENT_DIR, file), 'utf8');
  const slug = /^slug:\s*(.+)$/m.exec(text)?.[1].trim();
  const tier1 = /^tier1:\s*(.+)$/m.exec(text)?.[1].trim();
  if (slug && tier1) TIER1_BY_SLUG[slug] = tier1;
}

const wordCount = (s: string): number =>
  (s.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) ?? []).length;

const upperShare = (s: string): number => {
  const letters = s.replace(/[^A-Za-z]/g, '');
  if (letters.length === 0) return 0;
  return letters.replace(/[^A-Z]/g, '').length / letters.length;
};

describe('part frontmatter tier-1 leads', () => {
  test('has exactly the 13 Learn slugs (12 PartDefs + going-train), in reading order', () => {
    expect(Object.keys(TIER1_BY_SLUG).sort()).toEqual([...LEARN_SLUGS].sort());
    // Drift guard (post-merge audit 2026-12-27): every READING_ORDER slug
    // has a tier-1 lead, so Learn navigation and part leads cannot drift.
    for (const slug of READING_ORDER) {
      expect(TIER1_BY_SLUG[slug], slug).toBeDefined();
    }
    expect(PART_BY_SLUG.has('going-train')).toBe(false);
  });

  test('every slug has a non-empty tier1 string', () => {
    for (const slug of LEARN_SLUGS) {
      const tier1 = TIER1_BY_SLUG[slug];
      expect(typeof tier1, slug).toBe('string');
      expect(tier1.length, slug).toBeGreaterThan(0);
    }
  });

  test('Tier-1 lines are at most 7 words and never ALL-CAPS', () => {
    for (const slug of LEARN_SLUGS) {
      const tier1 = TIER1_BY_SLUG[slug] as string;
      expect(wordCount(tier1), `${slug}: ${tier1}`).toBeLessThanOrEqual(7);
      expect(upperShare(tier1), `${slug}: ${tier1}`).toBeLessThanOrEqual(0.8);
    }
  });

  test('Tier-1 lines transcribed from the copy doc (spot checks)', () => {
    expect(TIER1_BY_SLUG['mainspring-barrel']).toBe(
      'Stores the power. Slowest turn here.',
    );
    expect(TIER1_BY_SLUG['pallet-fork']).toBe(
      'Barely ten degrees. Cuts power into beats.',
    );
    expect(TIER1_BY_SLUG['going-train']).toBe(
      'Multiplies speed five-thousandfold, barrel to escape.',
    );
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

  // Intros collection gates (copy doc section 20).
  const INTROS_DIR = join(ROOT, 'src', 'content', 'intros');

  const introFixtureDir = (): string => {
    const dir = mkdtempSync(join(tmpdir(), 'timepiece-intros-'));
    temps.push(dir);
    const dest = join(dir, 'intros');
    cpSync(INTROS_DIR, dest, { recursive: true });
    expect(readdirSync(dest).length).toBe(13);
    return dest;
  };

  const runValidatorWithIntros = (partsDir: string, introsDir: string) =>
    spawnSync(
      process.execPath,
      [VALIDATOR, `--content-dir=${partsDir}`, `--intros-dir=${introsDir}`],
      { cwd: ROOT, encoding: 'utf8' },
    );

  test('intros: a missing introduction exits 1', () => {
    const dest = fixtureDir();
    const intros = introFixtureDir();
    rmSync(join(intros, 'going-train.md'));
    const r = runValidatorWithIntros(dest, intros);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/intros.*going-train|going-train.*introduction/i);
  });

  test('intros: an em dash in the overview exits 1', () => {
    const dest = fixtureDir();
    const intros = introFixtureDir();
    const path = join(intros, 'dial.md');
    writeFileSync(path, readFileSync(path, 'utf8').replace('The dial hides', 'The dial — it hides'));
    const r = runValidatorWithIntros(dest, intros);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/em dash/);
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

  // Timepieces collection gates (Task 2 of the notable-timepieces plan).
  const TIMEPIECE_DIR_NAME = 'timepieces';

  const validTimepiece = (overrides: Record<string, string> = {}): string => {
    const f = {
      slug: 'test-timepiece',
      name: 'Test Timepiece',
      year: '1904',
      dateLabel: '1904',
      standfirst: 'A test standfirst with no problems.',
      licence: 'CC BY 4.0',
      relatedPart: 'hairspring',
      ...overrides,
    };
    const lines = [
      '---',
      `slug: ${f.slug}`,
      `name: ${f.name}`,
      `year: ${f.year}`,
      `dateLabel: ${f.dateLabel}`,
      `standfirst: ${f.standfirst}`,
      'image:',
      `  src: /assets/timepieces/${f.slug}.webp`,
      '  alt: A test photograph of the timepiece.',
      '  credit: Test Museum',
      `  licence: ${f.licence}`,
      '  licenceUrl: https://example.org/licence',
      '  sourceUrl: https://example.org/source',
      'sources:',
      '  - label: Test Museum record',
      '    url: https://example.org/record',
      ...(f.relatedPart ? [`relatedPart: ${f.relatedPart}`] : []),
      '---',
      '',
      'A short test story paragraph.',
      '',
    ];
    return lines.join('\n');
  };

  const timepieceDir = (content: string, filename = 'test-timepiece.md'): string => {
    const dir = mkdtempSync(join(tmpdir(), 'timepiece-entries-'));
    temps.push(dir);
    const dest = join(dir, TIMEPIECE_DIR_NAME);
    mkdirSync(dest, { recursive: true });
    writeFileSync(join(dest, filename), content);
    return dest;
  };

  const runValidatorWithTimepieces = (partsDir: string, tpDir: string) => {
    // Isolate from the real models and watch-types collections: their
    // entries cross-check against the real timepieces/brands, which the
    // one-entry fixture dir cannot satisfy.
    const modelsDir = join(tpDir, '..', 'models-empty');
    mkdirSync(modelsDir, { recursive: true });
    const watchTypesDir = join(tpDir, '..', 'watch-types-empty');
    mkdirSync(watchTypesDir, { recursive: true });
    return spawnSync(
      process.execPath,
      [
        VALIDATOR,
        `--content-dir=${partsDir}`,
        `--timepieces-dir=${tpDir}`,
        `--models-dir=${modelsDir}`,
        `--watch-types-dir=${watchTypesDir}`,
      ],
      { cwd: ROOT, encoding: 'utf8' },
    );
  };

  test('a valid timepiece entry passes', () => {
    const dest = fixtureDir();
    const tp = timepieceDir(validTimepiece());
    const r = runValidatorWithTimepieces(dest, tp);
    expect(r.status, r.stderr + r.stdout).toBe(0);
  });

  test('a timepiece with a jurisdiction-ported licence passes', () => {
    const dest = fixtureDir();
    const tp = timepieceDir(validTimepiece({ licence: 'CC BY-SA 2.0 fr' }));
    const r = runValidatorWithTimepieces(dest, tp);
    expect(r.status, r.stderr + r.stdout).toBe(0);
  });

  test('timepiece with a non-allowlisted image licence exits 1', () => {
    const dest = fixtureDir();
    const tp = timepieceDir(validTimepiece({ licence: 'All rights reserved' }));
    const r = runValidatorWithTimepieces(dest, tp);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/licence/i);
  });

  test('timepiece with zero sources exits 1', () => {
    const dest = fixtureDir();
    const content = validTimepiece()
      .replace('sources:\n  - label: Test Museum record\n    url: https://example.org/record\n', 'sources: []\n');
    const tp = timepieceDir(content);
    const r = runValidatorWithTimepieces(dest, tp);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/sources/i);
  });

  test('timepiece with an unknown relatedPart exits 1', () => {
    const dest = fixtureDir();
    const tp = timepieceDir(validTimepiece({ relatedPart: 'no-such-part' }));
    const r = runValidatorWithTimepieces(dest, tp);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/relatedPart|no-such-part/);
  });

  test('timepiece standfirst containing an em dash exits 1', () => {
    const dest = fixtureDir();
    const tp = timepieceDir(validTimepiece({ standfirst: 'A story — told briefly.' }));
    const r = runValidatorWithTimepieces(dest, tp);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/em dash|—/);
  });

  test('timepiece slug not matching its filename exits 1', () => {
    const dest = fixtureDir();
    const tp = timepieceDir(validTimepiece(), 'different-name.md');
    const r = runValidatorWithTimepieces(dest, tp);
    expect(r.status).toBe(1);
    expect(r.stderr + r.stdout).toMatch(/slug.*filename|must match/i);
  });
});
