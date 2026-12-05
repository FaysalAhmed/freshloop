export interface ProductOfferDto {
  label: string;
  discounted_price_cents: number;
}

export interface ProductDto {
  id: string;
  name: string;
  category: string;
  price_cents: number;
  unit: string;
  stock_status: 'in_stock' | 'out_of_stock';
  artwork_key: string;
  offer?: ProductOfferDto;
}

export interface CatalogResponseDto {
  currency: 'EUR';
  products: ProductDto[];
}
