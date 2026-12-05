import { beforeEach, describe, expect, it } from 'vitest';
import {
  BASKET_STORAGE_KEY,
  clearBasketStorage,
  loadBasketFromStorage,
  saveBasketToStorage,
} from './basketStorage';

describe('basketStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('round-trips valid basket items through localStorage', () => {
    saveBasketToStorage([
      { productId: 'milk-01', quantity: 2 },
      { productId: 'bread-01', quantity: 1 },
    ]);

    const result = loadBasketFromStorage();
    expect(result).toEqual({
      items: [
        { productId: 'milk-01', quantity: 2 },
        { productId: 'bread-01', quantity: 1 },
      ],
      recoveredFromCorruption: false,
    });
  });

  it('recovers safely and clears corrupted JSON without throwing', () => {
    window.localStorage.setItem(BASKET_STORAGE_KEY, '{invalid-json');

    const result = loadBasketFromStorage();
    expect(result).toEqual({
      items: [],
      recoveredFromCorruption: true,
    });
    expect(window.localStorage.getItem(BASKET_STORAGE_KEY)).toBeNull();
  });

  it('drops invalid or negative entries and deduplicates product IDs', () => {
    window.localStorage.setItem(
      BASKET_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        items: [
          { productId: 'milk-01', quantity: 2 },
          { productId: 'milk-01', quantity: 9 },
          { productId: 'bad-qty', quantity: -1 },
          { productId: '', quantity: 1 },
        ],
      }),
    );

    const result = loadBasketFromStorage();
    expect(result).toEqual({
      items: [{ productId: 'milk-01', quantity: 2 }],
      recoveredFromCorruption: true,
    });

    clearBasketStorage();
    expect(window.localStorage.getItem(BASKET_STORAGE_KEY)).toBeNull();
  });
});
