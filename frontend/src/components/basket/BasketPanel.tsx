import type { BasketSummary } from '../../domain/basket';
import { validateBasketForCheckout } from '../../domain/checkout';
import { formatCurrency } from '../../domain/money';
import { ProductIllustration } from '../common/ProductIllustration';
import { QuantityStepper } from '../common/QuantityStepper';
import styles from './BasketPanel.module.css';

interface BasketPanelProps {
  summary: BasketSummary;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
  titleId?: string;
}

export function BasketPanel({
  summary,
  onIncrement,
  onDecrement,
  onRemove,
  onCheckout,
  titleId = 'basket-heading',
}: BasketPanelProps) {
  const checkoutValidation = validateBasketForCheckout(summary);

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          Your basket
        </h2>
        <span className={styles.itemBadge} aria-live="polite">
          {summary.totalQuantity}{' '}
          {summary.totalQuantity === 1 ? 'item' : 'items'}
        </span>
      </div>

      {summary.isEmpty ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>Your basket is empty</p>
          <p className={styles.emptyHint}>
            Add fresh produce, pantry staples, or quick meals to get started.
          </p>
        </div>
      ) : (
        <>
          <ul className={styles.list}>
            {summary.items.map((item) => (
              <li key={item.product.id} className={styles.item}>
                <div className={styles.itemTop}>
                  <ProductIllustration
                    artworkKey={item.product.artworkKey}
                    size="sm"
                  />
                  <div className={styles.itemInfo}>
                    <p className={styles.itemName}>{item.product.name}</p>
                    <p className={styles.itemMeta}>
                      {item.product.unit} · {formatCurrency(item.unitPriceCents)}
                    </p>
                  </div>
                  <p className={styles.lineTotal}>
                    {formatCurrency(item.lineTotalCents)}
                  </p>
                </div>

                <div className={styles.itemActions}>
                  <QuantityStepper
                    productName={item.product.name}
                    quantity={item.quantity}
                    onIncrement={() => onIncrement(item.product.id)}
                    onDecrement={() => onDecrement(item.product.id)}
                    disableIncrement={!item.product.isInStock}
                    compact
                  />
                  <button
                    type="button"
                    className={styles.removeButton}
                    onClick={() => onRemove(item.product.id)}
                    aria-label={`Remove ${item.product.name} from basket`}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className={styles.totals}>
            {summary.totalSavingsCents > 0 && (
              <div className={styles.savingsRow}>
                <span>Weekly offer savings</span>
                <span>−{formatCurrency(summary.totalSavingsCents)}</span>
              </div>
            )}
            <div className={styles.subtotalRow}>
              <span>Subtotal</span>
              <span className={styles.subtotalValue}>
                {formatCurrency(summary.subtotalCents)}
              </span>
            </div>
          </div>
        </>
      )}

      <div className={styles.footer}>
        {!checkoutValidation.valid && !summary.isEmpty && (
          <p className={styles.validationNote} role="alert">
            {checkoutValidation.reason}
          </p>
        )}
        <button
          type="button"
          className={styles.checkoutButton}
          disabled={!checkoutValidation.valid}
          onClick={onCheckout}
        >
          Proceed to checkout
        </button>
      </div>
    </div>
  );
}
