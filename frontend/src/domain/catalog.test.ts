import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTER_STATE,
  filterAndSortProducts,
  mapProductDtoToDomain,
  type Product,
} from './catalog';

const SAMPLE_PRODUCTS: Product[] = [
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
    id: 'apple-01',
    name: 'Honeycrisp Apples',
    category: 'produce',
    price_cents: 320,
    unit: '1 kg bag',
    stock_status: 'in_stock',
    artwork_key: 'apple',
    offer: { label: 'Weekly Pick', discounted_price_cents: 250 },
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
];

describe('filterAndSortProducts', () => {
  it('filters by trimmed case-insensitive search query', () => {
    const result = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      searchQuery: '  apple  ',
    });

    expect(result.map((p) => p.id)).toEqual(['apple-01']);
  });

  it('filters by category and availability together', () => {
    const result = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      category: 'produce',
      inStockOnly: true,
    });

    expect(result.map((p) => p.id)).toEqual(['apple-01']);
  });

  it('sorts by name ascending and descending', () => {
    const asc = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      sortBy: 'name-asc',
    });
    const desc = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      sortBy: 'name-desc',
    });

    expect(asc.map((p) => p.id)).toEqual([
      'apple-01',
      'milk-01',
      'avocado-01',
      'bread-01',
    ]);
    expect(desc.map((p) => p.id)).toEqual([
      'bread-01',
      'avocado-01',
      'milk-01',
      'apple-01',
    ]);
  });

  it('sorts by effective offer price low-to-high and high-to-low', () => {
    const lowToHigh = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      sortBy: 'price-asc',
    });
    const highToLow = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      sortBy: 'price-desc',
    });

    expect(lowToHigh.map((p) => p.id)).toEqual([
      'milk-01', // 185
      'apple-01', // 250 offer (was 320)
      'bread-01', // 275 offer (was 340)
      'avocado-01', // 295
    ]);
    expect(highToLow.map((p) => p.id)).toEqual([
      'avocado-01',
      'bread-01',
      'apple-01',
      'milk-01',
    ]);
  });

  it('returns an empty list when combined filters match no items', () => {
    const result = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...DEFAULT_FILTER_STATE,
      category: 'dairy',
      searchQuery: 'avocado',
    });

    expect(result).toEqual([]);
  });
});
