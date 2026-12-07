import { stampMeta } from '@/lib/comic';

const burst = (() => {
  const pts: string[] = [];
  const n = 14;
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? 48 : 36;
    const a = (i / (n * 2)) * Math.PI * 2;
    pts.push(`${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r * 0.78).toFixed(1)}`);
  }
  return pts.join(' ');
})();

export function Stamp({ id, size = 64, rotate = -8, className = '' }: { id: string; size?: number; rotate?: number; className?: string }) {
  const m = stampMeta(id);
  const fs = id.length > 4 ? 19 : 24;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} style={{ transform: `rotate(${rotate}deg)` }} aria-hidden>
      <polygon points={burst} fill={m.color} stroke="#1e1e1e" strokeWidth="4" strokeLinejoin="round" />
      {id === 'RIP' && <path d="M38 66 L38 44 Q50 30 62 44 L62 66" fill="#faf7f2" stroke="#1e1e1e" strokeWidth="3" opacity=".9" />}
      {id === 'SUS' && (
        <g>
          <ellipse cx="38" cy="34" rx="7" ry="5" fill="#faf7f2" stroke="#1e1e1e" strokeWidth="2.5" />
          <ellipse cx="62" cy="34" rx="7" ry="5" fill="#faf7f2" stroke="#1e1e1e" strokeWidth="2.5" />
          <circle cx="41" cy="34" r="2.5" fill="#1e1e1e" />
          <circle cx="65" cy="34" r="2.5" fill="#1e1e1e" />
        </g>
      )}
      <text x="50" y={id === 'SUS' ? 66 : 58} textAnchor="middle" fontFamily="Bangers, Fredoka, sans-serif" fontSize={fs} fill={m.text} stroke="#1e1e1e" strokeWidth={m.text === '#1e1e1e' ? 0 : 1} letterSpacing="1">
        {id}
      </text>
    </svg>
  );
}
