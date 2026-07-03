import { rawEnv } from './env';

/**
 * index.ts — typed environment config. Resolves the active `ENV` into a single
 * `config` object (base URL, timeouts, credentials) that both the fixtures and
 * `playwright.config.ts` consume. Adding a new environment is one entry in
 * `PROFILES` — never a conditional scattered through the tests.
 */

export type EnvName = 'local' | 'staging' | 'prod';

export interface EnvironmentProfile {
  /** Default base URL for the environment. Overridden by `BASE_URL` when set. */
  baseURL: string;
  /** Per-action timeout (click, fill, …) in ms. */
  actionTimeout: number;
  /** Per-navigation timeout (goto) in ms. */
  navigationTimeout: number;
  /** Web-first assertion (`expect`) timeout in ms. */
  expectTimeout: number;
}

export interface EnvironmentConfig extends EnvironmentProfile {
  name: EnvName;
  credentials: {
    username: string;
    password: string;
  };
}

const PROFILES: Record<EnvName, EnvironmentProfile> = {
  local: {
    baseURL: 'https://www.saucedemo.com',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    expectTimeout: 10_000,
  },
  staging: {
    baseURL: 'https://staging.saucedemo.com',
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
    expectTimeout: 15_000,
  },
  prod: {
    baseURL: 'https://www.saucedemo.com',
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
    expectTimeout: 15_000,
  },
};

function resolveEnvName(value: string): EnvName {
  if (value === 'local' || value === 'staging' || value === 'prod') {
    return value;
  }
  throw new Error(
    `[config] Unknown ENV="${value}". Expected one of: ${Object.keys(PROFILES).join(', ')}.`,
  );
}

const activeEnv = resolveEnvName(rawEnv.ENV);
const profile = PROFILES[activeEnv];

/** Single source of truth for the active environment's runtime settings. */
export const config: EnvironmentConfig = {
  name: activeEnv,
  // `.env` BASE_URL is authoritative; the profile default is the fallback.
  baseURL: rawEnv.BASE_URL || profile.baseURL,
  actionTimeout: profile.actionTimeout,
  navigationTimeout: profile.navigationTimeout,
  expectTimeout: profile.expectTimeout,
  credentials: {
    username: rawEnv.TEST_USER_USERNAME,
    password: rawEnv.TEST_USER_PASSWORD,
  },
};

/** Parallel worker override (undefined → Playwright default). */
export const workers = rawEnv.WORKERS;

/** Whether browsers run headless (overridden by the `--headed` CLI flag). */
export const headless = rawEnv.HEADLESS;
