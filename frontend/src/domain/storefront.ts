import type { PageConfigDto, RawSectionDto } from '../contracts/pageConfigDto';
import { isProductCategory, type ProductCategory } from './catalog';

export type StorefrontView = 'home' | 'catalog';

export type AudienceContext = 'new_customer' | 'frequent_shopper' | 'student';

export interface AudienceOption {
  id: AudienceContext;
  label: string;
  description: string;
}

export const AUDIENCE_OPTIONS: readonly AudienceOption[] = [
  {
    id: 'new_customer',
    label: 'New customer',
    description: 'Welcome offers & starter essentials',
  },
  {
    id: 'frequent_shopper',
    label: 'Frequent shopper',
    description: 'Weekly staples & repeat favourites',
  },
  {
    id: 'student',
    label: 'Student',
    description: 'Budget picks & quick meals',
  },
];

const VALID_AUDIENCES = new Set<string>(AUDIENCE_OPTIONS.map((o) => o.id));

export function isAudienceContext(value: string | null | undefined): value is AudienceContext {
  return typeof value === 'string' && VALID_AUDIENCES.has(value);
}

export interface BannerSection {
  id: string;
  type: 'banner';
  badge?: string;
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaCategory?: ProductCategory;
}

export interface CategoryNavItem {
  id: ProductCategory;
  label: string;
}

export interface CategoryNavigationSection {
  id: string;
  type: 'category_navigation';
  title: string;
  subtitle?: string;
  categories: CategoryNavItem[];
}

export interface ProductShelfSection {
  id: string;
  type: 'recommended' | 'recently_ordered' | 'product_collection';
  title: string;
  subtitle?: string;
  productIds: string[];
}

export interface UnknownSection {
  id: string;
  type: 'unknown';
  rawType: string;
}

export type StorefrontSection =
  | BannerSection
  | CategoryNavigationSection
  | ProductShelfSection
  | UnknownSection;

export interface StorefrontPage {
  page: string;
  audience: AudienceContext;
  sections: StorefrontSection[];
}

function mapRawSectionToDomain(raw: RawSectionDto, index: number): StorefrontSection {
  const id = raw.id && raw.id.trim().length > 0 ? raw.id : `${raw.type}-${index}`;

  switch (raw.type) {
    case 'banner':
      return {
        id,
        type: 'banner',
        badge: raw.badge,
        title: raw.title ?? 'Fresh groceries this week',
        subtitle: raw.subtitle,
        ctaLabel: raw.cta_label,
        ctaCategory:
          raw.cta_category && isProductCategory(raw.cta_category)
            ? raw.cta_category
            : undefined,
      };

    case 'category_navigation': {
      const categories: CategoryNavItem[] = (raw.categories ?? []).flatMap((item) =>
        isProductCategory(item.id)
          ? [{ id: item.id, label: item.label }]
          : [],
      );
      return {
        id,
        type: 'category_navigation',
        title: raw.title ?? 'Shop by category',
        subtitle: raw.subtitle,
        categories,
      };
    }

    case 'recommended':
    case 'recently_ordered':
    case 'product_collection':
      return {
        id,
        type: raw.type,
        title: raw.title ?? 'Featured selection',
        subtitle: raw.subtitle,
        productIds: Array.isArray(raw.product_ids) ? raw.product_ids : [],
      };

    default:
      return {
        id,
        type: 'unknown',
        rawType: raw.type,
      };
  }
}

export function mapPageConfigDtoToDomain(dto: PageConfigDto): StorefrontPage {
  const audience: AudienceContext = isAudienceContext(dto.audience)
    ? dto.audience
    : 'new_customer';

  return {
    page: dto.page || 'home',
    audience,
    sections: Array.isArray(dto.sections)
      ? dto.sections.map((raw, index) => mapRawSectionToDomain(raw, index))
      : [],
  };
}
