import type { Product } from '../../domain/catalog';
import type { ProductShelfSection as ProductShelfSectionModel } from '../../domain/storefront';
import { ProductCard } from './ProductCard';
import styles from './ProductShelfSection.module.css';

interface ProductShelfSectionProps {
  section: ProductShelfSectionModel;
  catalogById: ReadonlyMap<string, Product>;
  getQuantity: (productId: string) => number;
  onAdd: (productId: string) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
}

function getEyebrowLabel(type: ProductShelfSectionModel['type']): string | null {
  switch (type) {
    case 'recently_ordered':
      return 'Buy again';
    case 'recommended':
      return 'Picked for you';
    case 'product_collection':
      return null;
  }
}

export function ProductShelfSection({
  section,
  catalogById,
  getQuantity,
  onAdd,
  onIncrement,
  onDecrement,
}: ProductShelfSectionProps) {
  const resolvedProducts = section.productIds.flatMap((productId) => {
    const product = catalogById.get(productId);
    return product ? [product] : [];
  });

  if (resolvedProducts.length === 0) {
    return null;
  }

  const eyebrow = getEyebrowLabel(section.type);

  return (
    <section
      className={styles.section}
      aria-labelledby={`shelf-title-${section.id}`}
    >
      <div className={styles.header}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h2 id={`shelf-title-${section.id}`} className={styles.title}>
          {section.title}
        </h2>
        {section.subtitle && (
          <p className={styles.subtitle}>{section.subtitle}</p>
        )}
      </div>

      <div className={styles.shelf}>
        {resolvedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            quantity={getQuantity(product.id)}
            onAdd={onAdd}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
            layout="shelf"
          />
        ))}
      </div>
    </section>
  );
}
