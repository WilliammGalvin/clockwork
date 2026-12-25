import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Playwright specs (Task 3) run under `npm run test:e2e`, never Vitest.
    exclude: ['**/node_modules/**', '**/tests/e2e/**'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/__tests__/**', 'src/**/*.test.ts'],
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: 'coverage',
      // Lines thresholds set at the measured baseline (2026-12-25, floored):
      // src/sim 95.48%, src/ui 20.76%, src/render 46.45%. Ratchet upward only.
      thresholds: {
        'src/sim/**': { lines: 95 },
        'src/ui/**': { lines: 20 },
        'src/render/**': { lines: 46 },
      },
    },
  },
});
