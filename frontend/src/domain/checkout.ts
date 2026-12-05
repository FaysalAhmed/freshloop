import type { OrderConfirmationDto } from '../contracts/checkoutDto';
import type { BasketSummary } from './basket';
import { isAudienceContext, type AudienceContext } from './storefront';

export interface OrderConfirmationItem {
  productId: string;
  name: string;
  unit: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface OrderConfirmation {
  orderReference: string;
  createdAt: string;
  audience: AudienceContext;
  subtotalCents: number;
  savingsCents: number;
  items: OrderConfirmationItem[];
}

export interface CheckoutValidationResult {
  valid: boolean;
  reason?: string;
}

export function validateBasketForCheckout(
  summary: BasketSummary,
): CheckoutValidationResult {
  if (summary.isEmpty || summary.totalQuantity <= 0) {
    return {
      valid: false,
      reason: 'Add at least one in-stock item to your basket before checking out.',
    };
  }

  if (summary.hasOutOfStockItems) {
    return {
      valid: false,
      reason:
        'Remove out-of-stock items from your basket before completing checkout.',
    };
  }

  return { valid: true };
}

export function mapOrderConfirmationDtoToDomain(
  dto: OrderConfirmationDto,
): OrderConfirmation {
  return {
    orderReference: dto.order_reference,
    createdAt: dto.created_at,
    audience: isAudienceContext(dto.audience) ? dto.audience : 'new_customer',
    subtotalCents: dto.subtotal_cents,
    savingsCents: dto.savings_cents,
    items: dto.items.map((item) => ({
      productId: item.product_id,
      name: item.name,
      unit: item.unit,
      unitPriceCents: item.unit_price_cents,
      quantity: item.quantity,
      lineTotalCents: item.line_total_cents,
    })),
  };
}
