// import { Link, useParams } from 'react-router-dom';
// import { ArrowLeft, Eye } from 'lucide-react';
// import { getCustomerOrders } from '@/api/customers';
// import { LoadingBlock, ErrorBlock, EmptyBlock, useFetch } from '@/components/ui/states';
// import {
//   formatDateTime,
//   formatINR,
//   fulfillmentLabel,
//   orderStatusLabel,
//   paymentStatusLabel,
//   PAYMENT_STATUS_STYLES,
//   ORDER_STATUS_STYLES,
// } from '@/utils/format';
// import { PageTitle } from '@/App';

// export default function CustomerDetailPage() {
//   const { emailOrId } = useParams();
//   const decoded = decodeURIComponent(emailOrId);
//   const { data, loading, error, refetch } = useFetch(() => getCustomerOrders(decoded), [emailOrId]);

//   const items = Array.isArray(data) ? data : data?.items || [];

//   return (
//     <div>
//       <Link
//         to="/customers"
//         className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
//       >
//         <ArrowLeft size={15} /> Back to customers
//       </Link>
//       <PageTitle title={decoded} />
//       <p className="mt-1 text-sm text-slate-500">Paid order history for this customer.</p>

//       {loading ? (
//         <LoadingBlock label="Loading order history…" />
//       ) : error ? (
//         <ErrorBlock error={error} onRetry={refetch} />
//       ) : items.length === 0 ? (
//         <EmptyBlock title="No paid orders yet for this customer." />
//       ) : (
//         <div className="card mt-4 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-slate-100">
//               <thead className="bg-slate-50">
//                 <tr>
//                   <th className="table-head">Order</th>
//                   <th className="table-head">Date</th>
//                   <th className="table-head">Payment</th>
//                   <th className="table-head">Status</th>
//                   <th className="table-head">Fulfillment</th>
//                   <th className="table-head text-right">Total</th>
//                   <th className="table-head"><span className="sr-only">Actions</span></th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {items.map((o, i) => (
//                   <tr key={o._id || i} className="hover:bg-slate-50">
//                     <td className="table-cell font-medium text-slate-900">{o.orderNumber || o._id}</td>
//                     <td className="table-cell whitespace-nowrap text-xs">{formatDateTime(o.createdAt)}</td>
//                     <td className="table-cell">
//                       <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${PAYMENT_STATUS_STYLES[o.paymentStatus] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
//                         {paymentStatusLabel(o.paymentStatus)}
//                       </span>
//                     </td>
//                     <td className="table-cell">
//                       <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${ORDER_STATUS_STYLES[o.orderStatus] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
//                         {orderStatusLabel(o.orderStatus)}
//                       </span>
//                     </td>
//                     <td className="table-cell text-xs">{fulfillmentLabel(o.fulfillmentMethod)}</td>
//                     <td className="table-cell text-right font-semibold">{formatINR(o.total)}</td>
//                     <td className="table-cell text-right">
//                       <Link
//                         to={`/orders/${o._id}`}
//                         className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
//                       >
//                         <Eye size={13} /> View
//                       </Link>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import { getCustomerOrders } from '@/api/customers';
import {
  LoadingBlock,
  ErrorBlock,
  EmptyBlock,
  useFetch,
} from '@/components/ui/states';
import {
  formatDateTime,
  formatINR,
  fulfillmentLabel,
  orderStatusLabel,
  paymentStatusLabel,
  PAYMENT_STATUS_STYLES,
  ORDER_STATUS_STYLES,
} from '@/utils/format';
import { PageTitle } from '@/App';

const BADGE_CLASS =
  'inline-flex rounded-full border px-2 py-0.5 text-xs font-medium';
const DEFAULT_BADGE_STYLE = 'border-slate-200 bg-slate-100 text-slate-600';

export default function CustomerDetailPage() {
  const { emailOrId } = useParams();

  const { data, loading, error, refetch } = useFetch(
    () => getCustomerOrders(emailOrId),
    [emailOrId]
  );

  const orders = data?.orders ?? [];

  return (
    <div>
      <Link
        to="/customers"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft size={15} aria-hidden="true" /> Back to customers
      </Link>

      <PageTitle title={emailOrId} />
      <p className="mt-1 text-sm text-slate-500">
        Order history for this customer.
      </p>

      {loading ? (
        <LoadingBlock label="Loading order history…" />
      ) : error ? (
        <ErrorBlock error={error} onRetry={refetch} />
      ) : orders.length === 0 ? (
        <EmptyBlock title="No orders found for this customer." />
      ) : (
        <div className="card mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-head">Order</th>
                  <th className="table-head">Date</th>
                  <th className="table-head">Payment</th>
                  <th className="table-head">Status</th>
                  <th className="table-head">Fulfillment</th>
                  <th className="table-head text-right">Total</th>
                  <th className="table-head">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const paymentStatus = order.payment?.status;
                  const orderStatus = order.orderStatus;

                  return (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="table-cell font-medium text-slate-900">
                        {order.orderNumber || order._id}
                      </td>
                      <td className="table-cell whitespace-nowrap text-xs">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="table-cell">
                        <span
                          className={`${BADGE_CLASS} ${
                            PAYMENT_STATUS_STYLES[paymentStatus] ||
                            DEFAULT_BADGE_STYLE
                          }`}
                        >
                          {paymentStatus ? paymentStatusLabel(paymentStatus) : '—'}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span
                          className={`${BADGE_CLASS} ${
                            ORDER_STATUS_STYLES[orderStatus] ||
                            DEFAULT_BADGE_STYLE
                          }`}
                        >
                          {orderStatus ? orderStatusLabel(orderStatus) : '—'}
                        </span>
                      </td>
                      <td className="table-cell text-xs">
                        {fulfillmentLabel(order.fulfillmentMethod || 'delivery')}
                      </td>
                      <td className="table-cell text-right font-semibold">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="table-cell text-right">
                        <Link
                          to={`/orders/${order._id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Eye size={13} aria-hidden="true" /> View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}