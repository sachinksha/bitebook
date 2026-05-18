import { useState, useCallback, useRef } from 'react';
import type { ToastState, ToastVariant } from '../types';

export function useToast() {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((msg: string, variant: ToastVariant = 'success'): void => {
    setToast({ msg, variant, id: Date.now() });
    if (timer.current != null) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  return { toast, show };
}
