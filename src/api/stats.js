import { request } from './client';

export const getSummary = () => request('/api/admin/stats/summary');
export const getSales = (range) => request('/api/admin/stats/sales', { params: { range } });
export const getTopProducts = () => request('/api/admin/stats/top-products');
