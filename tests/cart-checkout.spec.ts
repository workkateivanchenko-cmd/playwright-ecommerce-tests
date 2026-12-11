import { test, expect } from '@playwright/test';
import { SearchPage } from '../src/pages/SearchPage';
import { ProductPage } from '../src/pages/ProductPage';
import { CartPage } from '../src/pages/CartPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { generateShippingData } from '../src/utils/dataGenerator';
import { parsePrice } from '../src/utils/money';

const SEARCH_QUERY = 'computer';
const SECOND_PRODUCT = 1;

test('guest buys the second product from search results', async ({ page }) => {
  const searchPage = new SearchPage(page);
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);

  const product = await test.step('Open the shop and search for a product', async () => {
    await searchPage.open();
    await searchPage.search(SEARCH_QUERY);
    return searchPage.getProduct(SECOND_PRODUCT);
  });

  const expectedPrice = await test.step('Add the second product to the cart', async () => {
    const needsOptions = await searchPage.addToCart(SECOND_PRODUCT);
    if (!needsOptions) return product.price;

    await expect(page).toHaveURL(new RegExp(`${product.path}$`));
    await productPage.chooseRequiredOptions();
    // The price in search results is the base price, selected options are added to it.
    const total = product.price + (await productPage.getSelectedSurcharge());
    await productPage.addToCart();
    return total;
  });

  await test.step('Mini-cart counter equals 1', async () => {
    await expect(cartPage.counter).toHaveText('(1)');
  });

  await test.step('Name, price and subtotal in the cart are correct', async () => {
    await cartPage.open();
    await expect(cartPage.rows).toHaveCount(1);
    await expect(cartPage.itemName).toHaveText(product.name);
    expect(parsePrice(await cartPage.unitPrice.innerText())).toBe(expectedPrice);
    expect(parsePrice(await cartPage.subtotal.innerText())).toBe(expectedPrice);
  });

  await test.step('Complete guest checkout', async () => {
    await cartPage.proceedToCheckout();
    await checkoutPage.continueAsGuest();
    await checkoutPage.fillBillingAddress(generateShippingData());
    await checkoutPage.completeRemainingSteps();
    await checkoutPage.confirmOrder();
  });

  await test.step('Order confirmation is shown', async () => {
    await expect(checkoutPage.confirmationTitle).toContainText('successfully processed');
    await expect(checkoutPage.orderDetails).toContainText(/Order number: \d+/);
  });
});
