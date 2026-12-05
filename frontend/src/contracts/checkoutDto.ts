import type { AudienceIdDto } from './pageConfigDto';

export interface CheckoutItemDto {
  product_id: string;
  quantity: number;
}

export interface CheckoutRequestDto {
  audience: AudienceIdDto;
  items: CheckoutItemDto[];
}

export interface OrderConfirmationItemDto {
  product_id: string;
  name: string;
  unit: string;
  unit_price_cents: number;
  quantity: number;
  line_total_cents: number;
}

export interface OrderConfirmationDto {
  order_reference: string;
  created_at: string;
  audience: AudienceIdDto;
  subtotal_cents: number;
  savings_cents: number;
  items: OrderConfirmationItemDto[];
}
