import { useMemo } from 'react';
import type { MealEntry, SortConfig, MealType } from '../types';

const MEAL_ORDER: Record<MealType, number> = { Breakfast: 0, Lunch: 1, Dinner: 2 };

export function useSort(data: MealEntry[], sortConfig: SortConfig): MealEntry[] {
  return useMemo(() => {
    if (!sortConfig.field) return data;

    const sorted = [...data];
    const { field, direction } = sortConfig;
    const isAsc = direction === 'asc';

    sorted.sort((a, b) => {
      let compareResult: number;

      switch (field) {
        case 'date': {
          compareResult = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        }
        case 'mealType': {
          compareResult = (MEAL_ORDER[a.meal] ?? 9) - (MEAL_ORDER[b.meal] ?? 9);
          break;
        }
        case 'madeBy': {
          const aPrepared = (a.preparedBy ?? '').toLowerCase();
          const bPrepared = (b.preparedBy ?? '').toLowerCase();
          compareResult = aPrepared.localeCompare(bPrepared);
          break;
        }
        case 'dish': {
          const aDish = (a.dish ?? '').toLowerCase();
          const bDish = (b.dish ?? '').toLowerCase();
          compareResult = aDish.localeCompare(bDish);
          break;
        }
        default: {
          compareResult = 0;
        }
      }

      return isAsc ? compareResult : -compareResult;
    });

    return sorted;
  }, [data, sortConfig]);
}
