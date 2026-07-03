import { test, expect } from '../src/fixtures';

/**
 * Checkout journey — the full login → inventory → cart → checkout path. Uses a
 * unique `testUser` from the data factory so parallel runs never collide.
 */
test.describe('Checkout', () => {
  test('completes an order end to end @regression @slow', async ({
    loginAsStandardUser: inventory,
    cartPage,
    testUser,
  }) => {
    await inventory.addItemToCart('Sauce Labs Backpack');
    await inventory.openCart();

    await cartPage.startCheckout();
    await cartPage.fillCustomerInfo(testUser);
    await cartPage.finishCheckout();

    await expect(cartPage.completeHeader).toHaveText('Thank you for your order!');
  });
});
