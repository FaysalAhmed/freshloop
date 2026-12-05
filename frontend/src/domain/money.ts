const euroFormatter = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;
  return euroFormatter.format(safeCents / 100);
}

export function calculateLineTotalCents(
  unitPriceCents: number,
  quantity: number,
): number {
  if (!Number.isFinite(unitPriceCents) || !Number.isFinite(quantity) || quantity <= 0) {
    return 0;
  }
  return Math.round(unitPriceCents) * Math.floor(quantity);
}
