import type { ProductCategory } from '../../domain/catalog';
import type { BannerSection } from '../../domain/storefront';
import styles from './PromoBannerSection.module.css';

interface PromoBannerSectionProps {
  section: BannerSection;
  onAction: (category?: ProductCategory) => void;
}

export function PromoBannerSection({
  section,
  onAction,
}: PromoBannerSectionProps) {
  return (
    <section
      className={styles.banner}
      aria-labelledby={`banner-title-${section.id}`}
    >
      <div className={styles.content}>
        {section.badge && <span className={styles.badge}>{section.badge}</span>}
        <h1 id={`banner-title-${section.id}`} className={styles.title}>
          {section.title}
        </h1>
        {section.subtitle && (
          <p className={styles.subtitle}>{section.subtitle}</p>
        )}
      </div>
      {section.ctaLabel && (
        <div className={styles.ctaWrap}>
          <button
            type="button"
            className={styles.ctaButton}
            onClick={() => onAction(section.ctaCategory)}
          >
            {section.ctaLabel}
          </button>
        </div>
      )}
    </section>
  );
}
