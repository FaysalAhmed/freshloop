import { formatCurrency } from '../../domain/money';
import styles from './MobileBasketBar.module.css';

interface MobileBasketBarProps {
  totalQuantity: number;
  subtotalCents: number;
  onOpenBasket: () => void;
}

export function MobileBasketBar({
  totalQuantity,
  subtotalCents,
  onOpenBasket,
}: MobileBasketBarProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.summary}>
        <span className={styles.count}>
          {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
        </span>
        <span className={styles.subtotal}>{formatCurrency(subtotalCents)}</span>
      </div>
      <button
        type="button"
        className={styles.button}
        onClick={onOpenBasket}
      >
        View basket
      </button>
    </div>
  );
}
