<script setup lang="ts">
import { ref, watch } from 'vue';
import type { FilterConfig, SortConfig, MealType, MadeByType, OrderType, SortField, SortDirection } from '../../types';

interface AvailableData {
  meals: string[];
  madeByTypes: string[];
  orderTypes: string[];
  foods: string[];
}

const props = defineProps<{
  isOpen: boolean;
  filters: FilterConfig;
  sort: SortConfig;
  availableData: AvailableData;
}>();

const emit = defineEmits<{
  close: [];
  apply: [filters: FilterConfig, sort: SortConfig];
}>();

const localFilters = ref<FilterConfig>({ ...props.filters });
const localSort = ref<SortConfig>({ ...props.sort });
const foodSearch = ref(props.filters.foodSearch);
const foodSuggestions = ref<string[]>([]);

watch(
  () => props.isOpen,
  () => {
    if (props.isOpen) {
      localFilters.value = { ...props.filters };
      localSort.value = { ...props.sort };
      foodSearch.value = props.filters.foodSearch;
    }
  },
);

const handleFoodSearch = (value: string): void => {
  foodSearch.value = value;
  if (value.length > 0) {
    foodSuggestions.value = props.availableData.foods
      .filter((f) => f.toLowerCase().includes(value.toLowerCase()))
      .slice(0, 5);
  } else {
    foodSuggestions.value = [];
  }
};

const handleApply = (): void => {
  emit('apply', { ...localFilters.value, foodSearch: foodSearch.value }, localSort.value);
  emit('close');
};

const handleClear = (): void => {
  localFilters.value = { mealType: null, madeByType: null, orderType: null, foodSearch: '' };
  localSort.value = { field: 'date', direction: 'desc' };
  foodSearch.value = '';
  foodSuggestions.value = [];
};
</script>

<template>
  <Teleport v-if="isOpen" to="body">
    <div class="fs-overlay" @click="emit('close')" />
    <div class="fs-modal">
      <div class="fs-head">
        <h2>Filter &amp; Sort</h2>
        <button class="fs-close-btn" @click="emit('close')">✕</button>
      </div>

      <div class="fs-body">
        <div class="fs-section">
          <h3 class="fs-section-title">Filters</h3>

          <div class="fs-group">
            <label class="fs-label">Meal Type</label>
            <div class="fs-pills">
              <button
                v-for="meal in ['All', 'Breakfast', 'Lunch', 'Dinner']"
                :key="meal"
                :class="['fs-pill', { 'fs-pill--on': localFilters.mealType === (meal === 'All' ? null : meal) }]"
                @click="localFilters.mealType = meal === 'All' ? null : meal as MealType"
              >
                {{ meal }}
              </button>
            </div>
          </div>

          <div class="fs-group">
            <label class="fs-label">Made By</label>
            <div class="fs-pills">
              <button
                v-for="t in ['All', 'Person', 'Restaurant']"
                :key="t"
                :class="['fs-pill', { 'fs-pill--on': localFilters.madeByType === (t === 'All' ? null : t.toLowerCase()) }]"
                @click="localFilters.madeByType = t === 'All' ? null : t.toLowerCase() as MadeByType"
              >
                {{ t === 'Person' ? '🧑 ' : t === 'Restaurant' ? '🏪 ' : '' }}{{ t }}
              </button>
            </div>
          </div>

          <div v-if="availableData.orderTypes.length > 0" class="fs-group">
            <label class="fs-label">Order Type</label>
            <div class="fs-pills">
              <button
                v-for="t in ['All', 'Dine-in', 'Delivery']"
                :key="t"
                :class="['fs-pill', {
                  'fs-pill--on': localFilters.orderType === (t === 'All' ? null : t === 'Dine-in' ? 'dine-in' : 'delivery')
                }]"
                @click="localFilters.orderType = t === 'All' ? null : (t === 'Dine-in' ? 'dine-in' : 'delivery') as OrderType"
              >
                {{ t === 'Dine-in' ? '🍽 ' : t === 'Delivery' ? '📦 ' : '' }}{{ t }}
              </button>
            </div>
          </div>

          <div class="fs-group">
            <label class="fs-label">Food Search</label>
            <div class="fs-search-wrap">
              <input
                type="text"
                placeholder="Search by dish name..."
                :value="foodSearch"
                class="fs-input"
                @input="handleFoodSearch(($event.target as HTMLInputElement).value)"
              />
              <button v-if="foodSearch" class="fs-clear-input" @click="handleFoodSearch('')">✕</button>
              <div v-if="foodSuggestions.length" class="fs-suggestions">
                <div
                  v-for="food in foodSuggestions"
                  :key="food"
                  class="fs-suggestion-item"
                  @click="foodSearch = food; foodSuggestions = []"
                >
                  {{ food }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="fs-section">
          <h3 class="fs-section-title">Sort</h3>

          <div class="fs-group">
            <label class="fs-label">Sort By</label>
            <div class="fs-pills">
              <button
                v-for="opt in [
                  { value: 'date', label: 'Date' },
                  { value: 'mealType', label: 'Meal Type' },
                  { value: 'madeBy', label: 'Made By' },
                  { value: 'dish', label: 'Dish' },
                ]"
                :key="opt.value"
                :class="['fs-pill', { 'fs-pill--on': localSort.field === opt.value }]"
                @click="localSort.field = opt.value as SortField"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>

          <div class="fs-group">
            <label class="fs-label">Direction</label>
            <div class="fs-pills">
              <button
                v-for="opt in [
                  { value: 'desc', label: '↓ Descending' },
                  { value: 'asc', label: '↑ Ascending' },
                ]"
                :key="opt.value"
                :class="['fs-pill', { 'fs-pill--on': localSort.direction === opt.value }]"
                @click="localSort.direction = opt.value as SortDirection"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="fs-actions">
        <button class="fs-btn fs-btn--clear" @click="handleClear">Clear All</button>
        <button class="fs-btn fs-btn--apply" @click="handleApply">Apply</button>
      </div>
    </div>
  </Teleport>
</template>

<style>
.fs-overlay {
  position: fixed;
  inset: 0;
  background: rgba(26, 23, 20, 0.5);
  z-index: 9998;
  backdrop-filter: blur(3px);
}
.fs-modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 9999;
  background: var(--bb-white);
  border: 1px solid var(--bb-border);
  border-radius: var(--bb-r-xl);
  width: 92vw;
  max-width: 480px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: var(--bb-shadow-lg);
  animation: bb-scale-in 0.2s ease;
}
.fs-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.1rem 1.35rem 0.75rem;
  border-bottom: 1px solid var(--bb-border-light);
}
.fs-head h2 {
  font-family: var(--bb-font-display);
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--bb-ink);
}
.fs-close-btn {
  background: var(--bb-cream-dark);
  border: none;
  border-radius: var(--bb-r-sm);
  width: 2rem;
  height: 2rem;
  cursor: pointer;
  font-size: 1rem;
  color: var(--bb-ink-muted);
}
.fs-body {
  overflow-y: auto;
  flex: 1;
  padding: 0.75rem 1.35rem;
}
.fs-section { margin-bottom: 1rem; }
.fs-section-title {
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--bb-ink-muted);
  margin-bottom: 0.65rem;
}
.fs-group { margin-bottom: 0.85rem; }
.fs-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--bb-ink-soft);
  margin-bottom: 0.35rem;
}
.fs-pills { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.fs-pill {
  padding: 0.3rem 0.75rem;
  border-radius: var(--bb-r-full);
  border: 1.5px solid var(--bb-border);
  background: var(--bb-white);
  color: var(--bb-ink-muted);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s;
}
.fs-pill--on {
  border-color: var(--bb-sage-mid);
  background: var(--bb-sage-pale);
  color: var(--bb-sage);
}
.fs-search-wrap { position: relative; }
.fs-input {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1.5px solid var(--bb-border);
  border-radius: var(--bb-r-md);
  font-size: 0.95rem;
  background: var(--bb-cream);
  color: var(--bb-ink);
  outline: none;
}
.fs-input:focus { border-color: var(--bb-sage); }
.fs-clear-input {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--bb-ink-muted);
  font-size: 0.875rem;
}
.fs-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: var(--bb-white);
  border: 1px solid var(--bb-border);
  border-radius: var(--bb-r-md);
  z-index: 10;
  box-shadow: var(--bb-shadow-md);
  margin-top: 2px;
}
.fs-suggestion-item {
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  font-size: 0.9rem;
  color: var(--bb-ink);
}
.fs-suggestion-item:hover { background: var(--bb-sage-pale); }
.fs-actions {
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem 1.35rem;
  border-top: 1px solid var(--bb-border-light);
}
.fs-btn {
  flex: 1;
  padding: 0.6rem 1rem;
  border-radius: var(--bb-r-md);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.14s;
  font-family: var(--bb-font-body);
}
.fs-btn--clear {
  background: var(--bb-cream-dark);
  border: 1px solid var(--bb-border);
  color: var(--bb-ink-muted);
}
.fs-btn--apply {
  background: var(--bb-sage);
  border: 1.5px solid var(--bb-sage);
  color: #fff;
}
.fs-btn--apply:hover { background: var(--bb-sage-mid); }
</style>
