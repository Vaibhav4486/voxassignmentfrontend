import { useEffect, useState } from 'react';
import { PRIORITIES } from '../../lib/constants';

const R = 52;
const C = 2 * Math.PI * R;

export default function PriorityDonut({ data = {} }) {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 40);
    return () => clearTimeout(t);
  }, []);

  const entries = PRIORITIES.map((p) => [p, Number(data[p] ?? 0)]);
  const total = entries.reduce((a, [, n]) => a + n, 0);
  let acc = 0;
  const segs = entries.map(([p, n]) => {
    const frac = total ? n / total : 0;
    const seg = { p, n, frac, offset: acc };
    acc += frac;
    return seg;
  });

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={`${total} tickets by priority`}>
        <circle cx="70" cy="70" r={R} className="donut-track" />
        {segs.map(
          (s, i) =>
            s.n > 0 && (
              <circle
                key={s.p}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={`var(--p-${s.p})`}
                strokeWidth="14"
                strokeDasharray={drawn ? `${Math.max(0, s.frac * C - 2)} ${C}` : `0 ${C}`}
                strokeDashoffset={-s.offset * C}
                transform="rotate(-90 70 70)"
                style={{ transition: `stroke-dasharray 900ms cubic-bezier(.22,1,.36,1) ${i * 100}ms` }}
              >
                <title>{`${s.p}: ${s.n}`}</title>
              </circle>
            )
        )}
        <text x="70" y="68" textAnchor="middle" className="donut-total">
          {total}
        </text>
        <text x="70" y="85" textAnchor="middle" className="donut-sub">
          total
        </text>
      </svg>
      <ul className="legend">
        {segs.map((s) => (
          <li key={s.p}>
            <i className="dot" style={{ background: `var(--p-${s.p})` }} />
            <span>{s.p.charAt(0) + s.p.slice(1).toLowerCase()}</span>
            <strong className="tabular">{s.n}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
