import { test, expect } from '@playwright/test';
import { CatalogPage, Category } from '../src/pages/CatalogPage';
import { TOP_LIMIT, cheapest, filterProducts, priceBounds } from '../src/utils/productAnalysis';

const CATEGORIES: Category[] = ['laptops', 'tablets'];

for (const category of CATEGORIES) {
  test(`catalog analysis: ${category}`, async ({ page }, testInfo) => {
    const catalog = new CatalogPage(page);
    await catalog.open(category);

    const all = await catalog.collectProducts();
    expect(all.length, 'All products from the page are collected').toBe(
      await catalog.getDeclaredCount(),
    );

    const filtered = filterProducts(all);
    const top = cheapest(filtered);

    if (filtered.length < TOP_LIMIT) {
      console.warn(`[${category}] Only ${filtered.length} products passed the filter, showing all of them.`);
    }

    console.log(`\n[${category}] Cheapest products that passed the filter:`);
    console.table(
      top.map((p) => ({ Title: p.title, Price: p.price, Rating: p.rating, Reviews: p.reviews, URL: p.url })),
    );

    const { lower, upper } = priceBounds(all);
    let tooCheap = 0;
    let tooExpensive = 0;

    // Soft assertions: every product is checked, the test is marked as failed at the end.
    for (const p of top) {
      if (p.price <= lower) {
        tooCheap++;
        console.error(`[${category}] Too cheap: "${p.title}" $${p.price} <= $${lower.toFixed(2)}`);
      }
      if (p.price >= upper) {
        tooExpensive++;
        console.error(`[${category}] Too expensive: "${p.title}" $${p.price} >= $${upper.toFixed(2)}`);
      }
      expect.soft(p.price, `"${p.title}" is above min price * 1.1`).toBeGreaterThan(lower);
      expect.soft(p.price, `"${p.title}" is below max price * 0.65`).toBeLessThan(upper);
    }

    const statistics = {
      category,
      totalProducts: all.length,
      passedFilter: filtered.length,
      checkedTop: top.length,
      tooCheap,
      tooExpensive,
    };
    console.log(`[${category}] Statistics:`, statistics);

    await testInfo.attach(`${category}-report.json`, {
      body: JSON.stringify({ statistics, top }, null, 2),
      contentType: 'application/json',
    });
  });
}
