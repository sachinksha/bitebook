<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  BarController,
  DoughnutController,
} from 'chart.js';
import { useFoodStore } from '../../stores/food';
import { daysAgo } from '../../utils/dateUtils';
import AppCard from '../primitives/AppCard.vue';
import SectionHeading from '../primitives/SectionHeading.vue';
import EmptyState from '../primitives/EmptyState.vue';
import InsightChip from '../features/InsightChip.vue';

Chart.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  BarController,
  DoughnutController,
  Title,
  Tooltip,
  Legend,
);

const CHART_FONT = 14;

const foodStore = useFoodStore();

const chartRef   = ref<HTMLCanvasElement | null>(null);
const entryPieRef = ref<HTMLCanvasElement | null>(null);
const cookRef    = ref<HTMLCanvasElement | null>(null);
let chartInst: Chart | null = null;
let pieInst:   Chart | null = null;
let cookInst:  Chart | null = null;

// ── Date range ────────────────────────────────────────
const today = new Date().toISOString().split('T')[0]!;
const rangeStart = ref(daysAgo(30));
const rangeEnd   = ref(today);
const activePreset = ref<string>('30d');

const PRESETS = [
  { label: '7d',  days: 7  },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: 'All', days: -1 },
];

const applyPreset = (days: number, label: string): void => {
  activePreset.value = label;
  rangeEnd.value = today;
  if (days === -1) {
    const dates = foodStore.data.map((r) => r.date).sort();
    rangeStart.value = dates[0] ?? daysAgo(365);
  } else {
    rangeStart.value = daysAgo(days);
  }
};

const onDateChange = (): void => { activePreset.value = 'custom'; };

// ── Filtered data ─────────────────────────────────────
const rangeData = computed(() =>
  foodStore.data.filter(
    (r) => r.date >= rangeStart.value && r.date <= rangeEnd.value && r.type !== 'Skipped',
  ),
);
const rangeDataAll = computed(() =>
  foodStore.data.filter(
    (r) => r.date >= rangeStart.value && r.date <= rangeEnd.value,
  ),
);

// ── Stat chips ────────────────────────────────────────
const topDish = computed(() => {
  const dc: Record<string, number> = {};
  rangeData.value.forEach((r) => { if (r.dish) dc[r.dish] = (dc[r.dish] ?? 0) + 1; });
  return Object.entries(dc).sort(([, a], [, b]) => b - a)[0] ?? null;
});

const orderedCount  = computed(() => rangeDataAll.value.filter((r) => r.type === 'Ordered').length);
const homeCount     = computed(() => rangeDataAll.value.filter((r) => r.type === 'Home').length);
const skippedCount  = computed(() => rangeDataAll.value.filter((r) => r.type === 'Skipped').length);

const orderedRatio = computed(() => {
  if (rangeDataAll.value.length === 0) return 0;
  return Math.round((orderedCount.value / rangeDataAll.value.length) * 100);
});

// ── Chart data ────────────────────────────────────────
const topDishes = computed(() => {
  const dc: Record<string, number> = {};
  rangeData.value.forEach((r) => { if (r.dish) dc[r.dish] = (dc[r.dish] ?? 0) + 1; });
  return Object.entries(dc).sort(([, a], [, b]) => b - a).slice(0, 6);
});

const topCooks = computed(() => {
  const cc: Record<string, number> = {};
  rangeData.value.forEach((r) => { if (r.preparedBy) cc[r.preparedBy] = (cc[r.preparedBy] ?? 0) + 1; });
  return Object.entries(cc).sort(([, a], [, b]) => b - a).slice(0, 6);
});

const entryTypeDist = computed(() => ({
  Home:    homeCount.value,
  Ordered: orderedCount.value,
  Skipped: skippedCount.value,
}));

// ── "Eat next" suggestions ────────────────────────────
const suggestedDishes = computed(() => {
  const recentCutoff = daysAgo(4);
  const recentDishes = new Set(
    foodStore.data
      .filter((r) => r.date > recentCutoff && r.type !== 'Skipped' && r.dish)
      .map((r) => r.dish.toLowerCase()),
  );
  const dc: Record<string, number> = {};
  rangeData.value.forEach((r) => { if (r.dish) dc[r.dish] = (dc[r.dish] ?? 0) + 1; });
  return Object.entries(dc)
    .filter(([dish]) => !recentDishes.has(dish.toLowerCase()))
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([dish, count]) => ({ dish, count }));
});

// ── Chart rendering ───────────────────────────────────
const renderCharts = (): void => {
  if (chartRef.value) {
    chartInst?.destroy();
    chartInst = null;
    if (topDishes.value.length > 0) {
      chartInst = new Chart(chartRef.value, {
        type: 'bar',
        data: {
          labels: topDishes.value.map(([d]) => d.length > 14 ? d.slice(0, 14) + '…' : d),
          datasets: [{
            label: 'Times cooked',
            data: topDishes.value.map(([, c]) => c),
            backgroundColor: [
              'rgba(61,107,80,0.80)', 'rgba(196,123,26,0.80)',
              'rgba(91,82,194,0.80)', 'rgba(184,92,56,0.80)',
              'rgba(61,107,80,0.45)', 'rgba(196,123,26,0.45)',
            ],
            borderRadius: 6,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: CHART_FONT } }, grid: { color: 'rgba(0,0,0,0.05)' } },
            x: { grid: { display: false }, ticks: { font: { size: CHART_FONT } } },
          },
        },
      });
    }
  }

  if (entryPieRef.value) {
    pieInst?.destroy();
    const d = entryTypeDist.value;
    pieInst = new Chart(entryPieRef.value, {
      type: 'doughnut',
      data: {
        labels: ['🏠 Home', '🛵 Ordered', '⏭ Skipped'],
        datasets: [{
          data: [d.Home, d.Ordered, d.Skipped],
          backgroundColor: [
            'rgba(61,107,80,0.82)', 'rgba(196,123,26,0.82)', 'rgba(122,112,104,0.55)',
          ],
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { font: { size: CHART_FONT }, padding: 12 } },
        },
      },
    });
  }

  if (cookRef.value) {
    cookInst?.destroy();
    cookInst = null;
    if (topCooks.value.length > 0) {
      cookInst = new Chart(cookRef.value, {
        type: 'bar',
        data: {
          labels: topCooks.value.map(([n]) => n.length > 12 ? n.slice(0, 12) + '…' : n),
          datasets: [{
            label: 'Meals cooked',
            data: topCooks.value.map(([, c]) => c),
            backgroundColor: [
              'rgba(196,123,26,0.82)', 'rgba(61,107,80,0.82)',
              'rgba(91,82,194,0.82)',  'rgba(184,92,56,0.82)',
              'rgba(196,123,26,0.45)', 'rgba(61,107,80,0.45)',
            ],
            borderRadius: 6,
          }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: CHART_FONT } }, grid: { color: 'rgba(0,0,0,0.05)' } },
            x: { grid: { display: false }, ticks: { font: { size: CHART_FONT } } },
          },
        },
      });
    }
  }
};

watch([() => foodStore.data, rangeStart, rangeEnd], () => { renderCharts(); }, { deep: true });
onMounted(() => { renderCharts(); });
onUnmounted(() => { chartInst?.destroy(); pieInst?.destroy(); cookInst?.destroy(); });
</script>

<template>
  <AppCard>
    <SectionHeading icon="📊">Insights</SectionHeading>

    <EmptyState
      v-if="foodStore.data.length < 3"
      icon="📊"
      msg="Log at least 3 meals to see insights."
    />

    <template v-else>

      <!-- ── Date range controls ── -->
      <div class="ins-range">
        <div class="ins-presets">
          <button
            v-for="p in PRESETS"
            :key="p.label"
            :class="['ins-preset-btn', { 'ins-preset-btn--active': activePreset === p.label }]"
            @click="applyPreset(p.days, p.label)"
          >{{ p.label }}</button>
        </div>
        <div class="ins-date-inputs">
          <input
            type="date"
            class="ins-date-input"
            :value="rangeStart"
            :max="rangeEnd"
            @change="(e) => { rangeStart = (e.target as HTMLInputElement).value; onDateChange(); }"
          />
          <span class="ins-date-sep">→</span>
          <input
            type="date"
            class="ins-date-input"
            :value="rangeEnd"
            :min="rangeStart"
            :max="today"
            @change="(e) => { rangeEnd = (e.target as HTMLInputElement).value; onDateChange(); }"
          />
        </div>
      </div>

      <!-- ── Suggestion panel ── -->
      <div v-if="suggestedDishes.length > 0" class="suggest-panel">
        <div class="suggest-label">✨ Try next — popular dishes you haven't had recently</div>
        <div class="suggest-pills">
          <div v-for="s in suggestedDishes" :key="s.dish" class="suggest-pill">
            <span class="suggest-dish">{{ s.dish }}</span>
            <span class="suggest-count">{{ s.count }}×</span>
          </div>
        </div>
      </div>

      <!-- ── Stat chips ── -->
      <div class="insight-chips">
        <InsightChip
          emoji="🏆" label="Top Dish"
          :value="topDish ? topDish[0] : '—'"
          :sub="topDish ? `${topDish[1]}× cooked` : 'No data'"
          bg="var(--amber)" accent="#c47b1a"
        />
        <InsightChip
          emoji="🛵" label="Ordered"
          :value="`${orderedRatio}%`"
          :sub="`${orderedCount} of ${rangeDataAll.length}`"
          bg="var(--creamDark)" accent="#7a7068"
        />
        <InsightChip
          emoji="🏠" label="Home Cooked"
          :value="`${100 - orderedRatio}%`"
          :sub="`${homeCount} of ${rangeDataAll.length}`"
          bg="var(--sage)" accent="#3d6b50"
        />
        <InsightChip
          emoji="⏭" label="Skipped"
          :value="`${skippedCount}`"
          :sub="`in selected range`"
          bg="var(--creamDark)" accent="#7a7068"
        />
      </div>

      <!-- ── Home / Ordered / Skipped doughnut ── -->
      <div class="insight-section-title">🥗 Home vs Ordered vs Skipped</div>
      <div class="insight-chart-box insight-chart-box--pie">
        <canvas ref="entryPieRef" />
      </div>

      <!-- ── Top Dishes bar ── -->
      <template v-if="topDishes.length > 0">
        <div class="insight-section-title">🍽 Top Dishes</div>
        <div class="insight-chart-box">
          <canvas ref="chartRef" />
        </div>
      </template>

      <!-- ── Who Cooks Most bar ── -->
      <template v-if="topCooks.length > 0">
        <div class="insight-section-title">👨‍🍳 Who Cooks Most</div>
        <div class="insight-chart-box">
          <canvas ref="cookRef" />
        </div>
      </template>

    </template>
  </AppCard>
</template>

<style>
/* ── Date range ───────────────────────────────── */
.ins-range {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.85rem;
  padding: 0.55rem 0.7rem;
  background: var(--bb-cream-dark);
  border: 1px solid var(--bb-border);
  border-radius: var(--bb-r-md);
}
.ins-presets {
  display: flex;
  gap: 0.25rem;
}
.ins-preset-btn {
  padding: 0.2rem 0.6rem;
  border: 1.5px solid var(--bb-border);
  border-radius: var(--bb-r-full);
  background: var(--bb-white);
  color: var(--bb-ink-muted);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.12s;
  font-family: var(--bb-font-body);
}
.ins-preset-btn:hover { border-color: var(--bb-sage); color: var(--bb-sage); }
.ins-preset-btn--active {
  background: var(--bb-sage);
  border-color: var(--bb-sage);
  color: #fff;
}
.ins-date-inputs {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-wrap: wrap;
}
.ins-date-input {
  font-size: 0.875rem;
  font-family: var(--bb-font-body);
  border: 1.5px solid var(--bb-border);
  border-radius: var(--bb-r-sm);
  padding: 0.2rem 0.45rem;
  background: var(--bb-white);
  color: var(--bb-ink);
  min-width: 0;
  width: 7.5rem;
}
.ins-date-sep {
  font-size: 0.875rem;
  color: var(--bb-ink-muted);
}

/* ── Suggestion panel ─────────────────────────── */
.suggest-panel {
  background: linear-gradient(135deg, var(--bb-sage-pale), var(--bb-amber-pale));
  border: 1.5px solid var(--bb-sage-light);
  border-radius: var(--bb-r-lg);
  padding: 0.6rem 0.8rem;
  margin-bottom: 0.8rem;
}
.suggest-label {
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--bb-ink-muted);
  margin-bottom: 0.45rem;
}
.suggest-pills { display: flex; gap: 0.4rem; flex-wrap: wrap; }
.suggest-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: var(--bb-white);
  border: 1.5px solid var(--bb-sage-mid);
  border-radius: var(--bb-r-full);
  padding: 0.2rem 0.65rem;
}
.suggest-dish { font-size: 0.9rem; font-weight: 600; color: var(--bb-ink); }
.suggest-count {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--bb-sage);
  background: var(--bb-sage-pale);
  padding: 0.05rem 0.3rem;
  border-radius: var(--bb-r-full);
}

/* ── Chips grid ───────────────────────────────── */
.insight-chips {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
}

/* ── Section title ────────────────────────────── */
.insight-section-title {
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--bb-ink-muted);
  margin: 0.8rem 0 0.45rem;
}

/* ── Charts ───────────────────────────────────── */
.insight-chart-box {
  height: 180px;
  position: relative;
  margin-bottom: 0.7rem;
}
.insight-chart-box--pie {
  height: 210px;
  max-width: 290px;
  margin-left: auto;
  margin-right: auto;
}
</style>
