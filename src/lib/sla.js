import { SLA_HOURS } from './constants';
import { toMs } from './format';

const FINISHED = ['RESOLVED', 'CLOSED'];

export const isFinished = (t) => FINISHED.includes(t.status);

// ON_TRACK | AT_RISK | BREACHED | MET
export function slaState(t, now = Date.now()) {
  const due = toMs(t.slaDeadline);
  if (isFinished(t)) {
    const end = toMs(t.resolvedAt ?? t.closedAt);
    if (!Number.isNaN(end)) return end > due ? 'BREACHED' : 'MET';
    return t.slaBreached ? 'BREACHED' : 'MET';
  }
  const total = (SLA_HOURS[t.priority] ?? 24) * 3_600_000;
  const left = due - now;
  // the server scheduler flags breaches every 30 min, so also compare the clock
  if (t.slaBreached || left <= 0) return 'BREACHED';
  return left / total < 0.25 ? 'AT_RISK' : 'ON_TRACK';
}

export const slaLeftMs = (t, now = Date.now()) => toMs(t.slaDeadline) - now;

export const slaTotalMs = (t) => (SLA_HOURS[t.priority] ?? 24) * 3_600_000;
