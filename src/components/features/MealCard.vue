<script setup lang="ts">
import { ref, watch } from 'vue';
import type { MealType, EntryType, MadeByType, OrderType, MealEntry } from '../../types';
import { useFoodStore } from '../../stores/food';
import { useMealStore } from '../../stores/meal';
import TypePills from '../primitives/TypePills.vue';
import AppInput from '../primitives/AppInput.vue';
import AppSelect from '../primitives/AppSelect.vue';
import AppBtn from '../primitives/AppBtn.vue';

type MealCardSavePayload = Omit<MealEntry, 'id' | 'userId' | 'date'>;

const MEAL_COLORS: Record<MealType, { color: string; bar: string }> = {
  Breakfast: { color: '#c47b1a', bar: 'linear-gradient(90deg,#f59e0b,#fbbf24)' },
  Lunch: { color: '#3d6b50', bar: 'linear-gradient(90deg,#3d6b50,#5a8f6e)' },
  Dinner: { color: '#5b52c2', bar: 'linear-gradient(90deg,#5b52c2,#7c75d8)' },
};
const MEAL_ICONS: Record<MealType, string> = {
  Breakfast: '🌅',
  Lunch: '☀️',
  Dinner: '🌙',
};

const props = defineProps<{
  meal: MealType;
  existing: MealEntry | undefined;
}>();
const emit = defineEmits<{ save: [entry: MealCardSavePayload] }>();

const foodStore = useFoodStore();
const mealStore = useMealStore();

const mc = MEAL_COLORS[props.meal];
const icon = MEAL_ICONS[props.meal];

const type = ref<EntryType>(props.existing?.type ?? 'Home');
const dish = ref<string>(props.existing?.dish ?? '');
const person = ref<string>(props.existing?.preparedBy ?? '');
const madeByType = ref<MadeByType>(props.existing?.madeByType ?? 'person');
const orderType = ref<OrderType>(props.existing?.orderType ?? 'dine-in');
const saved = ref(false);

watch(
  () => [props.existing?.date, props.existing?.meal, props.meal],
  () => {
    type.value = props.existing?.type ?? 'Home';
    dish.value = props.existing?.dish ?? '';
    person.value = props.existing?.preparedBy ?? '';
    madeByType.value = props.existing?.madeByType ?? 'person';
    orderType.value = props.existing?.orderType ?? 'dine-in';
    saved.value = false;
  },
);

watch(type, (t) => {
  if (t === 'Home') madeByType.value = 'person';
  else if (t === 'Ordered') madeByType.value = 'restaurant';
});

watch(
  () => mealStore.context,
  (ctx) => {
    if (!props.existing && ctx.mealType === props.meal) {
      madeByType.value = ctx.madeByType;
      orderType.value = ctx.orderType;
    }
  },
  { deep: true },
);

const handleSave = (): void => {
  const entry: MealCardSavePayload = {
    meal: props.meal,
    type: type.value,
    dish: type.value === 'Skipped' ? '' : dish.value,
    preparedBy: type.value === 'Skipped' ? '' : person.value,
    madeByType: madeByType.value,
    orderType: type.value === 'Ordered' ? orderType.value : 'dine-in',
  };
  emit('save', entry);
  mealStore.setContext({ mealType: props.meal, madeByType: madeByType.value, orderType: orderType.value });
  saved.value = true;
  setTimeout(() => { saved.value = false; }, 2200);
};
</script>

<template>
  <div
    class="bb-meal-card"
    :class="{ 'bb-meal-card--saved': saved }"
    :style="{ '--bb-meal': mc.color, '--bb-meal-bar': mc.bar }"
  >
    <div class="bb-meal-accent" />

    <div class="bb-meal-head">
      <span class="bb-meal-icon">{{ icon }}</span>
      <span class="bb-meal-name">{{ meal }}</span>
      <span v-if="saved" class="bb-meal-saved">✓ Saved</span>
      <span v-else-if="existing" class="bb-meal-logged">Logged ·</span>
    </div>

    <TypePills v-model="type" />

    <template v-if="type !== 'Skipped'">
      <div class="bb-meal-fields">
        <div>
          <label class="bb-field-label">Dish</label>
          <AppInput
            v-model="dish"
            list="bb-dishes"
            :placeholder="foodStore.suggestions.topDish || 'e.g. Poha'"
          />
        </div>
        <div>
          <label class="bb-field-label">By</label>
          <AppInput
            v-model="person"
            list="bb-persons"
            :placeholder="foodStore.suggestions.topPerson || 'Name'"
          />
        </div>
      </div>

      <div v-if="type === 'Ordered'" class="bb-meal-fields">
        <div>
          <label class="bb-field-label">Made by</label>
          <AppSelect v-model="madeByType">
            <option value="person">🧑 Person</option>
            <option value="restaurant">🏪 Restaurant</option>
          </AppSelect>
        </div>
        <div>
          <label class="bb-field-label">Order Type</label>
          <AppSelect v-model="orderType">
            <option value="dine-in">🍽 Dine-in</option>
            <option value="delivery">📦 Delivery</option>
          </AppSelect>
        </div>
      </div>
    </template>

    <AppBtn class="bb-btn-meal-save" full @click="handleSave">
      Save {{ meal }}
    </AppBtn>
  </div>
</template>

<style>
.bb-meal-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}
.bb-meal-icon { font-size: 1.25rem; }
.bb-meal-name {
  font-family: var(--bb-font-display);
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--bb-ink);
}
.bb-meal-saved {
  margin-left: auto;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--bb-sage);
  background: var(--bb-sage-pale);
  padding: 0.15rem 0.55rem;
  border-radius: var(--bb-r-full);
}
.bb-meal-logged {
  margin-left: auto;
  font-size: 0.875rem;
  color: var(--bb-ink-muted);
}
</style>
