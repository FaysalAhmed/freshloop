import { describe, expect, it } from 'vitest';
import {
  INITIAL_BASKET_STATE,
  basketReducer,
  selectBasketSummary,
} from './basket';
import { mapProductDtoToDomain, type Product } from './catalog';

const PRODUCTS: Product[] = [
  mapProductDtoToDomain({
    id: 'milk-01',
    name: 'Organic Whole Milk',
    category: 'dairy',
    price_cents: 185,
    unit: '1 L',
    stock_status: 'in_stock',
    artwork_key: 'milk',
  }),
  mapProductDtoToDomain({
    id: 'bread-01',
    name: 'Sourdough Country Loaf',
    category: 'bakery',
    price_cents: 340,
    unit: '750 g',
    stock_status: 'in_stock',
    artwork_key: 'bread',
    offer: { label: 'Save 19%', discounted_price_cents: 275 },
  }),
  mapProductDtoToDomain({
    id: 'avocado-01',
    name: 'Ripe Hass Avocados',
    category: 'produce',
    price_cents: 295,
    unit: '2 pack',
    stock_status: 'out_of_stock',
    artwork_key: 'avocado',
  }),
];

const catalogById = new Map(PRODUCTS.map((p) => [p.id, p]));

describe('basketReducer & selectBasketSummary', () => {
  it('adds items and increments existing items rather than duplicating', () => {
    let state = basketReducer(
      INITIAL_BASKET_STATE,
      { type: 'ADD_ITEM', productId: 'milk-01' },
      catalogById,
    );
    state = basketReducer(
      state,
      { type: 'ADD_ITEM', productId: 'milk-01' },
      catalogById,
    );

    expect(state.items).toEqual([{ productId: 'milk-01', quantity: 2 }]);
  });

  it('removes line item when decrementing quantity 1 and never allows negative quantities', () => {
    let state = basketReducer(
      INITIAL_BASKET_STATE,
      { type: 'ADD_ITEM', productId: 'milk-01' },
      catalogById,
    );
    state = basketReducer(
      state,
      { type: 'DECREMENT_ITEM', productId: 'milk-01' },
      catalogById,
    );

    expect(state.items).toEqual([]);

    const setZero = basketReducer(
      { items: [{ productId: 'milk-01', quantity: 2 }] },
      { type: 'SET_QUANTITY', productId: 'milk-01', quantity: -3 },
      catalogById,
    );
    expect(setZero.items).toEqual([]);
  });

  it('blocks adding or incrementing out-of-stock products', () => {
    const state = basketReducer(
      INITIAL_BASKET_STATE,
      { type: 'ADD_ITEM', productId: 'avocado-01' },
      catalogById,
    );

    expect(state.items).toEqual([]);
  });

  it('calculates line totals, savings, and subtotal accurately in integer cents', () => {
    const state = {
      items: [
        { productId: 'milk-01', quantity: 2 }, // 2 * 185 = 370
        { productId: 'bread-01', quantity: 3 }, // 3 * 275 = 825 (savings 3 * 65 = 195)
      ],
    };

    const summary = selectBasketSummary(state, catalogById);
    expect(summary.totalQuantity).toBe(5);
    expect(summary.subtotalCents).toBe(1195);
    expect(summary.totalSavingsCents).toBe(195);
    expect(summary.items[0]?.lineTotalCents).toBe(370);
    expect(summary.items[1]?.lineTotalCents).toBe(825);
  });
});
