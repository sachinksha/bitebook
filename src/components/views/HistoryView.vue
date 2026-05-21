<script setup lang="ts">
import { ref, computed } from 'vue';
import type { MealEntry, FilterConfig, SortConfig, MealEntryUpdate } from '../../types';
import { useFoodStore } from '../../stores/food';
import { useToastStore } from '../../stores/toast';
import { MEAL_ORDER, fmtLong } from '../../utils/dateUtils';
import AppCard from '../primitives/AppCard.vue';
import AppBtn from '../primitives/AppBtn.vue';
import SectionHeading from '../primitives/SectionHeading.vue';
import EntryBadge from '../primitives/EntryBadge.vue';
import EmptyState from '../primitives/EmptyState.vue';
import EditModal from '../features/EditModal.vue';
import FilterSortModal from '../features/FilterSortModal.vue';

const foodStore = useFoodStore();
const toastStore = useToastStore();

const filters = ref<FilterConfig>({ mealType: null, madeByType: null, orderType: null, foodSearch: '' });
const sort = ref<SortConfig>({ field: 'date', direction: 'desc' });
const editing = ref<{ id: string; entry: MealEntry } | null>(null);
const filterOpen = ref(false);

const activeFilterCount = computed(() =>
  [filters.value.mealType, filters.value.madeByType, filters.value.orderType]
    .filter(Boolean).length + (filters.value.foodSearch ? 1 : 0),
);

const availableData = computed(() => ({
  meals: [...new Set(foodStore.data.map((r) => r.meal))],
  madeByTypes: [...new Set(foodStore.data.map((r) => r.madeByType))],
  orderTypes: [...new Set(foodStore.data.map((r) => r.orderType))],
  foods: [...new Set(foodStore.data.map((r) => r.dish).filter(Boolean))],
}));

const filteredData = computed((): MealEntry[] => {
  let result = [...foodStore.data];

  if (filters.value.mealType) result = result.filter((r) => r.meal === filters.value.mealType);
  if (filters.value.madeByType) result = result.filter((r) => r.madeByType === filters.value.madeByType);
  if (filters.value.orderType) result = result.filter((r) => r.orderType === filters.value.orderType);
  if (filters.value.foodSearch) {
    const q = filters.value.foodSearch.toLowerCase();
    result = result.filter((r) => r.dish.toLowerCase().includes(q));
  }

  result.sort((a, b) => {
    const dir = sort.value.direction === 'asc' ? 1 : -1;
    switch (sort.value.field) {
      case 'date': return dir * (new Date(a.date).getTime() - new Date(b.date).getTime());
      case 'mealType': return dir * (MEAL_ORDER[a.meal] - MEAL_ORDER[b.meal]);
      case 'madeBy': return dir * a.preparedBy.localeCompare(b.preparedBy);
      case 'dish': return dir * a.dish.localeCompare(b.dish);
    }
  });

  return result;
});

const grouped = computed((): Map<string, MealEntry[]> => {
  const map = new Map<string, MealEntry[]>();
  filteredData.value.forEach((entry) => {
    const arr = map.get(entry.date) ?? [];
    arr.push(entry);
    map.set(entry.date, arr);
  });
  for (const [, arr] of map) {
    arr.sort((a, b) => MEAL_ORDER[a.meal] - MEAL_ORDER[b.meal]);
  }
  return map;
});

const handleSave = async (id: string, entry: MealEntryUpdate): Promise<void> => {
  await foodStore.updateEntry(id, entry);
  toastStore.show('Entry updated!');
  editing.value = null;
};

const handleDelete = async (id: string): Promise<void> => {
  await foodStore.deleteEntry(id);
  toastStore.show('Entry deleted!');
  editing.value = null;
};

const MEAL_ICONS: Record<string, string> = {
  Breakfast: '🌅',
  Lunch: '☀️',
  Dinner: '🌙',
};
</script>

<template>
  <AppCard>
    <SectionHeading icon="📋">
      History
      <template #aside>
        <div class="hist-actions">
          <AppBtn size="sm" @click="filterOpen = true">
            🔍 Filter{{ activeFilterCount > 0 ? ` (${activeFilterCount})` : '' }}
          </AppBtn>
        </div>
      </template>
    </SectionHeading>

    <EmptyState
      v-if="filteredData.length === 0"
      icon="📋"
      :msg="foodStore.data.length === 0
        ? 'No entries yet. Start logging your meals!'
        : 'No entries match your filters.'"
    />

    <template v-else>
      <div v-for="[date, entries] in grouped" :key="date" class="hist-day-group">
        <div class="hist-day-label">{{ fmtLong(date) }}</div>

        <div class="hist-entries">
          <div
            v-for="entry in entries"
            :key="entry.id"
            class="hist-row"
            @click="editing = { id: entry.id, entry }"
          >
            <span class="hist-meal-icon">{{ MEAL_ICONS[entry.meal] }}</span>
            <span class="hist-meal-label">{{ entry.meal }}</span>

            <EntryBadge :type="entry.type" />

            <span class="hist-dish">{{ entry.dish || '—' }}</span>
            <span v-if="entry.preparedBy" class="hist-by">{{ entry.preparedBy }}</span>

            <div v-if="entry.type === 'Ordered'" class="hist-extra-badges">
              <span
                v-if="entry.madeByType === 'restaurant'"
                :class="['bb-badge', 'bb-badge--restaurant']"
              >🏪 Restaurant</span>
              <span
                v-if="entry.orderType === 'delivery'"
                :class="['bb-badge', 'bb-badge--delivery']"
              >📦 Delivery</span>
            </div>

            <span class="hist-edit-hint">Edit</span>
          </div>
        </div>
      </div>
    </template>

    <EditModal
      v-if="editing"
      :entry="editing.entry"
      :idx="editing.id"
      @save="handleSave"
      @delete="handleDelete"
      @close="editing = null"
    />

    <FilterSortModal
      :is-open="filterOpen"
      :filters="filters"
      :sort="sort"
      :available-data="availableData"
      @close="filterOpen = false"
      @apply="(f, s) => { filters = f; sort = s; }"
    />
  </AppCard>
</template>

<style>
.hist-actions { display: flex; gap: 0.4rem; }
.hist-day-group { margin-bottom: 1.35rem; }
.hist-day-label {
  font-family: var(--bb-font-display);
  font-size: 1rem;
  font-weight: 700;
  color: var(--bb-ink-muted);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  margin-bottom: 0.5rem;
  padding-bottom: 0.3rem;
  border-bottom: 1px solid var(--bb-border-light);
}
.hist-entries { display: flex; flex-direction: column; gap: 0.35rem; }
.hist-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.75rem;
  background: var(--bb-cream);
  border-radius: var(--bb-r-md);
  cursor: pointer;
  transition: background 0.14s;
}
.hist-row:hover { background: var(--bb-sage-pale); }
.hist-meal-icon { font-size: 1.05rem; }
.hist-meal-label {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--bb-ink-soft);
  min-width: 70px;
}
.hist-dish {
  font-size: 0.95rem;
  color: var(--bb-ink);
  flex: 1;
  min-width: 80px;
}
.hist-by {
  font-size: 0.875rem;
  color: var(--bb-ink-muted);
}
.hist-extra-badges {
  display: flex;
  gap: 0.3rem;
  flex-wrap: wrap;
}
.hist-edit-hint {
  margin-left: auto;
  font-size: 0.875rem;
  color: var(--bb-sage);
  font-weight: 600;
  opacity: 0;
  transition: opacity 0.15s;
}
.hist-row:hover .hist-edit-hint { opacity: 1; }
</style>
