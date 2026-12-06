import { useEffect, useRef, useState } from 'react';
import type { BasketSummary } from '../../domain/basket';
import {
  validateBasketForCheckout,
  type OrderConfirmation,
} from '../../domain/checkout';
import { formatCurrency } from '../../domain/money';
import { AUDIENCE_OPTIONS, type AudienceContext } from '../../domain/storefront';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { StatusBanner } from '../common/StatusBanner';
import styles from './CheckoutModal.module.css';

interface CheckoutModalProps {
  isOpen: boolean;
  audience: AudienceContext;
  summary: BasketSummary;
  onConfirmOrder: () => Promise<OrderConfirmation>;
  onOrderConfirmed: () => void;
  onClose: () => void;
}

export function CheckoutModal({
  isOpen,
  audience,
  summary,
  onConfirmOrder,
  onOrderConfirmed,
  onClose,
}: CheckoutModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(isOpen, dialogRef);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(
    null,
  );

  useEffect(() => {
    if (!isOpen) {
      setIsSubmitting(false);
      setSubmitError(null);
      setConfirmation(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const audienceLabel =
    AUDIENCE_OPTIONS.find((opt) => opt.id === audience)?.label ?? audience;
  const validation = validateBasketForCheckout(summary);

  const handleConfirm = async () => {
    if (!validation.valid || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await onConfirmOrder();
      setConfirmation(result);
      onOrderConfirmed();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to submit your order. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
      >
        <div className={styles.header}>
          <h2 id="checkout-modal-title" className={styles.title}>
            {confirmation ? 'Order confirmed' : 'Checkout summary'}
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close checkout"
          >
            ✕
          </button>
        </div>

        <div className={styles.body}>
          {confirmation ? (
            <div className={styles.confirmation} aria-live="polite">
              <div className={styles.successBanner}>
                <p className={styles.successLabel}>Thank you for shopping with FreshLoop</p>
                <p className={styles.orderRef}>
                  Order reference: <strong>{confirmation.orderReference}</strong>
                </p>
              </div>

              <ul className={styles.summaryList}>
                {confirmation.items.map((item) => (
                  <li key={item.productId} className={styles.summaryRow}>
                    <span>
                      {item.quantity} × {item.name} ({item.unit})
                    </span>
                    <span className={styles.amount}>
                      {formatCurrency(item.lineTotalCents)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className={styles.totalRow}>
                <span>Order total</span>
                <span className={styles.totalValue}>
                  {formatCurrency(confirmation.subtotalCents)}
                </span>
              </div>

              <button
                type="button"
                className={styles.primaryButton}
                onClick={onClose}
              >
                Start new order
              </button>
            </div>
          ) : (
            <>
              <p className={styles.contextNote}>
                Storefront context: <strong>{audienceLabel}</strong>
              </p>

              {!validation.valid && validation.reason && (
                <StatusBanner variant="error" message={validation.reason} />
              )}

              {submitError && (
                <StatusBanner variant="error" message={submitError} />
              )}

              <ul className={styles.summaryList}>
                {summary.items.map((item) => (
                  <li key={item.product.id} className={styles.summaryRow}>
                    <span>
                      {item.quantity} × {item.product.name} ({item.product.unit})
                    </span>
                    <span className={styles.amount}>
                      {formatCurrency(item.lineTotalCents)}
                    </span>
                  </li>
                ))}
              </ul>

              {summary.totalSavingsCents > 0 && (
                <div className={styles.savingsRow}>
                  <span>Savings applied</span>
                  <span>−{formatCurrency(summary.totalSavingsCents)}</span>
                </div>
              )}

              <div className={styles.totalRow}>
                <span>Total</span>
                <span className={styles.totalValue}>
                  {formatCurrency(summary.subtotalCents)}
                </span>
              </div>

              <p className={styles.demoNote}>
                Demo checkout handoff — no real payment is processed.
              </p>

              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  Back to basket
                </button>
                <button
                  type="button"
                  className={styles.primaryButton}
                  disabled={!validation.valid || isSubmitting}
                  onClick={handleConfirm}
                >
                  {isSubmitting ? 'Submitting order...' : 'Confirm order'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
