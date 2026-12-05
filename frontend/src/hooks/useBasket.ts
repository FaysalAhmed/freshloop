import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  basketReducer,
  selectBasketSummary,
  selectProductQuantity,
  type BasketAction,
  type BasketState,
  type BasketSummary,
} from '../domain/basket';
import type { Product } from '../domain/catalog';
import {
  loadBasketFromStorage,
  saveBasketToStorage,
} from '../services/basketStorage';

export interface UseBasketResult {
  summary: BasketSummary;
  rawItemCount: number;
  addItem: (productId: string) => void;
  incrementItem: (productId: string) => void;
  decrementItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  clearBasket: () => void;
  getQuantity: (productId: string) => number;
  recoveredNotice: boolean;
  dismissRecoveredNotice: () => void;
}

export function useBasket(
  catalogById: ReadonlyMap<string, Product>,
): UseBasketResult {
  const [initialLoad] = useState(() => loadBasketFromStorage());
  const [state, setState] = useState<BasketState>({ items: initialLoad.items });
  const [recoveredNotice, setRecoveredNotice] = useState<boolean>(
    initialLoad.recoveredFromCorruption,
  );

  useEffect(() => {
    saveBasketToStorage(state.items);
  }, [state.items]);

  const dispatch = useCallback(
    (action: BasketAction) => {
      setState((prev) => basketReducer(prev, action, catalogById));
    },
    [catalogById],
  );

  const addItem = useCallback(
    (productId: string) => dispatch({ type: 'ADD_ITEM', productId }),
    [dispatch],
  );

  const incrementItem = useCallback(
    (productId: string) => dispatch({ type: 'INCREMENT_ITEM', productId }),
    [dispatch],
  );

  const decrementItem = useCallback(
    (productId: string) => dispatch({ type: 'DECREMENT_ITEM', productId }),
    [dispatch],
  );

  const removeItem = useCallback(
    (productId: string) => dispatch({ type: 'REMOVE_ITEM', productId }),
    [dispatch],
  );

  const clearBasket = useCallback(() => {
    dispatch({ type: 'CLEAR_BASKET' });
  }, [dispatch]);

  const dismissRecoveredNotice = useCallback(() => {
    setRecoveredNotice(false);
  }, []);

  const summary = useMemo(
    () => selectBasketSummary(state, catalogById),
    [state, catalogById],
  );

  const rawItemCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items],
  );

  const getQuantity = useCallback(
    (productId: string) => selectProductQuantity(state, productId),
    [state],
  );

  return {
    summary,
    rawItemCount,
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
    clearBasket,
    getQuantity,
    recoveredNotice,
    dismissRecoveredNotice,
  };
}
