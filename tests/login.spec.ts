import { test, expect } from '../src/fixtures';
import { config } from '../src/config';

/**
 * Login journey. Specs are steps + assertions only — no locators, no waits,
 * no setup wiring. Pages act; the spec asserts.
 */
test.describe('Login', () => {
  test('valid user reaches the products page @smoke', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(config.credentials.username, config.credentials.password);

    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('invalid credentials show an error @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('standard_user', 'wrong_password');

    await expect(loginPage.errorMessage).toContainText(
      'Username and password do not match',
    );
  });

  test('locked-out user is blocked @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('locked_out_user', config.credentials.password);

    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out');
  });
});
