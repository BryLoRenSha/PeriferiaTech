const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUsd(value: number): string {
  return usdFormatter.format(value);
}

export function formatStock(quantity: number): string {
  if (quantity <= 0) {
    return 'Agotado';
  }
  if (quantity === 1) {
    return 'Disponible: 1 unidad';
  }
  return `Disponibles: ${quantity} unidades`;
}

export function isSoldOut(quantity: number): boolean {
  return quantity <= 0;
}
