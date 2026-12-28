import { describe, expect, test } from 'vitest';
import {
  goingTrainKeyNumbers,
  keyNumbersFor,
  parseKeyNumberRows,
  parseKeyNumberSegment,
  READING_ORDER,
} from '../src/data/learn';
import { PART_BY_SLUG } from '../src/data/parts';

/** Parts whose single prose line carries no separable label/value pairs. */
const FALLBACK_SLUGS = ['hairspring', 'bridges-and-cocks', 'mainplate-and-jewels', 'dial'];

describe('parseKeyNumberSegment', () => {
  test('splits label-first lines at the first number', () => {
    expect(parseKeyNumberSegment('Wheel 80 teeth')).toEqual({
      label: 'Wheel',
      value: '80 teeth',
    });
    expect(parseKeyNumberSegment('Great wheel pitch radius 10.5 mm')).toEqual({
      label: 'Great wheel pitch radius',
      value: '10.5 mm',
    });
  });

  test('moves a trailing ≈ from the label to the value', () => {
    expect(parseKeyNumberSegment('healthy amplitude ≈290° (peak, one side)')).toEqual({
      label: 'healthy amplitude',
      value: '≈290° (peak, one side)',
    });
    expect(parseKeyNumberSegment('One turn ≈7 hours (canonical train)')).toEqual({
      label: 'One turn',
      value: '≈7 hours (canonical train)',
    });
  });

  test('splits colon lines at the colon', () => {
    expect(parseKeyNumberSegment('Stage ratios (canonical): 7 × 8 × 7.5 × 12')).toEqual({
      label: 'Stage ratios (canonical)',
      value: '7 × 8 × 7.5 × 12',
    });
  });

  test('number-first lines keep the numeric token as the value', () => {
    expect(parseKeyNumberSegment('1 hour per turn (canonical)')).toEqual({
      label: 'per turn (canonical)',
      value: '1 hour',
    });
    expect(parseKeyNumberSegment('12° per beat')).toEqual({
      label: 'per beat',
      value: '12°',
    });
    expect(parseKeyNumberSegment('720:1 centre→escape')).toEqual({
      label: 'centre→escape',
      value: '720:1',
    });
    expect(parseKeyNumberSegment('21,600 beats an hour')).toEqual({
      label: 'beats an hour',
      value: '21,600',
    });
  });

  test('returns null when no number can be separated', () => {
    expect(parseKeyNumberSegment('Flat spiral (this simulator)')).toBeNull();
    expect(parseKeyNumberSegment('None geared.')).toBeNull();
    expect(parseKeyNumberSegment('')).toBeNull();
  });
});

describe('parseKeyNumberRows over every part', () => {
  test('every number survives parsing, or the part is a known fallback', () => {
    for (const slug of READING_ORDER) {
      const def = PART_BY_SLUG.get(slug);
      const allLines = def ? keyNumbersFor(def) : goingTrainKeyNumbers();
      const rows = parseKeyNumberRows(allLines);
      if (rows === null) {
        expect(FALLBACK_SLUGS, slug).toContain(slug);
        continue;
      }
      expect(FALLBACK_SLUGS, slug).not.toContain(slug);
      const joined = rows.map((r) => `${r.label} ${r.value}`).join(' ');
      for (const line of allLines) {
        for (const num of line.match(/\d[\d,]*(?:\.\d+)?/g) ?? []) {
          expect(joined, `${slug}: ${num} from "${line}"`).toContain(num);
        }
      }
    }
  });

  test('packed non-geared lines split on · into one row per number', () => {
    const rows = parseKeyNumberRows([
      'Pallet span 60° (2½ teeth) · fork travel ≈10° · lift angle ≈52° · locking faces sit at ≈12° of draw.',
    ]);
    expect(rows).toEqual([
      { label: 'Pallet span', value: '60° (2½ teeth)' },
      { label: 'fork travel', value: '≈10°' },
      { label: 'lift angle', value: '≈52°' },
      { label: 'locking faces sit at', value: '≈12° of draw' },
    ]);
  });
});
