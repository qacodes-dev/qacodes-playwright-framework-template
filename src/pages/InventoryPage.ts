import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/**
 * InventoryPage — the products listing. Owns add-to-cart, sorting, and cart
 * navigation actions plus the locators the specs assert against.
 */
export class InventoryPage extends BasePage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    super(page, '/inventory.html');
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.sortDropdown = page.getByTestId('product-sort-container');
  }

  override async waitForReady(): Promise<void> {
    await this.title.waitFor({ state: 'visible' });
  }

  private itemByName(name: string): Locator {
    return this.items.filter({ hasText: name });
  }

  /** Add a single product to the cart by its display name. */
  async addItemToCart(name: string): Promise<void> {
    await this.itemByName(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  /** Remove a product from the cart directly on the inventory page. */
  async removeItemFromCart(name: string): Promise<void> {
    await this.itemByName(name).getByRole('button', { name: 'Remove' }).click();
  }

  /** Current cart badge count (0 when the badge is absent). */
  async cartCount(): Promise<number> {
    if ((await this.cartBadge.count()) === 0) return 0;
    return Number((await this.cartBadge.textContent())?.trim() ?? '0');
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  /** Read the visible product prices as numbers, in display order. */
  async prices(): Promise<number[]> {
    const raw = await this.itemPrices.allTextContents();
    return raw.map((value) => Number(value.replace(/[^0-9.]/g, '')));
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
