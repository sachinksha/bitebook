<script setup lang="ts">
import { ref } from 'vue';
import type { MealEntry, MealType, EntryType, MadeByType, OrderType, MealEntryUpdate } from '../../types';
import { useFoodStore } from '../../stores/food';
import AppModal from '../primitives/AppModal.vue';
import AppField from '../primitives/AppField.vue';
import AppInput from '../primitives/AppInput.vue';
import AppSelect from '../primitives/AppSelect.vue';
import AppDivider from '../primitives/AppDivider.vue';
import AppBtn from '../primitives/AppBtn.vue';

const props = defineProps<{
  entry: MealEntry;
  idx: string;
}>();
const emit = defineEmits<{
  save: [idx: string, entry: MealEntryUpdate];
  delete: [idx: string];
  close: [];
}>();

const foodStore = useFoodStore();

const date = ref(props.entry.date);
const meal = ref<MealType>(props.entry.meal);
const type = ref<EntryType>(props.entry.type);
const dish = ref(props.entry.dish);
const person = ref(props.entry.preparedBy);
const madeByType = ref<MadeByType>(props.entry.madeByType);
const orderType = ref<OrderType>(props.entry.orderType);

const handleSave = (): void => {
  emit('save', props.idx, {
    date: date.value,
    meal: meal.value,
    type: type.value,
    dish: type.value === 'Skipped' ? '' : dish.value,
    preparedBy: type.value === 'Skipped' ? '' : person.value,
    madeByType: type.value === 'Ordered' ? madeByType.value : 'person',
    orderType: type.value === 'Ordered' ? orderType.value : 'dine-in',
  });
};
</script>

<template>
  <AppModal title="Edit Entry" @close="emit('close')">
    <AppField label="Date">
      <AppInput v-model="date" type="date" />
    </AppField>

    <div class="edit-grid">
      <AppField label="Meal">
        <AppSelect v-model="meal">
          <option>Breakfast</option>
          <option>Lunch</option>
          <option>Dinner</option>
        </AppSelect>
      </AppField>
      <AppField label="Type">
        <AppSelect v-model="type">
          <option value="Home">🏠 Home</option>
          <option value="Ordered">🛵 Ordered</option>
          <option value="Skipped">⏭ Skipped</option>
        </AppSelect>
      </AppField>
    </div>

    <template v-if="type !== 'Skipped'">
      <div class="edit-grid">
        <AppField label="Dish">
          <AppInput v-model="dish" list="bb-dishes" :placeholder="foodStore.suggestions.topDish" />
        </AppField>
        <AppField label="By">
          <AppInput v-model="person" list="bb-persons" :placeholder="foodStore.suggestions.topPerson" />
        </AppField>
      </div>
      <div v-if="type === 'Ordered'" class="edit-grid">
        <AppField label="Made by">
          <AppSelect v-model="madeByType">
            <option value="person">🧑 Person</option>
            <option value="restaurant">🏪 Restaurant</option>
          </AppSelect>
        </AppField>
        <AppField label="Order Type">
          <AppSelect v-model="orderType">
            <option value="dine-in">🍽 Dine-in</option>
            <option value="delivery">📦 Delivery</option>
          </AppSelect>
        </AppField>
      </div>
    </template>

    <AppDivider />

    <div class="bb-modal-actions">
      <AppBtn variant="primary" full @click="handleSave">💾 Save</AppBtn>
      <AppBtn variant="danger" full @click="emit('delete', idx)">🗑 Delete</AppBtn>
      <AppBtn variant="ghost" @click="emit('close')">Cancel</AppBtn>
    </div>
  </AppModal>
</template>

<style scoped>
.edit-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
}
</style>
