const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatINR(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  return inrFormatter.format(n);
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ORDER_STATUS_LABELS = {
  placed: 'Order received',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  picked_up: 'Picked up',
  cancelled: 'Cancelled',
};

export function orderStatusLabel(status) {
  return ORDER_STATUS_LABELS[status] || (status ? String(status) : '—');
}

export const ORDER_STATUS_STYLES = {
  placed: 'bg-brand-50 text-brand-700 border-brand-200',
  packed: 'bg-accent-50 text-accent-700 border-accent-200',
  shipped: 'bg-sky-50 text-sky-700 border-sky-200',
  delivered: 'bg-success-50 text-success-700 border-success-100',
  picked_up: 'bg-success-50 text-success-700 border-success-100',
  cancelled: 'bg-danger-50 text-danger-700 border-danger-100',
};

export const PAYMENT_STATUS_STYLES = {
  paid: 'bg-success-50 text-success-700 border-success-100',
  pending: 'bg-warning-50 text-warning-700 border-warning-100',
  failed: 'bg-danger-50 text-danger-700 border-danger-100',
  refunded: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function paymentStatusLabel(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'paid' || s === 'captured') return 'Paid';
  if (s === 'pending' || s === 'created' || s === 'authorized') return 'Pending';
  if (s === 'failed') return 'Failed';
  if (s === 'refunded') return 'Refunded';
  return status ? String(status) : '—';
}

export function fulfillmentLabel(method) {
  return method === 'pickup' ? 'Self-pickup' : 'Delivery';
}
