import { http } from './http';

// the backend treats "" as a real value, so drop empty params
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v != null));

export const ticketsApi = {
  list: (p = {}) =>
    http
      .get('/tickets', { params: clean({ page: 0, size: 10, sort: 'createdAt,desc', ...p }) })
      .then((r) => r.data), // Spring Page: content, totalElements, totalPages, number
  get: (id) => http.get(`/tickets/${id}`).then((r) => r.data),
  create: (body) => http.post('/tickets', body).then((r) => r.data),
  assign: (id, agentId) => http.patch(`/tickets/${id}/assign`, { agentId }).then((r) => r.data),
  setStatus: (id, status, reason) =>
    http.patch(`/tickets/${id}/status`, { status, reason: reason || null }).then((r) => r.data),
  history: (id) => http.get(`/tickets/${id}/history`).then((r) => r.data),
  comments: (id) => http.get(`/tickets/${id}/comments`).then((r) => r.data),
  addComment: (id, content, internal) =>
    http.post(`/tickets/${id}/comments`, { content, internal: !!internal }).then((r) => r.data),
};
