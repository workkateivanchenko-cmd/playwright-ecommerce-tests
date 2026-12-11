import { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly counter: Locator;
  readonly rows: Locator;
  readonly itemName: Locator;
  readonly unitPrice: Locator;
  readonly subtotal: Locator;

  constructor(private readonly page: Page) {
    this.counter = page.locator('#topcartlink .cart-qty');
    this.rows = page.locator('.cart-item-row');
    this.itemName = this.rows.locator('a.product-name');
    this.unitPrice = this.rows.locator('.product-unit-price');
    this.subtotal = page.locator('.cart-total .product-price').first();
  }

  async open(): Promise<void> {
    await this.page.goto('https://demowebshop.tricentis.com/cart');
  }

  async proceedToCheckout(): Promise<void> {
    await this.page.locator('#termsofservice').check();
    await this.page.locator('#checkout').click();
  }
}
