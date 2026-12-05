import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { mapProductDtoToDomain, type Product } from '../../domain/catalog';
import type { StorefrontSection } from '../../domain/storefront';
import { SectionRenderer } from './SectionRenderer';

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
  }),
];

const catalogById = new Map(PRODUCTS.map((p) => [p.id, p]));

describe('SectionRenderer', () => {
  it('renders sections in exact configured order, skips unknown types, and ignores missing product IDs', () => {
    const sections: StorefrontSection[] = [
      {
        id: 'banner-1',
        type: 'banner',
        title: 'Weekly Harvest Deals',
        subtitle: 'Save on seasonal staples',
      },
      {
        id: 'unknown-1',
        type: 'unknown',
        rawType: 'future_experiment',
      },
      {
        id: 'shelf-1',
        type: 'recently_ordered',
        title: 'Buy It Again',
        productIds: ['bread-01', 'non-existent-id'],
      },
      {
        id: 'nav-1',
        type: 'category_navigation',
        title: 'Quick Aisles',
        categories: [{ id: 'dairy', label: 'Dairy & Eggs' }],
      },
    ];

    render(
      <SectionRenderer
        sections={sections}
        catalogById={catalogById}
        activeCategory="all"
        onSelectCategory={vi.fn()}
        onBannerAction={vi.fn()}
        getQuantity={() => 0}
        onAdd={vi.fn()}
        onIncrement={vi.fn()}
        onDecrement={vi.fn()}
      />,
    );

    const headings = screen
      .getAllByRole('heading')
      .map((el) => el.textContent);

    expect(headings).toEqual([
      'Weekly Harvest Deals',
      'Buy It Again',
      'Sourdough Country Loaf',
      'Quick Aisles',
    ]);
    expect(screen.queryByText(/non-existent-id/i)).not.toBeInTheDocument();
  });
});
