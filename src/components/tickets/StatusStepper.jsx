import { Check } from 'lucide-react';
import { STATUSES, statusLabel } from '../../lib/constants';

export default function StatusStepper({ status }) {
  const idx = Math.max(0, STATUSES.indexOf(status));
  const pct = (idx / (STATUSES.length - 1)) * 100;
  return (
    <div className="stepper" role="list" aria-label="Ticket progress">
      <div className="stepper-line">
        <div className="stepper-fill" style={{ width: `${pct}%` }} />
      </div>
      {STATUSES.map((s, i) => (
        <div key={s} role="listitem" className={`step st-${s} ${i < idx ? 'done' : ''} ${i === idx ? 'current' : ''}`} aria-current={i === idx ? 'step' : undefined}>
          <span className="step-node">{i < idx ? <Check size={12} strokeWidth={3} /> : null}</span>
          <span className="step-label">{statusLabel(s)}</span>
        </div>
      ))}
    </div>
  );
}
