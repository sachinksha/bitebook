import { ref } from 'vue';

export interface FilterState {
  mealType: string | null;
  madeByType: string | null;
  orderType: string | null;
  foodSearch: string;
}

export function useFilter() {
  const filter = ref<FilterState>({
    mealType: null,
    madeByType: null,
    orderType: null,
    foodSearch: '',
  });

  const setFilter = (key: keyof FilterState, value: unknown): void => {
    filter.value[key] = value as never;
  };

  const resetFilter = (): void => {
    filter.value = {
      mealType: null,
      madeByType: null,
      orderType: null,
      foodSearch: '',
    };
  };

  return {
    filter,
    setFilter,
    resetFilter,
  };
}
