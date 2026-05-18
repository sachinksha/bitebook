import { useRef, useCallback, useEffect } from 'react';
import { Chart } from 'chart.js/auto';
import type { ChartType, ChartData, ChartOptions } from 'chart.js';

interface Destroyable {
  destroy(): void;
}

export function useCharts() {
  const inst = useRef<Record<string, Destroyable>>({});

  const build = useCallback(
    <TType extends ChartType>(
      key: string,
      el: HTMLCanvasElement | null,
      type: TType,
      data: ChartData<TType>,
      options?: ChartOptions<TType>,
    ): void => {
      if (!el) return;
      inst.current[key]?.destroy();
      inst.current[key] = new Chart<TType>(el, { type, data, options });
    },
    [],
  );

  useEffect(
    () => () => {
      Object.values(inst.current).forEach((c) => c.destroy());
    },
    [],
  );

  return build;
}
