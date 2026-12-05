import styles from './QuantityStepper.module.css';

interface QuantityStepperProps {
  productName: string;
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disableIncrement?: boolean;
  compact?: boolean;
}

export function QuantityStepper({
  productName,
  quantity,
  onIncrement,
  onDecrement,
  disableIncrement = false,
  compact = false,
}: QuantityStepperProps) {
  return (
    <div
      className={`${styles.stepper} ${compact ? styles.compact : ''}`}
      role="group"
      aria-label={`Quantity controls for ${productName}`}
    >
      <button
        type="button"
        className={styles.button}
        onClick={onDecrement}
        aria-label={`Decrease quantity of ${productName}`}
      >
        −
      </button>
      <span
        className={styles.count}
        aria-label={`${quantity} in basket`}
      >
        {quantity}
      </span>
      <button
        type="button"
        className={styles.button}
        onClick={onIncrement}
        disabled={disableIncrement}
        aria-label={`Increase quantity of ${productName}`}
      >
        +
      </button>
    </div>
  );
}
