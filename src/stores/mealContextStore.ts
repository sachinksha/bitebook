import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface MealContext {
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | null;
  madeByType: 'person' | 'restaurant' | null;
  orderType: 'dine-in' | 'delivery' | null;
}

const STORAGE_KEY = 'bitebook_mealContext';

const loadContext = (): MealContext => {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : { mealType: null, madeByType: null, orderType: null };
  } catch {
    return { mealType: null, madeByType: null, orderType: null };
  }
};

const persistContext = (context: MealContext): void => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
};

export const useMealContextStore = defineStore('mealContext', () => {
  const context = ref<MealContext>(loadContext());

  const setContext = (newContext: Partial<MealContext>): void => {
    context.value = { ...context.value, ...newContext };
    persistContext(context.value);
  };

  const resetContext = (): void => {
    context.value = { mealType: null, madeByType: null, orderType: null };
    persistContext(context.value);
  };

  return {
    context,
    setContext,
    resetContext,
  };
});
