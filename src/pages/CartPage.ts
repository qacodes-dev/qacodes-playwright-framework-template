import type { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import type { TestUser } from '../data/userFactory';

/**
 * CartPage — the cart plus the multi-step checkout. Owns the actions for
 * reviewing items, removing them, and completing the order. Locators the specs
 * assert against (cart items, the completion header) are exposed as readonly
 * properties.
 */
export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  // Checkout — step one (customer information)
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;

  // Checkout — step two (overview) and completion
  readonly finishButton: Locator;
  readonly completeHeader: Locator;

  constructor(page: Page) {
    super(page, '/cart.html');
    this.cartItems = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');

    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');

    this.finishButton = page.getByTestId('finish');
    this.completeHeader = page.getByTestId('complete-header');
  }

  private itemByName(name: string): Locator {
    return this.cartItems.filter({ hasText: name });
  }

  async removeItem(name: string): Promise<void> {
    await this.itemByName(name).getByRole('button', { name: 'Remove' }).click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async startCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  /** Fill the checkout customer form and advance to the overview step. */
  async fillCustomerInfo(user: Pick<TestUser, 'firstName' | 'lastName' | 'postalCode'>): Promise<void> {
    await this.firstNameInput.fill(user.firstName);
    await this.lastNameInput.fill(user.lastName);
    await this.postalCodeInput.fill(user.postalCode);
    await this.continueButton.click();
  }

  /** Confirm the order from the overview step. */
  async finishCheckout(): Promise<void> {
    await this.finishButton.click();
  }
}
