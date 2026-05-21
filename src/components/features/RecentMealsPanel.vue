<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { MealEntry } from '../../types';

const props = defineProps<{ meals: MealEntry[] }>();

const PAGE_SIZE = 12;

const uniqueMeals = computed((): MealEntry[] => {
  const seen = new Set<string>();
  const items: MealEntry[] = [];
  [...props.meals].reverse().forEach((meal) => {
    const key = (meal.dish ?? '').trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    items.push(meal);
  });
  return items;
});

const totalPages = computed(() => Math.max(1, Math.ceil(uniqueMeals.value.length / PAGE_SIZE)));
const page = ref(0);

watch(totalPages, (t) => {
  if (page.value >= t) page.value = t - 1;
});

const recentMeals = computed(() =>
  uniqueMeals.value.slice(page.value * PAGE_SIZE, (page.value + 1) * PAGE_SIZE),
);

const handleDragStart = (e: DragEvent, meal: MealEntry): void => {
  if (!e.dataTransfer) return;
  e.dataTransfer.effectAllowed = 'copy';
  e.dataTransfer.setData(
    'application/json',
    JSON.stringify({
      dish: meal.dish,
      preparedBy: meal.preparedBy,
      madeByType: meal.madeByType,
      orderType: meal.orderType,
      type: meal.type,
    }),
  );
};
</script>

<template>
  <div v-if="props.meals.length && recentMeals.length" class="bb-recent-panel">
    <div class="bb-recent-head">
      <span class="bb-recent-title">📜 Recent Meals (Drag to use)</span>
      <span class="bb-recent-count">{{ uniqueMeals.length }} unique</span>
    </div>

    <div class="bb-recent-grid">
      <div
        v-for="(meal, idx) in recentMeals"
        :key="`${meal.dish}-${meal.date}-${idx}`"
        class="bb-drag-chip"
        draggable="true"
        :title="`${meal.dish}${meal.preparedBy ? ' · ' + meal.preparedBy : ''}`"
        @dragstart="(e) => handleDragStart(e, meal)"
      >
        <div class="bb-drag-chip-dish">{{ meal.dish || 'No dish' }}</div>
        <div v-if="meal.preparedBy" class="bb-drag-chip-by">{{ meal.preparedBy }}</div>
      </div>
    </div>

    <div v-if="totalPages > 1" class="bb-recent-footer">
      <button
        type="button"
        class="bb-btn bb-btn--ghost bb-btn--sm"
        :disabled="page === 0"
        @click="page = Math.max(0, page - 1)"
      >← Previous</button>
      <span class="bb-recent-page-info">{{ page + 1 }} / {{ totalPages }}</span>
      <button
        type="button"
        class="bb-btn bb-btn--ghost bb-btn--sm"
        :disabled="page === totalPages - 1"
        @click="page = Math.min(totalPages - 1, page + 1)"
      >Next →</button>
    </div>
  </div>
</template>

<style>
.bb-recent-panel {
  background: var(--bb-cream-dark);
  border: 1px solid var(--bb-border);
  border-radius: var(--bb-r-lg);
  padding: 0.65rem 0.75rem;
  margin-bottom: 0.9rem;
}
.bb-recent-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  gap: 0.35rem;
}
.bb-recent-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--bb-ink-muted);
}
.bb-recent-count {
  font-size: 0.875rem;
  color: var(--bb-ink-muted);
  background: var(--bb-border-light);
  padding: 0.12rem 0.45rem;
  border-radius: var(--bb-r-full);
}
.bb-recent-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.bb-drag-chip {
  background: var(--bb-white);
  border: 1.5px solid var(--bb-border);
  border-radius: var(--bb-r-md);
  padding: 0.35rem 0.6rem;
  cursor: grab;
  user-select: none;
  transition: border-color 0.14s, box-shadow 0.14s;
  max-width: 140px;
  min-width: 72px;
}
.bb-drag-chip:active { cursor: grabbing; }
.bb-drag-chip:hover {
  border-color: var(--bb-sage-mid);
  box-shadow: var(--bb-shadow-sm);
}
.bb-drag-chip-dish {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--bb-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
.bb-drag-chip-by {
  font-size: 0.875rem;
  color: var(--bb-ink-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bb-recent-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  margin-top: 0.55rem;
}
.bb-recent-page-info { font-size: 0.875rem; color: var(--bb-ink-muted); }
</style>
