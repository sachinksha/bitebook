import { useFoodStore } from '../stores/foodStore';

export function useFoodData() {
  const store = useFoodStore();
  return store;
}
