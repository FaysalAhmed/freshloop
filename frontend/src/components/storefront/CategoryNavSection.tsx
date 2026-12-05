import type { ProductCategory } from '../../domain/catalog';
import type { CategoryNavigationSection } from '../../domain/storefront';
import styles from './CategoryNavSection.module.css';

interface CategoryNavSectionProps {
  section: CategoryNavigationSection;
  activeCategory: ProductCategory | 'all';
  onSelectCategory: (category: ProductCategory | 'all') => void;
}

export function CategoryNavSection({
  section,
  activeCategory,
  onSelectCategory,
}: CategoryNavSectionProps) {
  if (section.categories.length === 0) {
    return null;
  }

  return (
    <section
      className={styles.section}
      aria-labelledby={`cat-nav-title-${section.id}`}
    >
      <div className={styles.header}>
        <h2 id={`cat-nav-title-${section.id}`} className={styles.title}>
          {section.title}
        </h2>
        {section.subtitle && (
          <p className={styles.subtitle}>{section.subtitle}</p>
        )}
      </div>

      <nav className={styles.nav} aria-label={section.title}>
        <button
          type="button"
          className={`${styles.pill} ${activeCategory === 'all' ? styles.active : ''}`}
          aria-pressed={activeCategory === 'all'}
          onClick={() => onSelectCategory('all')}
        >
          All groceries
        </button>

        {section.categories.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              className={`${styles.pill} ${isActive ? styles.active : ''}`}
              aria-pressed={isActive}
              onClick={() => onSelectCategory(cat.id)}
            >
              {cat.label}
            </button>
          );
        })}
      </nav>
    </section>
  );
}
