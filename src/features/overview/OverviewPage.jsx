import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BadgeCheck,
  Banknote,
  Clock,
  Package,
  Users,
} from 'lucide-react';
import { getSales, getSummary, getTopProducts } from '@/api/stats';
import { getOrders } from '@/api/orders';
import { LoadingBlock, ErrorBlock, useFetch } from '@/components/ui/states';
import { formatINR, formatDate, paymentStatusLabel, PAYMENT_STATUS_STYLES } from '@/utils/format';
import { PageTitle } from '@/App';

const RANGES = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '12m', label: '12 months' },
];

function MetricCard({ icon: Icon, label, value, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600',
    success: 'bg-success-50 text-success-600',
    warning: 'bg-warning-50 text-warning-600',
    accent: 'bg-accent-50 text-accent-600',
    danger: 'bg-danger-50 text-danger-600',
  };
  return (
    <div className="card p-4">
      <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon size={18} />
      </div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 text-xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function SalesChart({ sales }) {
  const points = Array.isArray(sales) ? sales : [];
  if (points.length === 0) {
    return <p className="py-10 text-center text-sm text-slate-500">No sales in this period.</p>;
  }
  const W = 640;
  const H = 200;
  const pad = { top: 14, right: 10, bottom: 26, left: 56 };
  const maxVal = Math.max(...points.map((p) => Number(p.sales) || 0), 1);
  const stepX = points.length > 1 ? (W - pad.left - pad.right) / (points.length - 1) : 0;
  const scaleY = (v) => pad.top + (H - pad.top - pad.bottom) * (1 - v / maxVal);

  const linePoints = points.map((p, i) => {
    const x = pad.left + (points.length > 1 ? i * stepX : (W - pad.left - pad.right) / 2);
    return `${x},${scaleY(Number(p.sales) || 0)}`;
  });
  const areaPoints = `${pad.left},${H - pad.bottom} ${linePoints.join(' ')} ${pad.left + (points.length - 1) * stepX},${H - pad.bottom}`;
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => ({ y: pad.top + (H - pad.top - pad.bottom) * (1 - f), v: maxVal * f }));
  const labelEvery = Math.max(1, Math.ceil(points.length / 8));

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Sales chart">
        {gridLines.map(({ y, v }) => (
          <g key={y}>
            <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
            <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
              {v >= 1000 ? `${Math.round(v / 1000)}k` : Math.round(v)}
            </text>
          </g>
        ))}
        <polygon points={areaPoints} fill="rgba(56,131,159,0.15)" />
        <polyline points={linePoints.join(' ')} fill="none" stroke="#38839f" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => {
          const x = pad.left + (points.length > 1 ? i * stepX : (W - pad.left - pad.right) / 2);
          return (
            <g key={p.period ?? p.label ?? p.date ?? i}>
              <circle cx={x} cy={scaleY(Number(p.sales) || 0)} r="3" fill="#38839f" />
              {i % labelEvery === 0 ? (
                <text x={x} y={H - 8} textAnchor="middle" fontSize="10" fill="#64748b">
                  {String(p.period ?? p.label ?? p.date ?? '').slice(p.period?.length === 7 ? 0 : -5)}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <div className="mt-2 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm sm:grid-cols-3">
        <p className="text-slate-500">
          Orders: <span className="font-semibold text-slate-800">{points.reduce((s, p) => s + (Number(p.orders) || 0), 0)}</span>
        </p>
        <p className="text-slate-500">
          Sales: <span className="font-semibold text-slate-800">{formatINR(points.reduce((s, p) => s + (Number(p.sales) || 0), 0))}</span>
        </p>
        <p className="text-slate-500">
          Period: <span className="font-semibold text-slate-800">{points[0].period ?? points[0].label ?? points[0].date} – {points.at(-1).period ?? points.at(-1).label ?? points.at(-1).date}</span>
        </p>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  const [range, setRange] = useState('30d');
  const summary = useFetch(() => getSummary(), []);
  const sales = useFetch(() => getSales(range), [range]);
  const topProducts = useFetch(() => getTopProducts(), []);
  const recent = useFetch(
    () => getOrders({ page: 1, limit: 5, paymentStatus: 'paid' }),
    []
  );

  const recentOrders = recent.data?.orders ?? [];
  const s = summary.data || {};
  const metrics = [
    { icon: Banknote, label: 'Total sales', value: formatINR(s.totalSales), tone: 'brand' },
    { icon: BadgeCheck, label: 'Paid orders', value: s.totalPaidOrders ?? '—', tone: 'success' },
    { icon: Clock, label: 'Pending payments', value: s.pendingPaymentOrders ?? '—', tone: 'warning' },
    { icon: Users, label: 'Customers', value: s.totalCustomers ?? '—', tone: 'brand' },
    { icon: Package, label: 'Products', value: s.totalProducts ?? '—', tone: 'accent' },
    { icon: AlertTriangle, label: 'Low stock', value: s.lowStockProducts ?? '—', tone: 'danger' },
  ];

  return (
    <div>
      <PageTitle title="Overview" />
      <p className="mt-1 text-sm text-slate-500">Business snapshot as of {formatDate(new Date())} (Asia/Kolkata).</p>

      {summary.loading ? (
        <LoadingBlock label="Loading metrics…" />
      ) : summary.error ? (
        <ErrorBlock error={summary.error} onRetry={summary.refetch} />
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {metrics.map((m) => (
            <MetricCard key={m.label} {...m} />
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-4 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-slate-900">Sales</h2>
            <div className="flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {RANGES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRange(r.value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    range === r.value ? 'bg-brand-600 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          {sales.loading ? (
            <LoadingBlock label="Loading sales…" />
          ) : sales.error ? (
            <ErrorBlock error={sales.error} onRetry={sales.refetch} />
          ) : (
            <SalesChart sales={sales.data} />
          )}
        </section>

        <section className="card p-4">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Top products</h2>
          {topProducts.loading ? (
            <LoadingBlock label="Loading products…" />
          ) : topProducts.error ? (
            <ErrorBlock error={topProducts.error} onRetry={topProducts.refetch} />
          ) : (topProducts.data || []).length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No sales yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {topProducts.data.map((p, i) => (
                <li key={p.productId || p.itemCode || p._id || i} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{p.name || p.itemName || 'Product'}</p>
                    <p className="text-xs text-slate-500">{p.itemCode || '—'} · {p.qty ?? p.unitsSold ?? p.sold ?? 0} sold</p>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">{formatINR(p.revenue)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="text-base font-semibold text-slate-900">Recent paid orders</h2>
          <Link to="/orders" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all
          </Link>
        </div>
        {recent.loading ? (
          <LoadingBlock label="Loading orders…" />
        ) : recent.error ? (
          <ErrorBlock error={recent.error} onRetry={recent.refetch} />
        ) : recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No paid orders yet.</p>
        ) : (
          <div className="overflow-x-auto border-t border-slate-100">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-head">Order</th>
                  <th className="table-head">Customer</th>
                  <th className="table-head">Date</th>
                  <th className="table-head">Payment</th>
                  <th className="table-head text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50">
                    <td className="table-cell">
                      <Link to={`/orders/${o._id}`} className="font-medium text-brand-600 hover:text-brand-700">
                        {o.orderNumber || o._id}
                      </Link>
                    </td>
                    <td className="table-cell">{o.customer?.name || '—'}</td>
                    <td className="table-cell">{formatDate(o.createdAt)}</td>
                    <td className="table-cell">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${PAYMENT_STATUS_STYLES[o.payment?.status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                        {paymentStatusLabel(o.payment?.status)}
                      </span>
                    </td>
                    <td className="table-cell text-right font-semibold">{formatINR(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
