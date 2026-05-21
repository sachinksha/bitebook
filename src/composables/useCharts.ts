import { ref, onUnmounted } from 'vue';
import { Chart, type ChartConfiguration, type Chart as ChartInstance } from 'chart.js';

export function useCharts() {
  const chartInstances = ref<Map<string, ChartInstance>>(new Map());

  const build = (
    key: string,
    canvasEl: HTMLCanvasElement,
    type: ChartConfiguration['type'],
    data: ChartConfiguration['data'],
    options?: ChartConfiguration['options'],
  ): ChartInstance => {
    // Destroy existing chart if it exists
    const existing = chartInstances.value.get(key);
    if (existing) {
      existing.destroy();
    }

    const ctx = canvasEl.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    const chart = new Chart(ctx, {
      type,
      data,
      options,
    });

    chartInstances.value.set(key, chart);
    return chart;
  };

  const destroy = (key: string): void => {
    const chart = chartInstances.value.get(key);
    if (chart) {
      chart.destroy();
      chartInstances.value.delete(key);
    }
  };

  const destroyAll = (): void => {
    chartInstances.value.forEach((chart) => {
      chart.destroy();
    });
    chartInstances.value.clear();
  };

  onUnmounted(() => {
    destroyAll();
  });

  return {
    build,
    destroy,
    destroyAll,
  };
}
