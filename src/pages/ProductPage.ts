import { Page, expect } from '@playwright/test';

export class ProductPage {
  constructor(private readonly page: Page) {}

  /** Selects the first value in every radio group that has no default. */
  async chooseRequiredOptions(): Promise<void> {
    const groups = this.page.locator('.attributes ul.option-list');
    for (const group of await groups.all()) {
      const radios = group.locator('input[type="radio"]');
      if ((await radios.count()) > 0 && (await group.locator('input:checked').count()) === 0) {
        await radios.first().check();
      }
    }
  }

  /** Sum of extra charges, such as "[+15.00]", of all selected options. */
  async getSelectedSurcharge(): Promise<number> {
    const texts = await this.page.locator('.attributes').evaluate((root) => {
      const fromInputs = Array.from(root.querySelectorAll<HTMLInputElement>('input:checked')).map(
        (input) => root.querySelector(`label[for="${input.id}"]`)?.textContent ?? '',
      );
      const fromSelects = Array.from(root.querySelectorAll('select')).map(
        (select) => select.options[select.selectedIndex]?.textContent ?? '',
      );
      return [...fromInputs, ...fromSelects];
    });

    return texts.reduce((sum, text) => sum + Number(text.match(/\[\+([\d.]+)\]/)?.[1] ?? 0), 0);
  }

  async addToCart(): Promise<void> {
    const response = this.page.waitForResponse((r) =>
      r.url().includes('/addproducttocart/details/'),
    );
    await this.page.locator('.product-essential input.add-to-cart-button').click();
    const body = await (await response).json();
    expect(body.success, `Add to cart failed: ${JSON.stringify(body.message)}`).toBe(true);
  }
}
