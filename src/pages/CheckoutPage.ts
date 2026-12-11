import { Locator, Page } from '@playwright/test';
import { ShippingData } from '../utils/dataGenerator';

export class CheckoutPage {
  readonly confirmationTitle: Locator;
  readonly orderDetails: Locator;

  constructor(private readonly page: Page) {
    this.confirmationTitle = page.locator('.order-completed .title');
    this.orderDetails = page.locator('.order-completed .details');
  }

  async continueAsGuest(): Promise<void> {
    await this.page.locator('input.checkout-as-guest-button').click();
  }

  async fillBillingAddress(data: ShippingData): Promise<void> {
    const field = (name: string) => this.page.locator(`#BillingNewAddress_${name}`);

    await field('FirstName').fill(data.firstName);
    await field('LastName').fill(data.lastName);
    await field('Email').fill(data.email);
    await field('CountryId').selectOption({ label: data.country });
    await field('City').fill(data.city);
    await field('Address1').fill(data.address);
    await field('ZipPostalCode').fill(data.zip);
    await field('PhoneNumber').fill(data.phone);
    await this.continueStep('billing');
  }

  /** Shipping address, shipping method, payment method and payment info keep default values. */
  async completeRemainingSteps(): Promise<void> {
    await this.continueStep('shipping');
    await this.continueStep('shipping-method');
    await this.continueStep('payment-method');
    await this.continueStep('payment-info');
  }

  async confirmOrder(): Promise<void> {
    await this.continueStep('confirm-order');
  }

  private async continueStep(step: string): Promise<void> {
    await this.page.locator(`#${step}-buttons-container input[type="button"]:not([value="Back"])`).click();
  }
}
