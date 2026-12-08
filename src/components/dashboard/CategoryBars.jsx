import { useEffect, useState } from 'react';
import { CATEGORIES, categoryLabel } from '../../lib/constants';

export default function CategoryBars({ data = {} }) {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 40);
    return () => clearTimeout(t);
  }, []);

  const rows = CATEGORIES.map((c) => [c, Number(data[c] ?? 0)]);
  const max = Math.max(1, ...rows.map(([, n]) => n));

  return (
    <div className="bars">
      {rows.map(([c, n], i) => (
        <div className="bar-row" key={c}>
          <span className="bar-label">{categoryLabel(c)}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: drawn ? `${(n / max) * 100}%` : '0%', transitionDelay: `${i * 60}ms` }} />
          </div>
          <strong className="tabular">{n}</strong>
        </div>
      ))}
    </div>
  );
}
