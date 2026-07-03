import type { ReporterDescription } from '@playwright/test';
import { config } from '../src/config';

/**
 * reporters/index.ts — reporter wiring, kept out of playwright.config.ts so the
 * framework core stays lean.
 *
 * Dual reporting:
 *   • `list`  — live console feedback while a run is in progress.
 *   • `html`  — built-in HTML report for fast local triage
 *               (`npx playwright show-report`).
 *   • `allure`— rich history, trends, and step-level detail
 *               (`npm run allure:serve`).
 *
 * Traces/videos/screenshots are captured on failure (see `use` in the config)
 * and surface inline in both reports.
 */
export function buildReporters(): ReporterDescription[] {
  const isCI = Boolean(process.env.CI);

  return [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: isCI ? 'never' : 'on-failure' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        suiteTitle: true,
        environmentInfo: {
          environment: config.name,
          baseURL: config.baseURL,
          node: process.version,
        },
      },
    ],
  ];
}
