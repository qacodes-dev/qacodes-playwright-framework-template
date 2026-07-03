import { test, expect } from '../src/fixtures';

/**
 * Cart journey. Independent and order-agnostic so `--shard` splits cleanly and
 * workers can run any test in any order.
 */
test.describe('Cart', () => {
  test('an added item appears in the cart @smoke', async ({
    loginAsStandardUser: inventory,
    cartPage,
  }) => {
    await inventory.addItemToCart('Sauce Labs Backpack');
    await inventory.openCart();

    await expect(cartPage.cartItems).toHaveCount(1);
    await expect(cartPage.cartItems).toContainText('Sauce Labs Backpack');
  });

  test('removing the last item empties the cart @regression', async ({
    loginAsStandardUser: inventory,
    cartPage,
  }) => {
    await inventory.addItemToCart('Sauce Labs Backpack');
    await inventory.openCart();
    await expect(cartPage.cartItems).toHaveCount(1);

    await cartPage.removeItem('Sauce Labs Backpack');

    await expect(cartPage.cartItems).toHaveCount(0);
  });

  test('continue shopping returns to the inventory @regression', async ({
    loginAsStandardUser: inventory,
    cartPage,
  }) => {
    await inventory.openCart();
    await cartPage.continueShopping();

    await expect(inventory.title).toHaveText('Products');
  });
});
