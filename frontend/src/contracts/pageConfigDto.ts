export type AudienceIdDto = 'new_customer' | 'frequent_shopper' | 'student';

export interface CategoryNavItemDto {
  id: string;
  label: string;
}

export interface RawSectionDto {
  id?: string;
  type: string;
  title?: string;
  subtitle?: string;
  cta_label?: string;
  cta_category?: string;
  badge?: string;
  product_ids?: string[];
  categories?: CategoryNavItemDto[];
}

export interface PageConfigDto {
  page: string;
  audience: string;
  sections: RawSectionDto[];
}

export type PageConfigsMapDto = Record<AudienceIdDto, PageConfigDto>;
