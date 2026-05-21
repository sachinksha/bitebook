import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { ToastState, ToastVariant } from '../types';

export const useToastStore = defineStore('toast', () => {
  const toast = ref<ToastState | null>(null);
  let timer: ReturnType<typeof setTimeout> | null = null;

  const show = (msg: string, variant: ToastVariant = 'success'): void => {
    toast.value = { msg, variant, id: Date.now() };
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      toast.value = null;
    }, 2800);
  };

  return { toast, show };
});
