import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  Info,
  MapPin,
  Truck,
} from 'lucide-react';
import { getOrder, updateOrderStatus } from '@/api/orders';
import { LoadingBlock, ErrorBlock, useFetch } from '@/components/ui/states';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { PageTitle } from '@/App';
import {
  formatDateTime,
  formatINR,
  fulfillmentLabel,
  orderStatusLabel,
  paymentStatusLabel,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
} from '@/utils/format';

const DELIVERY_STATUSES = ['placed', 'packed', 'shipped', 'delivered', 'cancelled'];
const PICKUP_STATUSES = ['placed', 'packed', 'picked_up', 'cancelled'];

function Row({ label, children }) {
  return (
    <div className="py-2">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm text-slate-800">{children}</p>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useFetch(() => getOrder(id), [id]);

  const backTo = searchParams.get('back');
  const backParams = backTo ? `?${backTo}` : '';

  const [newStatus, setNewStatus] = useState('');
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [showCancel, setShowCancel] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState('');

  const order = data;

  useEffect(() => {
    if (order) {
      setNewStatus(order.orderStatus || 'placed');
      setCourierName(order.courierName || '');
      setTrackingNumber(order.trackingNumber || '');
      setSaved('');
      setSaveError('');
    }
  }, [order]);

  const isPickup = order?.fulfillmentMethod === 'pickup';
  const allowed = useMemo(
    () => (isPickup ? PICKUP_STATUSES : DELIVERY_STATUSES),
    [isPickup]
  );
  const isCancelled = order?.orderStatus === 'cancelled';
  const isDelivered = order?.orderStatus === 'delivered' || order?.orderStatus === 'picked_up';
  const changed =
    order &&
    (newStatus !== (order.orderStatus || 'placed') ||
      courierName !== (order.courierName || '') ||
      trackingNumber !== (order.trackingNumber || ''));

  async function save() {
    setSaving(true);
    setSaveError('');
    try {
      const body = { orderStatus: newStatus };
      if (!isPickup && (newStatus === 'shipped' || courierName || trackingNumber)) {
        if (courierName.trim()) body.courierName = courierName.trim();
        if (trackingNumber.trim()) body.trackingNumber = trackingNumber.trim();
      }
      const updated = await updateOrderStatus(id, body);
      const next = updated?.order || updated;
      setSaved('Order status updated.');
      if (next) {
        setNewStatus(next.orderStatus || newStatus);
        setCourierName(next.courierName || '');
        setTrackingNumber(next.trackingNumber || '');
      }
      refetch();
    } catch (err) {
      setSaveError(err.message || 'Could not update the order status.');
    } finally {
      setSaving(false);
    }
  }

  async function cancelOrder() {
    setSaving(true);
    setSaveError('');
    try {
      await updateOrderStatus(id, { orderStatus: 'cancelled' });
      setShowCancel(false);
      setSaved('Order cancelled.');
      refetch();
    } catch (err) {
      setShowCancel(false);
      setSaveError(err.message || 'Could not cancel the order.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingBlock label="Loading order…" />;
  if (error) return <ErrorBlock error={error} onRetry={refetch} />;
  if (!order) return <ErrorBlock error={{ message: 'Order not found.' }} onRetry={refetch} />;

  const address = order.customer?.address;
  const hasIssue = Boolean(order.inventoryIssue || order.hasInventoryIssue);

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate(`/orders${backParams}`)}
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={15} /> Back to orders
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle title={order.orderNumber || 'Order'} />
        <div className="flex gap-2">
          <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${PAYMENT_STATUS_STYLES[order.paymentStatus] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
            Payment: {paymentStatusLabel(order.paymentStatus)}
          </span>
          <span className="inline-flex rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
            {fulfillmentLabel(order.fulfillmentMethod)}
          </span>
        </div>
      </div>
      <p className="mt-1 text-sm text-slate-500">Placed {formatDateTime(order.createdAt)} (Asia/Kolkata)</p>

      {hasIssue ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-danger-200 bg-danger-50 px-4 py-3" role="alert">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-danger-600" />
          <div>
            <p className="text-sm font-semibold text-danger-700">Inventory issue</p>
            <p className="text-sm text-danger-700">
              {typeof order.inventoryIssue === 'string'
                ? order.inventoryIssue
                : 'This order has an inventory problem that must be resolved before fulfillment.'}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="card p-4">
            <h2 className="text-base font-semibold text-slate-900">Items</h2>
            <div className="mt-3 divide-y divide-slate-100">
              {(order.items || []).map((item, i) => (
                <div key={item.product?._id || item.productId || i} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800">{item.name || item.product?.name || 'Item'}</p>
                    <p className="text-xs text-slate-500">
                      {item.itemCode || item.product?.itemCode || '—'} · Qty {item.qty ?? item.quantity ?? 1} × {formatINR(item.price ?? item.product?.price)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    {formatINR((item.qty ?? item.quantity ?? 1) * (item.price ?? item.product?.price ?? 0))}
                  </p>
                </div>
              ))}
            </div>
            <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-medium text-slate-800">{formatINR(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Shipping</dt>
                <dd className="font-medium text-slate-800">{formatINR(order.shippingCharge ?? 0)}</dd>
              </div>
              <div className="flex justify-between text-base">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="font-bold text-slate-900">{formatINR(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="card p-4">
            <h2 className="text-base font-semibold text-slate-900">Customer & payment</h2>
            <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
              <Row label="Name">{order.customer?.name || '—'}</Row>
              <Row label="Phone">{order.customer?.phone || '—'}</Row>
              <Row label="Email">{order.customer?.email || '—'}</Row>
              <Row label="GSTIN">{order.customer?.gstin || '—'}</Row>
              <div className="sm:col-span-2">
                <Row label="Address">
                  {address ? (
                    <span className="inline-flex items-start gap-1.5">
                      <MapPin size={14} className="mt-0.5 shrink-0 text-slate-400" />
                      {[address.line1, address.line2, address.city, address.state, address.pincode].filter(Boolean).join(', ') || '—'}
                    </span>
                  ) : isPickup ? (
                    <span className="text-slate-500">Self-pickup — no delivery address</span>
                  ) : (
                    '—'
                  )}
                </Row>
              </div>
              <Row label="Razorpay order ID">
                <span className="font-mono text-xs">{order.razorpay?.orderId || order.razorpayOrderId || '—'}</span>
              </Row>
              <Row label="Razorpay payment ID">
                <span className="font-mono text-xs">{order.razorpay?.paymentId || order.razorpayPaymentId || '—'}</span>
              </Row>
            </div>
          </section>
        </div>

        <section className="card h-fit p-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Truck size={17} /> Fulfillment
          </h2>

          {isCancelled ? (
            <div className="mt-3 rounded-lg border border-danger-100 bg-danger-50 px-3 py-2.5 text-sm text-danger-700">
              This order is cancelled. Fulfillment controls are disabled.
            </div>
          ) : (
            <>
              <div className="mt-3">
                <label htmlFor="status" className="mb-1 block text-sm font-medium text-slate-700">
                  Order status
                </label>
                <div className="relative">
                  <select
                    id="status"
                    className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3 py-2 pr-9 text-sm text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:bg-slate-50 disabled:text-slate-400"
                    value={newStatus}
                    disabled={saving || isDelivered}
                    onChange={(e) => setNewStatus(e.target.value)}
                  >
                    {allowed.map((s) => (
                      <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                  <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
                {isDelivered ? (
                  <p className="mt-1.5 text-xs text-slate-500">This order is complete; no further status changes.</p>
                ) : null}
              </div>

              {!isPickup ? (
                <div className="mt-3 space-y-3">
                  <div>
                    <label htmlFor="courier" className="mb-1 block text-sm font-medium text-slate-700">
                      Courier name
                    </label>
                    <input
                      id="courier"
                      type="text"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                      placeholder="e.g. BlueDart"
                      value={courierName}
                      disabled={saving || isDelivered}
                      onChange={(e) => setCourierName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="tracking" className="mb-1 block text-sm font-medium text-slate-700">
                      Tracking number
                    </label>
                    <input
                      id="tracking"
                      type="text"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                      placeholder="Enter tracking number"
                      value={trackingNumber}
                      disabled={saving || isDelivered}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">Self-pickup order — courier details are not used.</p>
              )}

              {saveError ? (
                <p className="mt-3 rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-700" role="alert">{saveError}</p>
              ) : null}
              {saved ? (
                <p className="mt-3 rounded-lg bg-success-50 px-3 py-2 text-sm text-success-700" role="status">{saved}</p>
              ) : null}

              <button
                type="button"
                onClick={save}
                disabled={saving || !changed || isDelivered}
                className="mt-4 w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save status'}
              </button>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
                <Info size={13} className="mt-0.5 shrink-0" />
                Status changes do not issue refunds. Handle refunds in Razorpay.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
