import type { Page, Locator } from '@playwright/test';

/**
 * BasePage — the shared base every Page Object extends. Common navigation and
 * wait helpers live here **once** so subclasses never copy-paste them; a
 * subclass adds only its page-specific locators and actions.
 *
 * Page Objects own locators and page-level actions. They must NOT contain
 * assertions or test data — that separation is what keeps the layers thin.
 */
export abstract class BasePage {
  protected readonly page: Page;

  /** Path relative to the configured `baseURL` (e.g. '/', '/inventory.html'). */
  protected readonly path: string;

  protected constructor(page: Page, path: string) {
    this.page = page;
    this.path = path;
  }

  /** Navigate to this page's path (resolved against `baseURL`) and wait for it. */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitForReady();
  }

  /**
   * Wait until the page is ready to be driven. Defaults to the DOM being
   * parsed; subclasses override to wait on a page-specific anchor element
   * (a web-first wait, never a hard sleep).
   */
  async waitForReady(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /** Current URL — handy for post-condition checks in specs. */
  url(): string {
    return this.page.url();
  }

  /**
   * Small shared helper: wait for a locator to be visible before returning it.
   * Uses Playwright's auto-retrying `waitFor`, not a fixed timeout.
   */
  protected async visible(locator: Locator): Promise<Locator> {
    await locator.waitFor({ state: 'visible' });
    return locator;
  }
}
