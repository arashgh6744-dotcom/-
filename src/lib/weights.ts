/**
 * AROMIST sells fragrance by weight.
 *
 * Every fragrance is ONE product with ONE price per gram and ONE shared stock
 * balance in grams. The four weights below are fixed purchase quantities, not
 * product variations: they never carry their own price or their own stock.
 */
export const WEIGHT_OPTIONS = [20, 30, 50, 100] as const;

export type Weight = (typeof WEIGHT_OPTIONS)[number];

export const MIN_WEIGHT = WEIGHT_OPTIONS[0];

/** Minutes a checkout reservation holds inventory before it may be released. */
export const RESERVATION_MINUTES = 15;

export function isWeight(value: unknown): value is Weight {
  return typeof value === 'number' && (WEIGHT_OPTIONS as readonly number[]).includes(value);
}

/** Final price is always derived — never read from the client. */
export function priceFor(pricePerGram: number, grams: number): number {
  return Math.max(0, Math.round(pricePerGram * grams));
}

/** Weight options that the remaining grams can actually fulfil. */
export function availableWeights(stockGrams: number): Weight[] {
  return WEIGHT_OPTIONS.filter((g) => g <= stockGrams);
}

export function isWeightAvailable(stockGrams: number, grams: number): boolean {
  return grams > 0 && grams <= stockGrams;
}
