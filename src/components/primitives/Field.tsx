import type { CSSProperties, ReactNode } from 'react';
import { FieldLabel } from './Label';
import './Field.css';

interface FieldProps {
  label: string;
  children: ReactNode;
  style?: CSSProperties;
}

export function Field({ label, children, style }: FieldProps) {
  return (
    <div className="field" style={style}>
      <FieldLabel>{label}</FieldLabel>
      {children}
    </div>
  );
}
