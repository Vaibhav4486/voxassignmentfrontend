import { Link } from 'react-router-dom';
import AnimatedNumber from '../ui/AnimatedNumber';

export default function KpiCard({ label, value, tone, to, pulse, index = 0 }) {
  const body = (
    <>
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">
        <AnimatedNumber value={value} />
      </span>
    </>
  );
  const cls = `kpi tone-${tone} ${pulse ? 'pulse' : ''}`;
  const style = { animationDelay: `${index * 60}ms` };
  return to ? (
    <Link to={to} className={`${cls} kpi-link`} style={style}>
      {body}
    </Link>
  ) : (
    <div className={cls} style={style}>
      {body}
    </div>
  );
}
