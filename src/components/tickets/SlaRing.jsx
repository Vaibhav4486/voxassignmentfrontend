import { fmtClock } from '../../lib/format';
import { isFinished, slaLeftMs, slaState, slaTotalMs } from '../../lib/sla';

const R = 46;
const C = 2 * Math.PI * R;
const LABEL = { ON_TRACK: 'ON TRACK', AT_RISK: 'AT RISK', BREACHED: 'BREACHED', MET: 'SLA MET' };

export default function SlaRing({ ticket, now }) {
  const state = slaState(ticket, now);
  const done = isFinished(ticket);
  const left = slaLeftMs(ticket, now);
  const progress = done ? 1 : Math.max(0, Math.min(1, left / slaTotalMs(ticket)));
  const overdue = !done && left <= 0;

  return (
    <div className={`sla-card sla-${state}`}>
      <div className={`ring ${state === 'BREACHED' ? 'ring-pulse' : ''}`}>
        <svg viewBox="0 0 110 110" aria-hidden="true">
          <circle cx="55" cy="55" r={R} className="ring-track" />
          <circle
            cx="55"
            cy="55"
            r={R}
            className="ring-prog"
            strokeDasharray={`${progress * C} ${C}`}
            transform="rotate(-90 55 55)"
          />
        </svg>
        <div className="ring-center">
          {done ? (
            <>
              <strong>{state === 'MET' ? 'Met' : 'Missed'}</strong>
              <span>{ticket.status === 'CLOSED' ? 'closed' : 'resolved'}</span>
            </>
          ) : (
            <>
              <strong className="mono">{fmtClock(Math.abs(left))}</strong>
              <span>{overdue ? 'OVERDUE' : 'REMAINING'}</span>
            </>
          )}
        </div>
      </div>
      <span className={`badge sla-${state}`}>
        <i className="dot" />
        {LABEL[state]}
      </span>
    </div>
  );
}
