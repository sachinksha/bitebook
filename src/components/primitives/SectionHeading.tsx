import type { ReactNode } from 'react';
import { THEME } from '../../styles/theme';
import './SectionHeading.css';

interface SectionHeadingProps {
  icon: ReactNode;
  iconBg?: string;
  children: ReactNode;
  aside?: ReactNode;
}

export function SectionHeading({ icon, iconBg, children, aside }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-heading-left">
        <span
          className="section-heading-icon"
          style={{ background: iconBg ?? THEME.color.sagePale }}
        >
          {icon}
        </span>
        <span className="section-heading-text">{children}</span>
      </div>
      {aside != null && <div>{aside}</div>}
    </div>
  );
}
