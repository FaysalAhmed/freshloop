import type { BasketLineRecord } from '../domain/basket';

export const BASKET_STORAGE_KEY = 'freshloop.basket.v1';

interface PersistedBasketPayload {
  version: 1;
  items: BasketLineRecord[];
}

export interface LoadBasketResult {
  items: BasketLineRecord[];
  recoveredFromCorruption: boolean;
}

function isValidLineRecord(value: unknown): value is BasketLineRecord {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.productId === 'string' &&
    candidate.productId.trim().length > 0 &&
    typeof candidate.quantity === 'number' &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity > 0
  );
}

export function loadBasketFromStorage(): LoadBasketResult {
  if (typeof window === 'undefined') {
    return { items: [], recoveredFromCorruption: false };
  }

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(BASKET_STORAGE_KEY);
  } catch {
    return { items: [], recoveredFromCorruption: false };
  }

  if (raw === null || raw.trim() === '') {
    return { items: [], recoveredFromCorruption: false };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      clearBasketStorage();
      return { items: [], recoveredFromCorruption: true };
    }

    const payload = parsed as Record<string, unknown>;
    if (payload.version !== 1 || !Array.isArray(payload.items)) {
      clearBasketStorage();
      return { items: [], recoveredFromCorruption: true };
    }

    const validItems: BasketLineRecord[] = [];
    const seenIds = new Set<string>();
    let hadInvalidItem = false;

    for (const entry of payload.items) {
      if (!isValidLineRecord(entry) || seenIds.has(entry.productId)) {
        hadInvalidItem = true;
        continue;
      }
      seenIds.add(entry.productId);
      validItems.push({
        productId: entry.productId,
        quantity: entry.quantity,
      });
    }

    if (hadInvalidItem && validItems.length === 0) {
      clearBasketStorage();
    }

    return {
      items: validItems,
      recoveredFromCorruption: hadInvalidItem,
    };
  } catch {
    clearBasketStorage();
    return { items: [], recoveredFromCorruption: true };
  }
}

export function saveBasketToStorage(items: readonly BasketLineRecord[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  const payload: PersistedBasketPayload = {
    version: 1,
    items: items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    })),
  };

  try {
    window.localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private browsing errors cleanly.
  }
}

export function clearBasketStorage(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(BASKET_STORAGE_KEY);
  } catch {
    // Ignore storage errors cleanly.
  }
}
