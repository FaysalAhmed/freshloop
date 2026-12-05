import type { CatalogResponseDto } from '../contracts/catalogDto';
import type {
  CheckoutRequestDto,
  OrderConfirmationDto,
} from '../contracts/checkoutDto';
import type { PageConfigsMapDto } from '../contracts/pageConfigDto';
import catalogJson from '../data/catalog.json';
import pageConfigsJson from '../data/pageConfigs.json';
import {
  getEffectivePriceCents,
  mapProductDtoToDomain,
  type Product,
} from '../domain/catalog';
import {
  mapOrderConfirmationDtoToDomain,
  type OrderConfirmation,
} from '../domain/checkout';
import { calculateLineTotalCents } from '../domain/money';
import {
  mapPageConfigDtoToDomain,
  type AudienceContext,
  type StorefrontPage,
} from '../domain/storefront';

export interface StorefrontService {
  getPageConfig(
    audience: AudienceContext,
    signal?: AbortSignal,
  ): Promise<StorefrontPage>;
  getCatalog(signal?: AbortSignal): Promise<Product[]>;
  submitCheckout(
    request: CheckoutRequestDto,
    signal?: AbortSignal,
  ): Promise<OrderConfirmation>;
}

export interface StaticServiceOptions {
  delayMs?: number;
}

function waitWithAbort(delayMs: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Request aborted', 'AbortError'));
  }
  if (delayMs <= 0) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, delayMs);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function generateOrderReference(): string {
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  return `FL-${randomSuffix}`;
}

export function createStaticStorefrontService(
  options: StaticServiceOptions = {},
): StorefrontService {
  const delayMs = options.delayMs ?? 80;
  const catalogDto = catalogJson as CatalogResponseDto;
  const pageConfigsDto = pageConfigsJson as PageConfigsMapDto;

  return {
    async getPageConfig(audience, signal) {
      await waitWithAbort(delayMs, signal);
      const rawConfig = pageConfigsDto[audience] ?? pageConfigsDto.new_customer;
      return mapPageConfigDtoToDomain(rawConfig);
    },

    async getCatalog(signal) {
      await waitWithAbort(delayMs, signal);
      return catalogDto.products.map(mapProductDtoToDomain);
    },

    async submitCheckout(request, signal) {
      await waitWithAbort(delayMs, signal);

      if (!request.items || request.items.length === 0) {
        throw new Error('Cannot complete checkout with an empty basket.');
      }

      const products = catalogDto.products.map(mapProductDtoToDomain);
      const byId = new Map(products.map((p) => [p.id, p]));

      let subtotalCents = 0;
      let savingsCents = 0;

      const items = request.items.map((item) => {
        const product = byId.get(item.product_id);
        if (!product) {
          throw new Error(`Product "${item.product_id}" is no longer available.`);
        }
        if (!product.isInStock) {
          throw new Error(`"${product.name}" is currently out of stock.`);
        }
        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
          throw new Error(`Invalid quantity for "${product.name}".`);
        }

        const unitPriceCents = getEffectivePriceCents(product);
        const lineTotalCents = calculateLineTotalCents(unitPriceCents, item.quantity);
        const originalLineTotalCents = calculateLineTotalCents(
          product.priceCents,
          item.quantity,
        );

        subtotalCents += lineTotalCents;
        savingsCents += Math.max(0, originalLineTotalCents - lineTotalCents);

        return {
          product_id: product.id,
          name: product.name,
          unit: product.unit,
          unit_price_cents: unitPriceCents,
          quantity: item.quantity,
          line_total_cents: lineTotalCents,
        };
      });

      const confirmationDto: OrderConfirmationDto = {
        order_reference: generateOrderReference(),
        created_at: new Date().toISOString(),
        audience: request.audience,
        subtotal_cents: subtotalCents,
        savings_cents: savingsCents,
        items,
      };

      return mapOrderConfirmationDtoToDomain(confirmationDto);
    },
  };
}

export const defaultStorefrontService: StorefrontService =
  createStaticStorefrontService({ delayMs: 80 });
