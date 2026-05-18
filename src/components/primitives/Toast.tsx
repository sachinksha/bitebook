import { THEME } from '../../styles/theme';
import type { ToastState } from '../../types';
import './Toast.css';

interface ToastProps {
  toast: ToastState | null;
}

export function Toast({ toast }: ToastProps) {
  if (toast == null) return null;
  const isErr = toast.variant === 'error';
  return (
    <div
      key={toast.id}
      className="toast"
      style={{
        background: isErr ? THEME.color.terra : THEME.color.sage,
      }}
    >
      {toast.msg}
    </div>
  );
}
