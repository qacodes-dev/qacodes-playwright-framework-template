import * as path from 'node:path';
import * as dotenv from 'dotenv';

/**
 * env.ts — reads and validates `process.env` at startup and **fails fast** with
 * a clear error listing any missing required variable. Everything downstream
 * (config profiles, fixtures, playwright.config.ts) trusts these values.
 *
 * This is the only module that touches `process.env` directly.
 */

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const REQUIRED_VARS = [
  'ENV',
  'BASE_URL',
  'TEST_USER_USERNAME',
  'TEST_USER_PASSWORD',
] as const;

type RequiredVar = (typeof REQUIRED_VARS)[number];

function requireEnv(): Record<RequiredVar, string> {
  const missing = REQUIRED_VARS.filter(
    (key) => process.env[key] === undefined || process.env[key]!.trim() === '',
  );

  if (missing.length > 0) {
    throw new Error(
      `[config] Missing required environment variable(s): ${missing.join(', ')}.\n` +
        `Copy .env.example to .env and fill in the values (see README.md).`,
    );
  }

  return {
    ENV: process.env.ENV!,
    BASE_URL: process.env.BASE_URL!,
    TEST_USER_USERNAME: process.env.TEST_USER_USERNAME!,
    TEST_USER_PASSWORD: process.env.TEST_USER_PASSWORD!,
  };
}

const required = requireEnv();

function optionalNumber(value: string | undefined): number | undefined {
  if (value === undefined || value.trim() === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

export const rawEnv = {
  ...required,
  /** Optional worker override; undefined → Playwright's CPU-based default. */
  WORKERS: optionalNumber(process.env.WORKERS),
  /** Headed only when explicitly set to `false`. */
  HEADLESS: process.env.HEADLESS === undefined ? true : process.env.HEADLESS !== 'false',
} as const;
