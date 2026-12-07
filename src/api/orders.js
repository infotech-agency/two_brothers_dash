import { request } from './client';

export const getOrders = (params) => request('/api/admin/orders', { params });
export const getOrder = (id) => request(`/api/admin/orders/${id}`);
export const updateOrderStatus = (id, body) =>
  request(`/api/admin/orders/${id}/status`, { method: 'PUT', body });
