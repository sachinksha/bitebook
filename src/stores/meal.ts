import { defineStore } from 'pinia';
import { ref } from 'vue';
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

export const useMealStore = defineStore('meal', () => {
  const stored = readStorage();
  const context = ref<MealContextState>(
    stored !== null ? (JSON.parse(stored) as MealContextState) : { ...emptyContext },
  );

  const setContext = (partial: Partial<MealContextState>): void => {
    context.value = { ...context.value, ...partial };
    writeStorage(JSON.stringify(context.value));
  };

  const resetContext = (): void => {
    context.value = { ...emptyContext };
    writeStorage(JSON.stringify(emptyContext));
  };

  return { context, setContext, resetContext };
});
