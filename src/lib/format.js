// Backend sends LocalDateTime (no timezone), usually as an ISO string.
// Some Jackson setups send arrays like [2026,12,7,10,31,12,0]; handle both.
export function toMs(v) {
  if (v === null || v === undefined || v === '') return NaN;
  if (Array.isArray(v)) {
    const [y, mo, d, h = 0, mi = 0, s = 0, n = 0] = v;
    return new Date(y, mo - 1, d, h, mi, s, Math.floor(n / 1e6)).getTime();
  }
  if (typeof v === 'string') return new Date(v.replace(/(\.\d{3})\d+/, '$1')).getTime();
  return new Date(v).getTime();
}

const pad = (n) => String(Math.floor(n)).padStart(2, '0');

export function fmtDateTime(v) {
  const ms = toMs(v);
  if (Number.isNaN(ms)) return '-';
  const d = new Date(ms);
  const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  return `${date}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fmtTime(v) {
  const ms = toMs(v);
  if (Number.isNaN(ms)) return '';
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fmtDueLong(ms) {
  const d = new Date(ms);
  const day = d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });
  let h = d.getHours();
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${day} · ${h}:${pad(d.getMinutes())} ${ap}`;
}

export function timeAgo(v) {
  const ms = typeof v === 'number' ? v : toMs(v);
  if (Number.isNaN(ms)) return 'never';
  const diff = Date.now() - ms;
  if (diff < 45_000) return 'just now';
  const m = Math.round(diff / 60_000);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return fmtDateTime(ms);
}

// 01:42:09 (used on the SLA ring)
export function fmtClock(ms) {
  const neg = ms < 0;
  const t = Math.floor(Math.abs(ms) / 1000);
  const s = `${pad(t / 3600)}:${pad((t % 3600) / 60)}:${pad(t % 60)}`;
  return neg ? `-${s}` : s;
}

// 1:42 or 2d 4h (used on list pills)
export function fmtShort(ms) {
  const t = Math.floor(Math.abs(ms) / 60_000);
  const h = Math.floor(t / 60);
  const m = t % 60;
  if (h >= 24) return `${Math.floor(h / 24)}d ${h % 24}h`;
  return `${h}:${pad(m)}`;
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
