export const STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
export const PRIORITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
export const CATEGORIES = ['IT_SUPPORT', 'SOFTWARE', 'HARDWARE', 'NETWORK', 'ACCESS', 'OTHER'];

// Must match the backend (TicketService.SLA_HOURS)
export const SLA_HOURS = { CRITICAL: 2, HIGH: 8, MEDIUM: 24, LOW: 48 };

export const TITLE_MAX = 120;
export const DESC_MAX = 3000;
export const PAGE_SIZE = 10;

export const pretty = (v) =>
  v ? v.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : '';
export const statusLabel = (s) => (s ? s.replace(/_/g, ' ') : '');
export const categoryLabel = (c) => (c ? c.replace(/_/g, ' ') : '');
