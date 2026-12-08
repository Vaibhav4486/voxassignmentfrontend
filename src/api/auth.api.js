import { http } from './http';

export const authApi = {
  login: (email, password) => http.post('/auth/login', { email, password }).then((r) => r.data),
  register: (body) => http.post('/auth/register', body).then((r) => r.data),
};
