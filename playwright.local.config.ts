import { defineConfig } from '@playwright/test';

/**
 * Playwright E2E + visual regression against the built site served by
 * `astro preview` (plan Tasks 3–4). Chromium projects at the spec's
 * named desktop viewport (1440×900): `e2e` (tests/e2e) and `visual`
 * (tests/visual, baselines in tests/visual/__snapshots__). The visual
 * project emulates prefers-reduced-motion so landing gears and caption
 * reveals are at rest in screenshots.
 */
export default defineConfig({
  testDir: './tests',
  snapshotDir: 'tests/visual/__snapshots__',
  snapshotPathTemplate: '{snapshotDir}/{arg}{ext}',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: [['list']],
  outputDir: 'test-results',
  projects: [
    {
      name: 'e2e',
      testDir: './tests/e2e',
      testMatch: '**/*.spec.ts',
    },
    {
      name: 'visual',
      testDir: './tests/visual',
      testMatch: '**/*.spec.ts',
      use: { reducedMotion: 'reduce' },
    },
    {
      name: 'a11y',
      testDir: './tests/a11y',
      testMatch: '**/*.spec.ts',
    },
  ],
  use: {
    baseURL: 'http://127.0.0.1:4399',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      // Software WebGL (SwiftShader) for headless Chromium: enough for the
      // probe/renderer to initialise; perf gates stay manual per spec.
      args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
    },
  },
  webServer: {
    // `astro preview` daemonises when stdout is not a TTY, which
    // Playwright reads as an early exit; start it backgrounded and keep
    // this process alive with tail. Stale servers are stopped first so
    // every run serves the just-built dist/.
    command:
      'npm run build && (npx astro preview stop >/dev/null 2>&1 || true) && npx astro preview --background --port 4399 --host 127.0.0.1 && tail -f /dev/null',
    url: 'http://127.0.0.1:4399/',
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
