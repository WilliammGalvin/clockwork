import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Playwright specs (Tasks 3–5) run under `npm run test:e2e` /
    // `npm run test:visual` / `npm run test:a11y`, never Vitest.
    exclude: ['**/node_modules/**', '**/tests/e2e/**', '**/tests/visual/**', '**/tests/a11y/**'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/__tests__/**', 'src/**/*.test.ts'],
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      // Lines thresholds set at the measured baseline (2026-12-25, floored;
      // re-measured at Task 8: src/render lines now 50.76%). Ratchet upward only.
      thresholds: {
        'src/sim/**': { lines: 95 },
        'src/ui/**': { lines: 20 },
        'src/render/**': { lines: 46 },
      },
    },
  },
});
