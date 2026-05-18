import type { ReactNode } from 'react';
import './Label.css';

interface FieldLabelProps {
  children: ReactNode;
}

export function FieldLabel({ children }: FieldLabelProps) {
  return <label className="field-label">{children}</label>;
}
