import { useCallback, useMemo, useState } from 'react';
import { BasketDrawer } from './components/basket/BasketDrawer';
import { BasketPanel } from './components/basket/BasketPanel';
import { MobileBasketBar } from './components/basket/MobileBasketBar';
import { CatalogDiscovery } from './components/catalog/CatalogDiscovery';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { StatusBanner } from './components/common/StatusBanner';
import { Header } from './components/layout/Header';
import { SectionRenderer } from './components/storefront/SectionRenderer';
import {
  DEFAULT_FILTER_STATE,
  filterAndSortProducts,
  type ProductCategory,
  type ProductFilterState,
} from './domain/catalog';
import { isAudienceContext, type AudienceContext } from './domain/storefront';
import { useBasket } from './hooks/useBasket';
import { useStorefrontData } from './hooks/useStorefrontData';
import {
  defaultStorefrontService,
  type StorefrontService,
} from './services/storefrontService';
import styles from './App.module.css';

interface AppProps {
  service?: StorefrontService;
  initialAudience?: AudienceContext;
}

function readInitialAudience(fallback?: AudienceContext): AudienceContext {
  if (fallback) {
    return fallback;
  }
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('audience');
    if (isAudienceContext(param)) {
      return param;
    }
  }
  return 'new_customer';
}

function syncAudienceQueryParam(audience: AudienceContext): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('audience', audience);
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore history API restrictions cleanly.
  }
}

export function App({
  service = defaultStorefrontService,
  initialAudience,
}: AppProps) {
  const [audience, setAudience] = useState<AudienceContext>(() =>
    readInitialAudience(initialAudience),
  );
  const [filters, setFilters] = useState<ProductFilterState>(
    DEFAULT_FILTER_STATE,
  );
  const [isBasketDrawerOpen, setIsBasketDrawerOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const {
    catalog,
    catalogById,
    pageConfig,
    isLoadingConfig,
    isLoadingCatalog,
    configError,
    catalogError,
    retryConfig,
    retryCatalog,
  } = useStorefrontData(service, audience);

  const {
    summary,
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
    clearBasket,
    getQuantity,
    recoveredNotice,
    dismissRecoveredNotice,
  } = useBasket(catalogById);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(catalog, filters),
    [catalog, filters],
  );

  const handleAudienceChange = useCallback((nextAudience: AudienceContext) => {
    setAudience(nextAudience);
    syncAudienceQueryParam(nextAudience);
  }, []);

  const scrollToCatalog = useCallback(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const el = document.getElementById('catalog');
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectCategoryFromNav = useCallback(
    (category: ProductCategory | 'all') => {
      setFilters((prev) => ({ ...prev, category }));
      scrollToCatalog();
    },
    [scrollToCatalog],
  );

  const handleBannerAction = useCallback(
    (category?: ProductCategory) => {
      if (category) {
        setFilters((prev) => ({ ...prev, category }));
      }
      scrollToCatalog();
    },
    [scrollToCatalog],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTER_STATE);
  }, []);

  const handleOpenCheckout = useCallback(() => {
    setIsBasketDrawerOpen(false);
    setIsCheckoutOpen(true);
  }, []);

  const handleConfirmOrder = useCallback(() => {
    return service.submitCheckout({
      audience,
      items: summary.items.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      })),
    });
  }, [service, audience, summary.items]);

  return (
    <div className={styles.app}>
      <a href="#main-content" className="skip-link">
        Skip to storefront content
      </a>

      <Header
        audience={audience}
        onAudienceChange={handleAudienceChange}
        basketCount={summary.totalQuantity}
        basketSubtotalCents={summary.subtotalCents}
        onOpenBasket={() => setIsBasketDrawerOpen(true)}
      />

      <div className={styles.workspace}>
        <main id="main-content" className={styles.main}>
          {recoveredNotice && (
            <StatusBanner
              variant="warning"
              message="We cleared an unreadable saved basket entry and restored a clean basket."
              actionLabel="Dismiss"
              onAction={dismissRecoveredNotice}
            />
          )}

          {configError && (
            <StatusBanner
              variant="error"
              message={configError}
              actionLabel="Retry"
              onAction={retryConfig}
            />
          )}

          {isLoadingConfig && !pageConfig && (
            <StatusBanner
              variant="info"
              message="Loading personalized storefront sections..."
            />
          )}

          {pageConfig && (
            <SectionRenderer
              sections={pageConfig.sections}
              catalogById={catalogById}
              activeCategory={filters.category}
              onSelectCategory={handleSelectCategoryFromNav}
              onBannerAction={handleBannerAction}
              getQuantity={getQuantity}
              onAdd={addItem}
              onIncrement={incrementItem}
              onDecrement={decrementItem}
            />
          )}

          {catalogError ? (
            <StatusBanner
              variant="error"
              message={catalogError}
              actionLabel="Retry"
              onAction={retryCatalog}
            />
          ) : (
            <CatalogDiscovery
              totalProductCount={catalog.length}
              filteredProducts={filteredProducts}
              filters={filters}
              onFiltersChange={setFilters}
              onResetFilters={handleResetFilters}
              getQuantity={getQuantity}
              onAdd={addItem}
              onIncrement={incrementItem}
              onDecrement={decrementItem}
              isLoading={isLoadingCatalog}
            />
          )}
        </main>

        <aside className={styles.desktopBasket} aria-label="Shopping basket">
          <div className={styles.stickyBasket}>
            <BasketPanel
              summary={summary}
              onIncrement={incrementItem}
              onDecrement={decrementItem}
              onRemove={removeItem}
              onCheckout={handleOpenCheckout}
            />
          </div>
        </aside>
      </div>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.footerText}>
            FreshLoop Storefront — Static personalized storefront prototype.
          </p>
        </div>
      </footer>

      <MobileBasketBar
        totalQuantity={summary.totalQuantity}
        subtotalCents={summary.subtotalCents}
        onOpenBasket={() => setIsBasketDrawerOpen(true)}
      />

      <BasketDrawer
        isOpen={isBasketDrawerOpen}
        onClose={() => setIsBasketDrawerOpen(false)}
        summary={summary}
        onIncrement={incrementItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
        onCheckout={handleOpenCheckout}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        audience={audience}
        summary={summary}
        onConfirmOrder={handleConfirmOrder}
        onOrderConfirmed={clearBasket}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  );
}

export default App;
