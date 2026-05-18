import type { EntryType } from '../../types';
import './Badge.css';

interface BadgeProps {
  type: EntryType;
}

interface BadgeStyle {
  label: string;
}

export function Badge({ type }: BadgeProps) {
  const m: Partial<Record<EntryType, BadgeStyle>> = {
    Home: { label: '🏠 Home' },
    Ordered: { label: '🛵 Ordered' },
    Skipped: { label: '⏭ Skipped' },
  };

  const style = m[type];

  return <span className="badge">{style?.label}</span>;
}
