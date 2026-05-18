import { useState, useCallback } from 'react';
import type { MealContextState, MadeByType, OrderType } from '../types';

const STORAGE_KEY = 'bitebook_mealContext';

const emptyContext: MealContextState = {
  mealType: null,
  madeByType: 'person' as MadeByType,
  orderType: 'dine-in' as OrderType,
};

const readStorage = (): string | null => {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const writeStorage = (value: string): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Ignore storage failures on restricted browsers/devices
  }
};

export function useMealContext() {
  const [context, setContextState] = useState<MealContextState>(() => {
    const stored = readStorage();
    return stored != null ? (JSON.parse(stored) as MealContextState) : emptyContext;
  });

  const setContext = useCallback((partial: Partial<MealContextState>) => {
    setContextState((prev) => {
      const next = { ...prev, ...partial };
      writeStorage(JSON.stringify(next));
      return next;
    });
  }, []);

  const resetContext = useCallback(() => {
    setContextState(emptyContext);
    writeStorage(JSON.stringify(emptyContext));
  }, []);

  return { context, setContext, resetContext };
}
