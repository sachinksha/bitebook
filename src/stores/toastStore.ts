import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Toast {
  message: string;
  variant?: 'success' | 'error' | 'info' | 'warning';
}

export const useToastStore = defineStore('toast', () => {
  const toast = ref<Toast | null>(null);
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const show = (message: string, variant: Toast['variant'] = 'info'): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }

    toast.value = { message, variant };

    timeoutId = setTimeout(() => {
      toast.value = null;
      timeoutId = null;
    }, 2800);
  };

  const hide = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    toast.value = null;
  };

  return {
    toast,
    show,
    hide,
  };
});
