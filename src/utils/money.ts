/** Converts "$295.99", "800.00" or "1,200.00" to a number. */
export function parsePrice(text: string): number {
  const value = Number(text.replace(/[^\d.]/g, ''));
  if (Number.isNaN(value) || text.trim() === '') {
    throw new Error(`Cannot parse price from "${text}"`);
  }
  return value;
}
