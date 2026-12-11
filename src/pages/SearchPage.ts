import { Locator, Page, expect } from '@playwright/test';
import { parsePrice } from '../utils/money';

export interface FoundProduct {
  name: string;
  price: number;
  path: string;
}

export class SearchPage {
  private readonly results: Locator;

  constructor(private readonly page: Page) {
    this.results = page.locator('.search-results .product-item');
  }

  async open(): Promise<void> {
    await this.page.goto('https://demowebshop.tricentis.com/');
  }

  async search(query: string): Promise<void> {
    await this.page.locator('#small-searchterms').fill(query);
    await this.page.locator('input.search-box-button').click();
    await expect(this.results.first()).toBeVisible();
  }

  /** Index follows DOM order and starts from 0. */
  async getProduct(index: number): Promise<FoundProduct> {
    const link = this.results.nth(index).locator('.product-title a');
    const price = await this.results.nth(index).locator('.actual-price').innerText();

    return {
      name: (await link.innerText()).trim(),
      price: parsePrice(price),
      path: (await link.getAttribute('href')) ?? '',
    };
  }

  /**
   * Clicks "Add to cart" in the result list.
   * Returns true if the shop redirects to the product page to choose options.
   */
  async addToCart(index: number): Promise<boolean> {
    await this.results.nth(index).locator('input[value="Add to cart"]').click();

    const productPage = this.page.locator('.product-essential');
    const addedMessage = this.page.locator('#bar-notification.success');
    await expect(productPage.or(addedMessage)).toBeVisible();
    return productPage.isVisible();
  }
}
