import { categoryLabel, statusLabel } from '../../lib/constants';
import { fmtShort } from '../../lib/format';
import { slaLeftMs, slaState } from '../../lib/sla';

export function StatusBadge({ status }) {
  return (
    <span className={`badge st-${status}`}>
      <i className="dot" />
      {statusLabel(status)}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge pr-${priority}`}>
      <i className="dot" />
      {priority}
    </span>
  );
}

export function CategoryTag({ category }) {
  return <span className="cat-tag">{categoryLabel(category)}</span>;
}

const SLA_LABEL = { ON_TRACK: 'ON TRACK', AT_RISK: 'AT RISK', BREACHED: 'BREACHED', MET: 'MET' };

// Live SLA pill: state + time left (pass `now` from useNow to keep it ticking)
export function SlaPill({ ticket, now }) {
  const state = slaState(ticket, now);
  const left = slaLeftMs(ticket, now);
  const showTime = state === 'ON_TRACK' || state === 'AT_RISK';
  return (
    <span className={`badge sla-${state}`}>
      <i className="dot" />
      {SLA_LABEL[state]}
      {showTime && <span className="mono"> {fmtShort(left)}</span>}
    </span>
  );
}
