import './InsightChip.css';

interface InsightChipProps {
  emoji: string;
  label: string;
  value: string;
  sub: string;
  bg: string;
  accent: string;
}

export function InsightChip({ emoji, label, value, sub, bg, accent }: InsightChipProps) {
  return (
    <div className="insight-chip" style={{ background: bg, borderColor: `${accent}33` }}>
      <div className="insight-chip-label">
        {emoji} {label}
      </div>
      <div className="insight-chip-value">{value || '—'}</div>
      <div className="insight-chip-sub">{sub}</div>
    </div>
  );
}
