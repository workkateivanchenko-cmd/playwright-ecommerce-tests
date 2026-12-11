export interface ShippingData {
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  city: string;
  address: string;
  zip: string;
  phone: string;
}

const pick = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)];
const digits = (length: number): string =>
  Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');

/** New data for every run, so orders never share the same guest. */
export function generateShippingData(): ShippingData {
  const firstName = pick(['Alex', 'Maria', 'Ivan', 'Olena', 'Taras']);
  const lastName = pick(['Tester', 'Shevchenko', 'Koval', 'Bondar']);
  const unique = `${Date.now()}${digits(3)}`;

  return {
    firstName,
    lastName,
    email: `qa.${unique}@example.com`,
    country: 'Ukraine',
    city: pick(['Kyiv', 'Lviv', 'Chernivtsi', 'Dnipro']),
    address: `${digits(2)} Test Street`,
    zip: digits(5),
    phone: `+38000${digits(7)}`,
  };
}
