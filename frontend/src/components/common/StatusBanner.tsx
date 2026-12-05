import styles from './StatusBanner.module.css';

interface StatusBannerProps {
  variant: 'info' | 'warning' | 'error';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StatusBanner({
  variant,
  message,
  actionLabel,
  onAction,
}: StatusBannerProps) {
  const role = variant === 'error' ? 'alert' : 'status';
  const variantClass =
    variant === 'error'
      ? styles.error
      : variant === 'warning'
        ? styles.warning
        : styles.info;

  return (
    <div className={`${styles.banner} ${variantClass}`} role={role}>
      <p className={styles.message}>{message}</p>
      {actionLabel && onAction && (
        <button type="button" className={styles.action} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
