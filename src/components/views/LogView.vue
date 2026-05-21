<script setup lang="ts">
import { ref, computed } from 'vue';
import type { MealType, MealEntry } from '../../types';
import { useFoodStore } from '../../stores/food';
import { useToastStore } from '../../stores/toast';
import { MEAL_ORDER, today, addDays, fmtLong } from '../../utils/dateUtils';
import AppCard from '../primitives/AppCard.vue';
import AppBtn from '../primitives/AppBtn.vue';
import AppInput from '../primitives/AppInput.vue';
import SectionHeading from '../primitives/SectionHeading.vue';
import MealCard from '../features/MealCard.vue';
import RecentMealsPanel from '../features/RecentMealsPanel.vue';

const foodStore = useFoodStore();
const toastStore = useToastStore();

const MEALS: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];
const selectedDate = ref<string>(today());

const todayMeals = computed((): Map<MealType, MealEntry> => {
  const map = new Map<MealType, MealEntry>();
  foodStore.data
    .filter((r) => r.date === selectedDate.value)
    .forEach((r) => map.set(r.meal, r));
  return map;
});

const loggedCount = computed(() =>
  [...todayMeals.value.values()].filter((m) => m.type !== 'Skipped').length,
);

const isToday = computed(() => selectedDate.value === today());

const sortedMeals = computed(() =>
  [...MEALS].sort((a, b) => MEAL_ORDER[a] - MEAL_ORDER[b]),
);

const dateLabel = computed(() => {
  if (selectedDate.value === today()) return 'Today';
  if (selectedDate.value === addDays(today(), -1)) return 'Yesterday';
  return fmtLong(selectedDate.value);
});

const isDragOver = ref(false);

interface MealCardPayload {
  dish: string;
  preparedBy: string;
  madeByType: 'person' | 'restaurant';
  orderType: 'dine-in' | 'delivery';
  type: 'Home' | 'Ordered' | 'Skipped';
}

const handleSave = async (
  meal: MealType,
  entry: Omit<MealEntry, 'id' | 'userId' | 'date'>,
): Promise<void> => {
  const existing = todayMeals.value.get(meal);
  const payload = { ...entry, date: selectedDate.value };
  if (existing) {
    await foodStore.updateEntry(existing.id, payload);
    toastStore.show(`${meal} updated!`);
  } else {
    await foodStore.saveMeal(payload);
    toastStore.show(`${meal} saved!`);
  }
};

const handleDrop = async (e: DragEvent, meal: MealType): Promise<void> => {
  e.preventDefault();
  isDragOver.value = false;
  const raw = e.dataTransfer?.getData('application/json');
  if (!raw) return;
  let payload: MealCardPayload;
  try {
    payload = JSON.parse(raw) as MealCardPayload;
  } catch {
    return;
  }
  await handleSave(meal, {
    meal,
    type: payload.type ?? 'Home',
    dish: payload.dish,
    preparedBy: payload.preparedBy,
    madeByType: payload.madeByType ?? 'person',
    orderType: payload.orderType ?? 'dine-in',
  });
};
</script>

<template>
  <AppCard>
    <SectionHeading icon="📝">
      Daily Log
      <template #aside>
        <span v-if="foodStore.streak > 0" class="bb-streak-badge">
          🔥 {{ foodStore.streak }} day streak
        </span>
      </template>
    </SectionHeading>

    <div class="bb-log-date-row">
      <span class="bb-log-date-label">{{ dateLabel }}
        <span v-if="loggedCount > 0" class="bb-log-stat">
          {{ loggedCount }}/3 logged
        </span>
      </span>
      <div class="bb-date-nav">
        <AppBtn size="sm" @click="selectedDate = addDays(selectedDate, -1)">←</AppBtn>
        <AppInput
          v-model="selectedDate"
          type="date"
          style="width: 8.2rem;"
        />
        <AppBtn
          size="sm"
          :disabled="selectedDate >= today()"
          @click="selectedDate = addDays(selectedDate, 1)"
        >
          →
        </AppBtn>
        <AppBtn
          v-if="!isToday"
          size="sm"
          variant="ghost"
          @click="selectedDate = today()"
        >
          Today
        </AppBtn>
      </div>
    </div>

    <RecentMealsPanel :meals="foodStore.data" />

    <div class="bb-grid-meals">
      <div
        v-for="meal in sortedMeals"
        :key="meal"
        @dragover.prevent
        @drop="(e) => handleDrop(e, meal)"
      >
        <MealCard
          :meal="meal"
          :existing="todayMeals.get(meal)"
          @save="(entry) => handleSave(meal, entry)"
        />
      </div>
    </div>
  </AppCard>
</template>

<style>
.bb-streak-badge {
  font-size: 0.875rem;
  font-weight: 700;
  color: #c47b1a;
  background: #fdf3e1;
  border-radius: var(--bb-r-full);
  padding: 0.2rem 0.65rem;
}
.bb-log-stat {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--bb-sage);
  background: var(--bb-sage-pale);
  padding: 0.2rem 0.6rem;
  border-radius: var(--bb-r-full);
}
</style>
