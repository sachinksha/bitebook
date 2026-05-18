import { useMemo } from 'react';
import type { MealEntry, FilterConfig } from '../types';

export function useFilter(data: MealEntry[], filters: FilterConfig): MealEntry[] {
  return useMemo(() => {
    return data.filter((entry) => {
      if (filters.mealType != null && entry.meal !== filters.mealType) {
        return false;
      }

      if (filters.madeByType != null && entry.madeByType !== filters.madeByType) {
        return false;
      }

      if (
        filters.orderType != null &&
        entry.type === 'Ordered' &&
        entry.orderType !== filters.orderType
      ) {
        return false;
      }

      if (filters.foodSearch.trim().length > 0) {
        const searchLower = filters.foodSearch.toLowerCase();
        if (!entry.dish.toLowerCase().includes(searchLower)) {
          return false;
        }
      }

      return true;
    });
  }, [data, filters]);
}
