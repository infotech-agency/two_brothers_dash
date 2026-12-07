import { request } from './client';

export const getAdminCategories = () => request('/api/admin/categories');

export const createCategory = (formData) =>
  request('/api/categories', { method: 'POST', body: formData, formData: true });

export const updateCategory = (id, formData) =>
  request(`/api/categories/${id}`, { method: 'PUT', body: formData, formData: true });

export const deleteCategory = (id) => request(`/api/categories/${id}`, { method: 'DELETE' });
