import { getEffectivePriceCents, type Product } from './catalog';
import { calculateLineTotalCents } from './money';

export interface BasketLineRecord {
  productId: string;
  quantity: number;
}

export interface BasketState {
  items: BasketLineRecord[];
}

export const INITIAL_BASKET_STATE: BasketState = {
  items: [],
};

export type BasketAction =
  | { type: 'HYDRATE'; items: BasketLineRecord[] }
  | { type: 'ADD_ITEM'; productId: string }
  | { type: 'INCREMENT_ITEM'; productId: string }
  | { type: 'DECREMENT_ITEM'; productId: string }
  | { type: 'SET_QUANTITY'; productId: string; quantity: number }
  | { type: 'REMOVE_ITEM'; productId: string }
  | { type: 'CLEAR_BASKET' };

export interface ResolvedBasketItem {
  product: Product;
  quantity: number;
  unitPriceCents: number;
  originalUnitPriceCents: number;
  lineTotalCents: number;
  lineSavingsCents: number;
}

export interface BasketSummary {
  items: ResolvedBasketItem[];
  totalQuantity: number;
  subtotalCents: number;
  totalSavingsCents: number;
  hasOutOfStockItems: boolean;
  isEmpty: boolean;
}

function sanitizeLineRecords(items: readonly BasketLineRecord[]): BasketLineRecord[] {
  const seen = new Set<string>();
  const sanitized: BasketLineRecord[] = [];

  for (const item of items) {
    if (
      typeof item.productId !== 'string' ||
      item.productId.trim().length === 0 ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0 ||
      seen.has(item.productId)
    ) {
      continue;
    }
    seen.add(item.productId);
    sanitized.push({ productId: item.productId, quantity: item.quantity });
  }

  return sanitized;
}

export function basketReducer(
  state: BasketState,
  action: BasketAction,
  catalogById: ReadonlyMap<string, Product>,
): BasketState {
  switch (action.type) {
    case 'HYDRATE':
      return { items: sanitizeLineRecords(action.items) };

    case 'CLEAR_BASKET':
      return INITIAL_BASKET_STATE;

    case 'REMOVE_ITEM':
      return {
        items: state.items.filter((item) => item.productId !== action.productId),
      };

    case 'ADD_ITEM':
    case 'INCREMENT_ITEM': {
      const product = catalogById.get(action.productId);
      if (!product || !product.isInStock) {
        return state;
      }

      const existing = state.items.find((item) => item.productId === action.productId);
      if (!existing) {
        return {
          items: [...state.items, { productId: action.productId, quantity: 1 }],
        };
      }

      return {
        items: state.items.map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      };
    }

    case 'DECREMENT_ITEM': {
      const existing = state.items.find((item) => item.productId === action.productId);
      if (!existing) {
        return state;
      }
      if (existing.quantity <= 1) {
        return {
          items: state.items.filter((item) => item.productId !== action.productId),
        };
      }
      return {
        items: state.items.map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        ),
      };
    }

    case 'SET_QUANTITY': {
      const nextQty = Math.floor(action.quantity);
      if (!Number.isFinite(action.quantity) || nextQty <= 0) {
        return {
          items: state.items.filter((item) => item.productId !== action.productId),
        };
      }

      const product = catalogById.get(action.productId);
      if (!product || !product.isInStock) {
        return state;
      }

      const existing = state.items.find((item) => item.productId === action.productId);
      if (!existing) {
        return {
          items: [...state.items, { productId: action.productId, quantity: nextQty }],
        };
      }

      return {
        items: state.items.map((item) =>
          item.productId === action.productId ? { ...item, quantity: nextQty } : item,
        ),
      };
    }
  }
}

export function selectProductQuantity(
  state: BasketState,
  productId: string,
): number {
  const found = state.items.find((item) => item.productId === productId);
  return found ? found.quantity : 0;
}

export function selectBasketSummary(
  state: BasketState,
  catalogById: ReadonlyMap<string, Product>,
): BasketSummary {
  const items: ResolvedBasketItem[] = [];
  let totalQuantity = 0;
  let subtotalCents = 0;
  let totalSavingsCents = 0;
  let hasOutOfStockItems = false;

  for (const record of state.items) {
    const product = catalogById.get(record.productId);
    if (!product || record.quantity <= 0) {
      continue;
    }

    if (!product.isInStock) {
      hasOutOfStockItems = true;
    }

    const unitPriceCents = getEffectivePriceCents(product);
    const originalUnitPriceCents = product.priceCents;
    const lineTotalCents = calculateLineTotalCents(unitPriceCents, record.quantity);
    const originalLineTotalCents = calculateLineTotalCents(
      originalUnitPriceCents,
      record.quantity,
    );
    const lineSavingsCents = Math.max(0, originalLineTotalCents - lineTotalCents);

    items.push({
      product,
      quantity: record.quantity,
      unitPriceCents,
      originalUnitPriceCents,
      lineTotalCents,
      lineSavingsCents,
    });

    totalQuantity += record.quantity;
    subtotalCents += lineTotalCents;
    totalSavingsCents += lineSavingsCents;
  }

  return {
    items,
    totalQuantity,
    subtotalCents,
    totalSavingsCents,
    hasOutOfStockItems,
    isEmpty: items.length === 0,
  };
}
