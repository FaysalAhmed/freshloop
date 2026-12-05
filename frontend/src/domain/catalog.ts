import type { ProductDto } from '../contracts/catalogDto';

export type ProductCategory =
  | 'produce'
  | 'dairy'
  | 'bakery'
  | 'pantry'
  | 'meals'
  | 'snacks_drinks';

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  produce: 'Produce',
  dairy: 'Dairy & Eggs',
  bakery: 'Bakery',
  pantry: 'Pantry',
  meals: 'Quick Meals',
  snacks_drinks: 'Snacks & Drinks',
};

export type StockStatus = 'in_stock' | 'out_of_stock';

export interface ProductOffer {
  label: string;
  discountedPriceCents: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  priceCents: number;
  unit: string;
  stockStatus: StockStatus;
  isInStock: boolean;
  artworkKey: string;
  offer?: ProductOffer;
}

export type ProductSortOption =
  | 'name-asc'
  | 'name-desc'
  | 'price-asc'
  | 'price-desc';

export interface ProductFilterState {
  searchQuery: string;
  category: ProductCategory | 'all';
  inStockOnly: boolean;
  sortBy: ProductSortOption;
}

export const DEFAULT_FILTER_STATE: ProductFilterState = {
  searchQuery: '',
  category: 'all',
  inStockOnly: false,
  sortBy: 'name-asc',
};

const VALID_CATEGORIES = new Set<string>(Object.keys(CATEGORY_LABELS));

export function isProductCategory(value: string): value is ProductCategory {
  return VALID_CATEGORIES.has(value);
}

export function getEffectivePriceCents(product: Pick<Product, 'priceCents' | 'offer'>): number {
  return product.offer ? product.offer.discountedPriceCents : product.priceCents;
}

export function mapProductDtoToDomain(dto: ProductDto): Product {
  const category: ProductCategory = isProductCategory(dto.category)
    ? dto.category
    : 'pantry';
  const stockStatus: StockStatus =
    dto.stock_status === 'out_of_stock' ? 'out_of_stock' : 'in_stock';

  return {
    id: dto.id,
    name: dto.name,
    category,
    categoryLabel: CATEGORY_LABELS[category],
    priceCents: dto.price_cents,
    unit: dto.unit,
    stockStatus,
    isInStock: stockStatus === 'in_stock',
    artworkKey: dto.artwork_key,
    offer: dto.offer
      ? {
          label: dto.offer.label,
          discountedPriceCents: dto.offer.discounted_price_cents,
        }
      : undefined,
  };
}

export function hasActiveFilters(filters: ProductFilterState): boolean {
  return (
    filters.searchQuery.trim().length > 0 ||
    filters.category !== 'all' ||
    filters.inStockOnly ||
    filters.sortBy !== DEFAULT_FILTER_STATE.sortBy
  );
}

export function filterAndSortProducts(
  products: readonly Product[],
  filters: ProductFilterState,
): Product[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }
    if (filters.inStockOnly && !product.isInStock) {
      return false;
    }
    if (
      normalizedQuery.length > 0 &&
      !product.name.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
      case 'name-desc':
        return b.name.localeCompare(a.name) || a.id.localeCompare(b.id);
      case 'price-asc': {
        const diff = getEffectivePriceCents(a) - getEffectivePriceCents(b);
        return diff !== 0 ? diff : a.name.localeCompare(b.name);
      }
      case 'price-desc': {
        const diff = getEffectivePriceCents(b) - getEffectivePriceCents(a);
        return diff !== 0 ? diff : a.name.localeCompare(b.name);
      }
    }
  });
}
