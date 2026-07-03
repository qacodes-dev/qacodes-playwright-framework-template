import { test, expect } from '../src/fixtures';

/**
 * Inventory journey. Uses the `loginAsStandardUser` fixture, which hands back an
 * already-authenticated inventory page — no login boilerplate in the spec.
 */
test.describe('Inventory', () => {
  test('all products render @smoke', async ({ loginAsStandardUser: inventory }) => {
    await expect(inventory.title).toHaveText('Products');
    await expect(inventory.items).toHaveCount(6);
  });

  test('adding an item updates the cart badge @regression', async ({
    loginAsStandardUser: inventory,
  }) => {
    await expect(inventory.cartBadge).toHaveCount(0);

    await inventory.addItemToCart('Sauce Labs Backpack');

    await expect(inventory.cartBadge).toHaveText('1');
  });

  test('sorting by price shows the cheapest item first @regression', async ({
    loginAsStandardUser: inventory,
  }) => {
    await inventory.sortBy('lohi');

    const prices = await inventory.prices();
    const ascending = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(ascending);
  });
});
