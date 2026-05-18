import { useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { THEME } from '../../styles/theme';
import './Button.css';

interface BtnProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  full?: boolean;
  disabled?: boolean;
  style?: CSSProperties;
  title?: string;
  type?: 'button' | 'submit' | 'reset';
}

interface VariantStyle {
  bg: string;
  color: string;
  border: string;
  hover: string;
}

export function Btn({
  children,
  onClick,
  variant = 'default',
  size = 'md',
  full,
  disabled,
  style,
  title,
  type = 'button',
}: BtnProps) {
  const variants: Record<string, VariantStyle> = {
    default: {
      bg: THEME.color.white,
      color: THEME.color.inkSoft,
      border: THEME.color.border,
      hover: THEME.color.creamDark,
    },
    primary: {
      bg: THEME.color.sage,
      color: '#fff',
      border: THEME.color.sage,
      hover: THEME.color.sageMid,
    },
    ghost: {
      bg: 'transparent',
      color: THEME.color.inkMuted,
      border: 'transparent',
      hover: THEME.color.sagePale,
    },
    danger: {
      bg: THEME.color.terraPale,
      color: THEME.color.terra,
      border: '#f2c4b0',
      hover: '#f8ddd3',
    },
  };

  const v = variants[variant] ?? variants['default']!;
  const sizeClass = `btn-size-${size}`;
  const [hov, setHov] = useState(false);

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`btn btn-${variant} ${sizeClass} ${full === true ? 'btn-full' : ''}`}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov && disabled !== true ? v.hover : v.bg,
        color: v.color,
        borderColor: v.border,
        ...style,
      }}
    >
      {children}
    </button>
  );
}
