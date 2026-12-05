import { getEffectivePriceCents, type Product } from '../../domain/catalog';
import { formatCurrency } from '../../domain/money';
import { ProductIllustration } from '../common/ProductIllustration';
import { QuantityStepper } from '../common/QuantityStepper';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  quantity: number;
  onAdd: (productId: string) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  layout?: 'grid' | 'shelf';
}

export function ProductCard({
  product,
  quantity,
  onAdd,
  onIncrement,
  onDecrement,
  layout = 'grid',
}: ProductCardProps) {
  const effectivePriceCents = getEffectivePriceCents(product);
  const hasOffer = Boolean(product.offer);

  return (
    <article
      className={`${styles.card} ${layout === 'shelf' ? styles.shelfCard : ''} ${
        !product.isInStock ? styles.outOfStockCard : ''
      }`}
    >
      <div className={styles.media}>
        <ProductIllustration artworkKey={product.artworkKey} />
        <div className={styles.badges}>
          {!product.isInStock ? (
            <span className={`${styles.badge} ${styles.outOfStockBadge}`}>
              Out of stock
            </span>
          ) : (
            product.offer && (
              <span className={`${styles.badge} ${styles.offerBadge}`}>
                {product.offer.label}
              </span>
            )
          )}
        </div>
      </div>

      <div className={styles.body}>
        <span className={styles.category}>{product.categoryLabel}</span>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.unit}>{product.unit}</p>
      </div>

      <div className={styles.footer}>
        <div className={styles.pricing}>
          <span className={styles.price}>
            {formatCurrency(effectivePriceCents)}
          </span>
          {hasOffer && (
            <span className={styles.originalPrice}>
              <span className="sr-only">Original price </span>
              {formatCurrency(product.priceCents)}
            </span>
          )}
        </div>

        <div className={styles.action}>
          {!product.isInStock ? (
            <button
              type="button"
              className={styles.addButton}
              disabled
              aria-label={`${product.name} is out of stock`}
            >
              Out of stock
            </button>
          ) : quantity > 0 ? (
            <QuantityStepper
              productName={product.name}
              quantity={quantity}
              onIncrement={() => onIncrement(product.id)}
              onDecrement={() => onDecrement(product.id)}
            />
          ) : (
            <button
              type="button"
              className={styles.addButton}
              onClick={() => onAdd(product.id)}
              aria-label={`Add ${product.name} to basket`}
            >
              Add to basket
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
