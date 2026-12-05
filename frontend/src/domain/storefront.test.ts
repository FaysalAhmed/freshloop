import { describe, expect, it } from 'vitest';
import { mapPageConfigDtoToDomain } from './storefront';

describe('mapPageConfigDtoToDomain', () => {
  it('preserves section order and maps unknown section types safely', () => {
    const page = mapPageConfigDtoToDomain({
      page: 'home',
      audience: 'student',
      sections: [
        {
          id: 'b1',
          type: 'banner',
          title: 'Student banner',
          cta_category: 'meals',
        },
        {
          id: 'mystery',
          type: 'flash_carousel_v9',
          title: 'Future promo widget',
        },
        {
          id: 'picks',
          type: 'product_collection',
          title: 'Budget Picks',
          product_ids: ['ramen-01', 'missing-id'],
        },
      ],
    });

    expect(page.audience).toBe('student');
    expect(page.sections.map((s) => s.type)).toEqual([
      'banner',
      'unknown',
      'product_collection',
    ]);
    expect(page.sections[1]).toEqual({
      id: 'mystery',
      type: 'unknown',
      rawType: 'flash_carousel_v9',
    });
  });

  it('falls back to new_customer when audience string is unrecognized', () => {
    const page = mapPageConfigDtoToDomain({
      page: 'home',
      audience: 'vip_unknown',
      sections: [],
    });

    expect(page.audience).toBe('new_customer');
  });
});
