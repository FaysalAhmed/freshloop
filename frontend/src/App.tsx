import { useCallback, useMemo, useState } from 'react';
import { BasketDrawer } from './components/basket/BasketDrawer';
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
import {
  isAudienceContext,
  type AudienceContext,
  type StorefrontView,
} from './domain/storefront';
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
  initialView?: StorefrontView;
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

function readInitialView(fallback?: StorefrontView): StorefrontView {
  if (fallback) {
    return fallback;
  }
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('view');
    if (param === 'catalog' || param === 'home') {
      return param;
    }
  }
  return 'home';
}

function syncViewQueryParam(view: StorefrontView): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    const url = new URL(window.location.href);
    if (view === 'catalog') {
      url.searchParams.set('view', 'catalog');
    } else {
      url.searchParams.delete('view');
    }
    window.history.replaceState(null, '', url.toString());
  } catch {
    // Ignore history API restrictions cleanly.
  }
}

export function App({
  service = defaultStorefrontService,
  initialAudience,
  initialView,
}: AppProps) {
  const [audience] = useState<AudienceContext>(() =>
    readInitialAudience(initialAudience),
  );
  const [activeView, setActiveView] = useState<StorefrontView>(() =>
    readInitialView(initialView),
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

  const scrollToTopOfMain = useCallback(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleViewChange = useCallback(
    (nextView: StorefrontView) => {
      setActiveView(nextView);
      syncViewQueryParam(nextView);
      scrollToTopOfMain();
    },
    [scrollToTopOfMain],
  );

  const handleSelectCategoryFromNav = useCallback(
    (category: ProductCategory | 'all') => {
      setFilters((prev) => ({ ...prev, category }));
      setActiveView('catalog');
      syncViewQueryParam('catalog');
      scrollToTopOfMain();
    },
    [scrollToTopOfMain],
  );

  const handleBannerAction = useCallback(
    (category?: ProductCategory) => {
      if (category) {
        setFilters((prev) => ({ ...prev, category }));
      }
      setActiveView('catalog');
      syncViewQueryParam('catalog');
      scrollToTopOfMain();
    },
    [scrollToTopOfMain],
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
        activeView={activeView}
        onViewChange={handleViewChange}
        basketCount={summary.totalQuantity}
        basketSubtotalCents={summary.subtotalCents}
        isBasketOpen={isBasketDrawerOpen}
        onOpenBasket={() => setIsBasketDrawerOpen(true)}
      />

      <div className={styles.workspace}>
        <main id="main-content" className={styles.main} tabIndex={-1}>
          {recoveredNotice && (
            <StatusBanner
              variant="warning"
              message="We cleared an unreadable saved basket entry and restored a clean basket."
              actionLabel="Dismiss"
              onAction={dismissRecoveredNotice}
            />
          )}

          {activeView === 'home' && (
            <>
              {configError && (
                <StatusBanner
                  variant="error"
                  message={configError}
                  actionLabel="Retry"
                  onAction={retryConfig}
                />
              )}

              {catalogError && (
                <StatusBanner
                  variant="error"
                  message={catalogError}
                  actionLabel="Retry"
                  onAction={retryCatalog}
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
            </>
          )}

          {activeView === 'catalog' && (
            <>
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
            </>
          )}
        </main>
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
