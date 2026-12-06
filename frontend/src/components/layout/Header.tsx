import type { StorefrontView } from '../../domain/storefront';
import { formatCurrency } from '../../domain/money';
import styles from './Header.module.css';

interface HeaderProps {
  activeView: StorefrontView;
  onViewChange: (view: StorefrontView) => void;
  basketCount: number;
  basketSubtotalCents: number;
  isBasketOpen: boolean;
  onOpenBasket: () => void;
}

export function Header({
  activeView,
  onViewChange,
  basketCount,
  basketSubtotalCents,
  isBasketOpen,
  onOpenBasket,
}: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a
          href="#main-content"
          className={styles.brand}
          onClick={(event) => {
            event.preventDefault();
            onViewChange('home');
          }}
        >
          <span className={styles.logoMark} aria-hidden="true">
            <svg viewBox="0 0 24 24" className={styles.logoSvg}>
              <path
                d="M5 17C5 9.5 11 5 19 5c0 8-4.5 14-12 14l-2-2Z"
                fill="currentColor"
              />
              <path
                d="M6 18L15 9"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className={styles.brandText}>
            <span className={styles.brandName}>FreshLoop</span>
            <span className={styles.brandTagline}>Fresh groceries</span>
          </span>
        </a>

        <nav className={styles.primaryNav} aria-label="Primary navigation">
          <button
            type="button"
            className={`${styles.navButton} ${activeView === 'home' ? styles.navButtonActive : ''}`}
            aria-current={activeView === 'home' ? 'page' : undefined}
            onClick={() => onViewChange('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={`${styles.navButton} ${activeView === 'catalog' ? styles.navButtonActive : ''}`}
            aria-current={activeView === 'catalog' ? 'page' : undefined}
            onClick={() => onViewChange('catalog')}
          >
            Browse groceries
          </button>
        </nav>

        <div className={styles.controls}>
          <button
            type="button"
            className={styles.basketButton}
            onClick={onOpenBasket}
            aria-expanded={isBasketOpen}
            aria-controls="basket-sidebar"
            aria-label={`Open basket, ${basketCount} ${basketCount === 1 ? 'item' : 'items'}, subtotal ${formatCurrency(basketSubtotalCents)}`}
          >
            <span className={styles.basketIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                <path
                  d="M4 9h16l-1.5 10h-13L4 9Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.5 9 12 4.5 15.5 9"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className={styles.basketLabel}>Basket</span>
            <span className={styles.basketMeta}>
              <span className={styles.basketCount}>{basketCount}</span>
              <span className={styles.basketTotal}>
                {formatCurrency(basketSubtotalCents)}
              </span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
