import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { SITE_DOMAIN } from '../site.config';

describe('scaffold smoke', () => {
  test('SITE_DOMAIN is a string', () => {
    expect(typeof SITE_DOMAIN).toBe('string');
    expect(SITE_DOMAIN.length).toBeGreaterThan(0);
  });

  test('BaseLayout renders a title into the build output', () => {
    const output = 'dist/index.html';
    expect(existsSync(output)).toBe(true);
    expect(readFileSync(output, 'utf8')).toContain('<title>');
  });
});
