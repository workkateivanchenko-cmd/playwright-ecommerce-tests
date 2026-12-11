export interface Product {
  title: string;
  price: number;
  rating: number;
  reviews: number;
  url: string;
}

export const FILTER = { minRating: 4, minReviews: 5 };
export const RULE = { minFactor: 1.1, maxFactor: 0.65 };
export const TOP_LIMIT = 10;

export function filterProducts(products: Product[]): Product[] {
  return products.filter(
    (p) => p.rating >= FILTER.minRating && p.reviews >= FILTER.minReviews,
  );
}

export function cheapest(products: Product[], limit = TOP_LIMIT): Product[] {
  return [...products].sort((a, b) => a.price - b.price).slice(0, limit);
}

/** Bounds are based on the full, unfiltered list. */
export function priceBounds(allProducts: Product[]): { lower: number; upper: number } {
  const prices = allProducts.map((p) => p.price);
  return {
    lower: Math.min(...prices) * RULE.minFactor,
    upper: Math.max(...prices) * RULE.maxFactor,
  };
}
