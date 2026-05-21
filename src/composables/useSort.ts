import { ref } from 'vue';

export interface SortState {
  field: 'date' | 'mealType' | 'madeBy' | 'dish';
  direction: 'asc' | 'desc';
}

export function useSort() {
  const sort = ref<SortState>({
    field: 'date',
    direction: 'desc',
  });

  const setSort = (field: SortState['field'], direction?: SortState['direction']): void => {
    if (sort.value.field === field) {
      sort.value.direction = sort.value.direction === 'asc' ? 'desc' : 'asc';
    } else {
      sort.value.field = field;
      sort.value.direction = direction ?? 'asc';
    }
  };

  return {
    sort,
    setSort,
  };
}
