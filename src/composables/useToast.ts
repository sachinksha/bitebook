import { useToastStore } from '../stores/toastStore';

export function useToast() {
  const store = useToastStore();
  return store;
}
