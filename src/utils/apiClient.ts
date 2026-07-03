import { request, type APIRequestContext, type APIResponse } from '@playwright/test';
import { logger } from './logger';

/**
 * apiClient.ts — a thin wrapper around Playwright's `APIRequestContext` for
 * API-assisted setup/teardown and data hooks. Setting up preconditions over the
 * API is faster and more stable than driving the UI.
 *
 * Sauce Demo has no public API, so this ships as the reusable pattern: the
 * `authenticated` fixture uses UI login, while this client is the seam teams
 * point at their own backend for seeding and cleanup.
 */
export class ApiClient {
  private constructor(private readonly ctx: APIRequestContext) {}

  static async create(
    baseURL: string,
    extraHeaders: Record<string, string> = {},
  ): Promise<ApiClient> {
    const ctx = await request.newContext({
      baseURL,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        ...extraHeaders,
      },
    });
    logger.debug(`ApiClient created for ${baseURL}`);
    return new ApiClient(ctx);
  }

  /** Escape hatch for callers that need the raw Playwright context. */
  get raw(): APIRequestContext {
    return this.ctx;
  }

  async get(path: string): Promise<APIResponse> {
    return this.ctx.get(path);
  }

  async post(path: string, data?: unknown): Promise<APIResponse> {
    return this.ctx.post(path, data === undefined ? undefined : { data });
  }

  async put(path: string, data?: unknown): Promise<APIResponse> {
    return this.ctx.put(path, data === undefined ? undefined : { data });
  }

  async delete(path: string): Promise<APIResponse> {
    return this.ctx.delete(path);
  }

  async dispose(): Promise<void> {
    await this.ctx.dispose();
  }
}
