import { http } from './http';

export const usersApi = {
  list: () => http.get('/admin/users').then((r) => r.data),
  create: (body) => http.post('/admin/users', body).then((r) => r.data),
  setActive: (id, active) =>
    http.patch(`/admin/users/${id}/active`, { active }).then((r) => r.data),
};