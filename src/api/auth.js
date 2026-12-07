import { request } from './client';

export const loginAdmin = (email, password) =>
  request('/api/auth/admin/login', { method: 'POST', body: { email, password }, auth: false });
