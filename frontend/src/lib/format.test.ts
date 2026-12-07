import { describe, expect, it } from 'vitest';
import { formatStock, formatUsd } from './format';

describe('formatUsd', () => {
  it('formats a USD amount with two decimals', () => {
    expect(formatUsd(45.9)).toBe('$45.90');
  });

  it('keeps thousands separators', () => {
    expect(formatUsd(1299)).toBe('$1,299.00');
  });
});

describe('formatStock', () => {
  it('describes several available units', () => {
    expect(formatStock(7)).toBe('Disponibles: 7 unidades');
  });

  it('uses the singular for a single available unit', () => {
    expect(formatStock(1)).toBe('Disponible: 1 unidad');
  });

  it('marks zero units as sold out', () => {
    expect(formatStock(0)).toBe('Agotado');
  });
});
