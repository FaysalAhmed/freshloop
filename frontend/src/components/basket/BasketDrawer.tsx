import { useEffect, useRef } from 'react';
import type { BasketSummary } from '../../domain/basket';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { BasketPanel } from './BasketPanel';
import styles from './BasketDrawer.module.css';

interface BasketDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  summary: BasketSummary;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
}

export function BasketDrawer({
  isOpen,
  onClose,
  summary,
  onIncrement,
  onDecrement,
  onRemove,
  onCheckout,
}: BasketDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  useDialogFocus(isOpen, drawerRef);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        id="basket-sidebar"
        ref={drawerRef}
        tabIndex={-1}
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-basket-heading"
      >
        <div className={styles.drawerHeader}>
          <span className={styles.drawerLabel}>Basket summary</span>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close basket"
          >
            ✕
          </button>
        </div>
        <div className={styles.drawerBody}>
          <BasketPanel
            summary={summary}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
            onRemove={onRemove}
            onCheckout={onCheckout}
            titleId="drawer-basket-heading"
          />
        </div>
      </div>
    </div>
  );
}
