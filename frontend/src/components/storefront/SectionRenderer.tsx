import type { Product, ProductCategory } from '../../domain/catalog';
import type { StorefrontSection } from '../../domain/storefront';
import { CategoryNavSection } from './CategoryNavSection';
import { ProductShelfSection } from './ProductShelfSection';
import { PromoBannerSection } from './PromoBannerSection';

interface SectionRendererProps {
  sections: readonly StorefrontSection[];
  catalogById: ReadonlyMap<string, Product>;
  activeCategory: ProductCategory | 'all';
  onSelectCategory: (category: ProductCategory | 'all') => void;
  onBannerAction: (category?: ProductCategory) => void;
  getQuantity: (productId: string) => number;
  onAdd: (productId: string) => void;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
}

export function SectionRenderer({
  sections,
  catalogById,
  activeCategory,
  onSelectCategory,
  onBannerAction,
  getQuantity,
  onAdd,
  onIncrement,
  onDecrement,
}: SectionRendererProps) {
  return (
    <>
      {sections.map((section) => {
        switch (section.type) {
          case 'banner':
            return (
              <PromoBannerSection
                key={section.id}
                section={section}
                onAction={onBannerAction}
              />
            );

          case 'category_navigation':
            return (
              <CategoryNavSection
                key={section.id}
                section={section}
                activeCategory={activeCategory}
                onSelectCategory={onSelectCategory}
              />
            );

          case 'recommended':
          case 'recently_ordered':
          case 'product_collection':
            return (
              <ProductShelfSection
                key={section.id}
                section={section}
                catalogById={catalogById}
                getQuantity={getQuantity}
                onAdd={onAdd}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
              />
            );

          case 'unknown':
            if (import.meta.env.DEV) {
              console.warn(
                `[FreshLoop] Skipping unknown storefront section type: "${section.rawType}"`,
              );
            }
            return null;
        }
      })}
    </>
  );
}
