import { useState } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { THEME } from '../../styles/theme';
import './Select.css';

interface SelProps extends SelectHTMLAttributes<HTMLSelectElement> {}

export function Sel({ style, ...props }: SelProps) {
  const [foc, setFoc] = useState(false);
  return (
    <select
      onFocus={() => setFoc(true)}
      onBlur={() => setFoc(false)}
      className={`sel ${foc ? 'sel-focused' : ''}`}
      style={{
        borderColor: foc ? THEME.color.sage : THEME.color.border,
        ...style,
      }}
      {...props}
    />
  );
}
