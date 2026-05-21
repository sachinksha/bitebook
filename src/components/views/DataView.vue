<script setup lang="ts">
import { ref, computed } from 'vue';
import type { MealEntry, MealEntryInput } from '../../types';
import { useFoodStore } from '../../stores/food';
import { useToastStore } from '../../stores/toast';
import { MEAL_ORDER } from '../../utils/dateUtils';
import AppCard from '../primitives/AppCard.vue';
import AppBtn from '../primitives/AppBtn.vue';
import SectionHeading from '../primitives/SectionHeading.vue';
import AppDivider from '../primitives/AppDivider.vue';

const foodStore = useFoodStore();
const toastStore = useToastStore();

const confirmClear = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);

const sortedData = computed(() =>
  [...foodStore.data].sort((a, b) => {
    const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
    if (dateDiff !== 0) return dateDiff;
    return MEAL_ORDER[a.meal] - MEAL_ORDER[b.meal];
  }),
);

const exportCSV = (): void => {
  if (foodStore.data.length === 0) {
    toastStore.show('No data to export.', 'error');
    return;
  }
  const headers = ['date', 'meal', 'type', 'dish', 'preparedBy', 'madeByType', 'orderType'];
  const rows = sortedData.value.map((row) =>
    headers.map((h) => String(row[h as keyof MealEntry] ?? '')).join(','),
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bitebook-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toastStore.show('CSV exported!');
};

const exportXLSX = async (): Promise<void> => {
  if (foodStore.data.length === 0) {
    toastStore.show('No data to export.', 'error');
    return;
  }
  try {
    const XLSX = await import('xlsx');
    const ws = XLSX.utils.json_to_sheet(sortedData.value.map((row) => ({
      Date: row.date,
      Meal: row.meal,
      Type: row.type,
      Dish: row.dish,
      'Prepared By': row.preparedBy,
      'Made By Type': row.madeByType,
      'Order Type': row.orderType,
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'BiteBook');
    XLSX.writeFile(wb, `bitebook-${new Date().toISOString().split('T')[0]}.xlsx`);
    toastStore.show('XLSX exported!');
  } catch (error: unknown) {
    console.error('XLSX export failed:', error);
    toastStore.show('Export failed.', 'error');
  }
};

const importCSV = (e: Event): void => {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async (event): Promise<void> => {
    const text = event.target?.result;
    if (typeof text !== 'string') return;
    try {
      const lines = text.trim().split('\n');
      const headers = lines[0]?.split(',') ?? [];
      const rows: MealEntryInput[] = lines
        .slice(1)
        .map((line) => {
          const vals = line.split(',');
          const obj: Record<string, string> = {};
          headers.forEach((h, i) => { obj[h.trim()] = (vals[i] ?? '').trim(); });
          return {
            date: obj.date ?? '',
            meal: (obj.meal ?? 'Lunch') as MealEntry['meal'],
            type: (obj.type ?? 'Home') as MealEntry['type'],
            dish: obj.dish ?? '',
            preparedBy: obj.preparedBy ?? '',
            madeByType: (obj.madeByType ?? 'person') as MealEntry['madeByType'],
            orderType: (obj.orderType ?? 'dine-in') as MealEntry['orderType'],
          };
        })
        .filter((r) => r.date && r.meal);
      await foodStore.replaceAll(rows);
      toastStore.show(`Imported ${rows.length} entries!`);
    } catch (error: unknown) {
      console.error('Import error:', error);
      toastStore.show('Import failed — check file format.', 'error');
    }
    target.value = '';
  };
  reader.readAsText(file);
};

const handleClearAll = async (): Promise<void> => {
  if (!confirmClear.value) {
    confirmClear.value = true;
    setTimeout(() => { confirmClear.value = false; }, 4000);
    return;
  }
  await foodStore.clearAll();
  toastStore.show('All data cleared.');
  confirmClear.value = false;
};

const uniqueDays = computed(() => new Set(foodStore.data.map((r) => r.date)).size);
const uniqueDishes = computed(() => new Set(foodStore.data.map((r) => r.dish).filter(Boolean)).size);
const homeCount = computed(() => foodStore.data.filter((r) => r.type === 'Home').length);
const orderedCount = computed(() => foodStore.data.filter((r) => r.type === 'Ordered').length);
const skippedCount = computed(() => foodStore.data.filter((r) => r.type === 'Skipped').length);
</script>

<template>
  <AppCard>
    <SectionHeading icon="📁">Data Manager</SectionHeading>

    <div class="data-actions">
      <AppBtn size="sm" @click="exportCSV">📄 CSV</AppBtn>
      <AppBtn size="sm" @click="exportXLSX">📊 XLSX</AppBtn>
      <AppBtn size="sm" @click="() => fileInputRef?.click()">📥 Import</AppBtn>
      <AppBtn
        size="sm"
        :variant="confirmClear ? 'danger' : 'ghost'"
        @click="handleClearAll"
      >
        {{ confirmClear ? '⚠️ Confirm?' : '🗑 Clear' }}
      </AppBtn>
      <input
        ref="fileInputRef"
        type="file"
        accept=".csv"
        style="display: none"
        @change="importCSV"
      />
    </div>

    <AppDivider />

    <div v-if="foodStore.data.length === 0" class="data-empty">
      <div class="data-empty-icon">📁</div>
      <div class="data-empty-msg">No data yet. Start logging meals or import a CSV.</div>
    </div>

    <div v-else class="data-stat-grid">
      <div class="data-stat-card">
        <div class="data-stat-value">{{ foodStore.data.length }}</div>
        <div class="data-stat-label">Total entries</div>
      </div>
      <div class="data-stat-card">
        <div class="data-stat-value">{{ uniqueDays }}</div>
        <div class="data-stat-label">Days logged</div>
      </div>
      <div class="data-stat-card">
        <div class="data-stat-value">{{ uniqueDishes }}</div>
        <div class="data-stat-label">Unique dishes</div>
      </div>
      <div class="data-stat-card data-stat-card--home">
        <div class="data-stat-value">{{ homeCount }}</div>
        <div class="data-stat-label">🏠 Home</div>
      </div>
      <div class="data-stat-card data-stat-card--ordered">
        <div class="data-stat-value">{{ orderedCount }}</div>
        <div class="data-stat-label">🛵 Ordered</div>
      </div>
      <div class="data-stat-card data-stat-card--skipped">
        <div class="data-stat-value">{{ skippedCount }}</div>
        <div class="data-stat-label">⏭ Skipped</div>
      </div>
    </div>
  </AppCard>
</template>

<style>
.data-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-bottom: 0.75rem;
}
.data-empty {
  text-align: center;
  padding: 2rem 1rem;
  color: var(--bb-ink-muted);
}
.data-empty-icon { font-size: 2rem; margin-bottom: 0.5rem; }
.data-empty-msg { font-style: italic; font-size: 0.95rem; }

.data-stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
}
.data-stat-card {
  background: var(--bb-cream-dark);
  border: 1px solid var(--bb-border);
  border-radius: var(--bb-r-md);
  padding: 0.65rem 0.5rem;
  text-align: center;
}
.data-stat-card--home    { background: var(--sage);      border-color: var(--bb-sage-light); }
.data-stat-card--ordered { background: var(--amber);     border-color: var(--bb-amber-pale); }
.data-stat-card--skipped { background: var(--creamDark); border-color: var(--bb-border); }
.data-stat-value {
  font-family: var(--bb-font-display);
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--bb-ink);
  line-height: 1.1;
}
.data-stat-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--bb-ink-muted);
  margin-top: 0.2rem;
}
</style>
