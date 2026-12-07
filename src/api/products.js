import { request } from './client';

export const getAdminProducts = (params) => request('/api/admin/products', { params });

export const createProduct = (formData) =>
  request('/api/products', { method: 'POST', body: formData, formData: true });

export const updateProduct = (id, formData) =>
  request(`/api/products/${id}`, { method: 'PUT', body: formData, formData: true });

export const deleteProduct = (id) => request(`/api/products/${id}`, { method: 'DELETE' });
