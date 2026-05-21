import { useMealContextStore } from '../stores/mealContextStore';

export function useMealContext() {
  const store = useMealContextStore();
  return store;
}
