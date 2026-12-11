import { Page, expect } from '@playwright/test';
import { parsePrice } from '../utils/money';
import { Product } from '../utils/productAnalysis';

const BASE_URL = 'https://webscraper.io/test-sites/e-commerce/allinone/computers';

export type Category = 'laptops' | 'tablets';

export class CatalogPage {
  constructor(private readonly page: Page) {}

  async open(category: Category): Promise<void> {
    await this.page.goto(`${BASE_URL}/${category}`);
    await expect(this.page.locator('.thumbnail').first()).toBeVisible();
  }

  /** Item count printed on the page, used to make sure no product is lost. */
  async getDeclaredCount(): Promise<number> {
    const text = await this.page.locator('.item-count').innerText();
    return Number(text.match(/\d+/)?.[0]);
  }

  async collectProducts(): Promise<Product[]> {
    const raw = await this.page.locator('.thumbnail').evaluateAll((cards) =>
      cards.map((card) => {
        const link = card.querySelector<HTMLAnchorElement>('a.title');
        return {
          title: link?.getAttribute('title') ?? '',
          url: link?.href ?? '',
          price: card.querySelector('.price')?.textContent ?? '',
          rating: card.querySelector('[data-rating]')?.getAttribute('data-rating') ?? '',
          reviews: card.querySelector('.review-count')?.textContent ?? '',
        };
      }),
    );

    return raw.map((item) => ({
      title: item.title,
      url: item.url,
      price: parsePrice(item.price),
      rating: Number(item.rating),
      reviews: Number(item.reviews.match(/\d+/)?.[0]),
    }));
  }
}
