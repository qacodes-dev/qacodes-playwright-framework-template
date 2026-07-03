import { defineConfig, devices } from '@playwright/test';
import { config, workers, headless } from './src/config';
import { buildReporters } from './reporters';

/**
 * Framework core. Single source of truth for the browser × environment matrix,
 * parallelism, retries, timeouts, and reporters. Environment-specific values
 * (base URL, timeouts, credentials) are resolved by `src/config` from the
 * active `ENV` — no conditionals live here or in the tests.
 */
export default defineConfig({
  testDir: './tests',

  // Run tests in files in parallel, and files themselves in parallel.
  fullyParallel: true,

  // Fail the CI build if a `test.only` was committed by accident.
  forbidOnly: Boolean(process.env.CI),

  // Retry only in CI, to absorb genuine infra flakiness without masking bugs.
  retries: process.env.CI ? 2 : 0,

  // Undefined → Playwright's CPU-based default; override with WORKERS.
  ...(workers !== undefined ? { workers } : {}),

  timeout: 60_000,
  expect: { timeout: config.expectTimeout },

  reporter: buildReporters(),

  use: {
    baseURL: config.baseURL,
    headless,
    actionTimeout: config.actionTimeout,
    navigationTimeout: config.navigationTimeout,

    // Sauce Demo tags elements with `data-test`; make getByTestId target it.
    testIdAttribute: 'data-test',

    // Artifacts on failure only, to keep green runs cheap.
    trace: 'on-first-retry',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  // Config projects for the browser matrix. Select with `--project=<name>`.
  // The environment dimension is chosen via ENV → src/config profile.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
