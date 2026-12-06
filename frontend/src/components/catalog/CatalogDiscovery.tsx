import {
  CATEGORY_LABELS,
  DEFAULT_FILTER_STATE,
  hasActiveFilters,
  type Product,
  type ProductCategory,
  type ProductFilterState,
  type ProductSortOption,
} from '../../domain/catalog';
import { ProductCard } from '../storefront/ProductCard';
import styles from './CatalogDiscovery.module.css';

interface CatalogDiscoveryProps {
  totalProductCount: number;
  filteredProducts: readonly Product[];
  filters: ProductFilterState;
  onFiltersChange: (next: ProductFilterState) => void;
  onResetFilters: () => void;
  getQuantity: (productId: string) => number;
  onAdd: (productId: string) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  isLoading: boolean;
}

const CATEGORY_ENTRIES = Object.entries(CATEGORY_LABELS) as Array<
  [ProductCategory, string]
>;

export function CatalogDiscovery({
  totalProductCount,
  filteredProducts,
  filters,
  onFiltersChange,
  onResetFilters,
  getQuantity,
  onAdd,
  onIncrement,
  onDecrement,
  isLoading,
}: CatalogDiscoveryProps) {
  const filtersActive = hasActiveFilters(filters);

  return (
    <section
      id="catalog"
      className={styles.section}
      aria-labelledby="catalog-heading"
    >
      <div className={styles.headingRow}>
        <div>
          <h1 id="catalog-heading" className={styles.heading}>
            Browse all groceries
          </h1>
          <p className={styles.subheading}>
            Search, filter by aisle or stock, and sort by name or price.
          </p>
        </div>

        {filtersActive && (
          <button
            type="button"
            className={styles.resetLink}
            onClick={onResetFilters}
          >
            Reset filters
          </button>
        )}
      </div>

      <div className={styles.controlsGrid}>
        <div className={styles.field}>
          <label htmlFor="catalog-search" className={styles.label}>
            Search products
          </label>
          <div className={styles.searchWrap}>
            <input
              id="catalog-search"
              type="search"
              className={styles.input}
              placeholder="Search milk, apples, sourdough..."
              value={filters.searchQuery}
              onChange={(event) =>
                onFiltersChange({
                  ...filters,
                  searchQuery: event.target.value,
                })
              }
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="catalog-category" className={styles.label}>
            Category
          </label>
          <select
            id="catalog-category"
            className={styles.select}
            value={filters.category}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                category: event.target.value as ProductCategory | 'all',
              })
            }
          >
            <option value="all">All categories</option>
            {CATEGORY_ENTRIES.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="catalog-sort" className={styles.label}>
            Sort by
          </label>
          <select
            id="catalog-sort"
            className={styles.select}
            value={filters.sortBy}
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                sortBy: event.target.value as ProductSortOption,
              })
            }
          >
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <div className={styles.checkboxField}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={filters.inStockOnly}
              onChange={(event) =>
                onFiltersChange({
                  ...filters,
                  inStockOnly: event.target.checked,
                })
              }
            />
            <span>In stock only</span>
          </label>
        </div>
      </div>

      <p className={styles.resultCount} aria-live="polite">
        {isLoading
          ? 'Loading grocery catalog...'
          : `Showing ${filteredProducts.length} of ${totalProductCount} products`}
      </p>

      {!isLoading && filteredProducts.length === 0 ? (
        <div className={styles.emptyState}>
          <h3 className={styles.emptyTitle}>No groceries match your filters</h3>
          <p className={styles.emptyBody}>
            Try clearing your search term or switching back to all categories.
          </p>
          <button
            type="button"
            className={styles.emptyResetButton}
            onClick={() => onFiltersChange(DEFAULT_FILTER_STATE)}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantity={getQuantity(product.id)}
              onAdd={onAdd}
              onIncrement={onIncrement}
              onDecrement={onDecrement}
            />
          ))}
        </div>
      )}
    </section>
  );
}
