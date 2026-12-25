import { defineConfig } from '@playwright/test';

/**
 * Playwright E2E against the built site served by `astro preview`
 * (plan Task 3). One Chromium project at the spec's named desktop
 * viewport (1440×900). Later tasks (visual/a11y) extend this config.
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: [['list']],
  outputDir: 'test-results',
  use: {
    baseURL: 'http://127.0.0.1:4321',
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
      'npm run build && (npx astro preview stop >/dev/null 2>&1 || true) && npx astro preview --background --port 4321 --host 127.0.0.1 && tail -f /dev/null',
    url: 'http://127.0.0.1:4321/',
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
