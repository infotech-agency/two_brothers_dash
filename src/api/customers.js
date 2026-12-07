import { request } from './client';

export const getCustomers = (params) => request('/api/admin/customers', { params });
export const getCustomerOrders = (emailOrId) =>
  request(`/api/admin/customers/${encodeURIComponent(emailOrId)}/orders`);
