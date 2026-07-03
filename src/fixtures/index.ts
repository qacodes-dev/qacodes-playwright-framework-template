import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { ApiClient } from '../utils/apiClient';
import { makeUser, type TestUser } from '../data/userFactory';
import { config } from '../config';

/**
 * fixtures/index.ts — the single composition layer. This is the ONLY module a
 * spec imports `test`/`expect` from. Fixtures are typed, lazy (instantiated only
 * when a test declares them), and reusable across files. They wire pages, an API
 * context, and test data into each test so specs stay pure steps + assertions.
 *
 * Prefer fixtures over `beforeEach`/`beforeAll` hooks for shared setup.
 */

export interface TestFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  /** Thin API context for setup/teardown and data hooks. */
  apiClient: ApiClient;
  /** A fresh, unique user per test — isolates parallel workers. */
  testUser: TestUser;
  /**
   * Authenticated entry point: logs in as the standard user and hands the test
   * an inventory page that is already past the login gate.
   */
  loginAsStandardUser: InventoryPage;
}

export const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  apiClient: async ({}, use) => {
    const client = await ApiClient.create(config.baseURL);
    await use(client);
    await client.dispose();
  },

  testUser: async ({}, use) => {
    await use(makeUser());
  },

  loginAsStandardUser: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(config.credentials.username, config.credentials.password);
    await inventoryPage.waitForReady();
    await use(inventoryPage);
  },
});

export { expect };
