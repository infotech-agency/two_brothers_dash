// import { useState } from 'react';
// import { Link, useSearchParams } from 'react-router-dom';
// import { ChevronDown, Eye } from 'lucide-react';
// import { getOrders } from '@/api/orders';
// import { LoadingBlock, ErrorBlock, EmptyBlock } from '@/components/ui/states';
// import Pagination from '@/components/ui/Pagination';
// import { useFetch } from '@/components/ui/states';
// import {
//   formatDateTime,
//   fulfillmentLabel,
//   orderStatusLabel,
//   paymentStatusLabel,
//   PAYMENT_STATUS_STYLES,
//   ORDER_STATUS_STYLES,
//   ORDER_STATUS_LABELS,
//   formatINR,
// } from '@/utils/format';

// const PAYMENT_FILTERS = [
//   { value: 'paid', label: 'Paid' },
//   { value: 'pending', label: 'Pending payment' },
//   { value: 'failed', label: 'Failed' },
//   { value: 'all', label: 'All payment statuses' },
// ];

// const FULFILLMENT_FILTERS = [
//   { value: '', label: 'All fulfillment methods' },
//   { value: 'delivery', label: 'Delivery' },
//   { value: 'pickup', label: 'Self-pickup' },
// ];

// const ORDER_STATUS_FILTERS = [
//   { value: '', label: 'All order statuses' },
//   ...Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label })),
// ];

// const selectClass =
//   'rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';

// export default function OrdersPage() {
//   const [searchParams, setSearchParams] = useSearchParams();
//   const page = Number(searchParams.get('page')) || 1;
//   const paymentStatus = searchParams.get('paymentStatus') || 'paid';
//   const orderStatus = searchParams.get('orderStatus') || '';
//   const fulfillmentMethod = searchParams.get('fulfillmentMethod') || '';
//   const from = searchParams.get('from') || '';
//   const to = searchParams.get('to') || '';
//   const search = searchParams.get('search') || '';
//   const [searchInput, setSearchInput] = useState(search);

//   const setParams = (changes, resetPage = true) => {
//     const next = new URLSearchParams(searchParams);
//     Object.entries(changes).forEach(([key, value]) => {
//       if (value) next.set(key, value);
//       else next.delete(key);
//     });
//     if (resetPage) next.set('page', '1');
//     setSearchParams(next);
//   };

//   const { data, loading, error, refetch } = useFetch(
//     () =>
//       getOrders({
//         page,
//         limit: 10,
//         paymentStatus: paymentStatus || undefined,
//         orderStatus: orderStatus || undefined,
//         fulfillmentMethod: fulfillmentMethod || undefined,
//         from: from || undefined,
//         to: to || undefined,
//         search: search || undefined,
//       }),
//     [page, paymentStatus, orderStatus, fulfillmentMethod, from, to, search]
//   );
//   console.log(data)

//   // const items = data?.orders || [];
//   // console.log(items)
//   const items = data?.orders ?? [];
// const totalItems = data?.total ?? 0;
// const totalPages = Math.ceil(totalItems / (data?.limit ?? 10));
 

//   return (
//     <div>
//       <h1 className="text-2xl font-bold tracking-tight text-slate-900">Orders</h1>
//       <p className="mt-1 text-sm text-slate-500">Filter, review, and update fulfillment for customer orders.</p>

//       <div className="card mt-4 p-3">
//         <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
//           <select
//             aria-label="Filter by payment status"
//             className={selectClass}
//             value={paymentStatus}
//             onChange={(e) => setParams({ paymentStatus: e.target.value })}
//           >
//             {PAYMENT_FILTERS.map((o) => (
//               <option key={o.value} value={o.value}>{o.label}</option>
//             ))}
//           </select>
//           <select
//             aria-label="Filter by order status"
//             className={selectClass}
//             value={orderStatus}
//             onChange={(e) => setParams({ orderStatus: e.target.value })}
//           >
//             {ORDER_STATUS_FILTERS.map((o) => (
//               <option key={o.value} value={o.value}>{o.label}</option>
//             ))}
//           </select>
//           <select
//             aria-label="Filter by fulfillment method"
//             className={selectClass}
//             value={fulfillmentMethod}
//             onChange={(e) => setParams({ fulfillmentMethod: e.target.value })}
//           >
//             {FULFILLMENT_FILTERS.map((o) => (
//               <option key={o.value} value={o.value}>{o.label}</option>
//             ))}
//           </select>
//           <div className="flex items-center gap-1.5">
//             <input
//               type="date"
//               aria-label="From date"
//               className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
//               value={from}
//               onChange={(e) => setParams({ from: e.target.value })}
//             />
//             <span className="text-xs text-slate-400">to</span>
//             <input
//               type="date"
//               aria-label="To date"
//               className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
//               value={to}
//               onChange={(e) => setParams({ to: e.target.value })}
//             />
//           </div>
//           <form
//             className="flex gap-1.5"
//             onSubmit={(e) => {
//               e.preventDefault();
//               setParams({ search: searchInput.trim() });
//             }}
//           >
//             <input
//               type="search"
//               placeholder="Search order number, name, phone…"
//               aria-label="Search orders"
//               className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
//               value={searchInput}
//               onChange={(e) => setSearchInput(e.target.value)}
//             />
//             <button
//               type="submit"
//               className="shrink-0 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
//             >
//               Search
//             </button>
//           </form>
//         </div>
//       </div>

//       {loading ? (
//         <LoadingBlock label="Loading orders…" />
//       ) : error ? (
//         <ErrorBlock error={error} onRetry={refetch} />
//       ) : items.length === 0 ? (
//         <EmptyBlock title="No orders match these filters." hint="Try widening the date range or clearing the search." />
//       ) : (
//         <div className="card mt-4 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-slate-100">
//               <thead className="bg-slate-50">
//                 <tr>
//                   <th className="table-head">Order</th>
//                   <th className="table-head">Customer</th>
//                   <th className="table-head">Date</th>
//                   <th className="table-head">Payment</th>
//                   <th className="table-head">Fulfillment</th>
//                   <th className="table-head">Status</th>
//                   <th className="table-head text-right">Total</th>
//                   <th className="table-head"><span className="sr-only">Actions</span></th>
//                 </tr>
//               </thead>
//               {/* <tbody className="divide-y divide-slate-100">
//                 {items.map((o) => (
//                   <tr key={o._id} className="hover:bg-slate-50">
//                     <td className="table-cell font-medium text-slate-900">{o.orderNumber || o._id}</td>
//                     <td className="table-cell">
//                       <p>{o.customer?.name || '—'}</p>
//                       <p className="text-xs text-slate-500">{o.customer?.phone || o.customer?.email || ''}</p>
//                     </td>
//                     <td className="table-cell whitespace-nowrap text-xs">{formatDateTime(o.createdAt)}</td>
//                     <td className="table-cell">
//                       <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${PAYMENT_STATUS_STYLES[o.payment?.status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
//                         {paymentStatusLabel(o.paymentStatus)}
//                       </span>
//                     </td>
//                     <td className="table-cell text-xs">{fulfillmentLabel(o.fulfillmentMethod)}</td>
//                     <td className="table-cell">
//                       <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${ORDER_STATUS_STYLES[o.orderStatus] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
//                         {orderStatusLabel(o.orderStatus)}
//                       </span>
//                     </td>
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
//               </tbody> */}
//               <tbody className="divide-y divide-slate-100">
//   {items.map((o) => {
//     const paymentStatus = o.payment?.status;
//     const fallbackBadgeStyle = 'border-slate-200 bg-slate-100 text-slate-600';

//     return (
//       <tr key={o._id} className="hover:bg-slate-50">
//         <td className="table-cell font-medium text-slate-900">
//           {o.orderNumber || o._id}
//         </td>

//         <td className="table-cell">
//           <p>{o.customer?.name || '—'}</p>
//           <p className="text-xs text-slate-500">
//             {o.customer?.phone || o.customer?.email || ''}
//           </p>
//         </td>

//         <td className="table-cell whitespace-nowrap text-xs">
//           {formatDateTime(o.createdAt)}
//         </td>

//         <td className="table-cell">
//           <span
//             className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
//               PAYMENT_STATUS_STYLES[paymentStatus] || fallbackBadgeStyle
//             }`}
//           >
//             {paymentStatus ? paymentStatusLabel(paymentStatus) : '—'}
//           </span>
//         </td>

//         <td className="table-cell text-xs">
//           {fulfillmentLabel(o.fulfillmentMethod)}
//         </td>

//         <td className="table-cell">
//           <span
//             className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
//               ORDER_STATUS_STYLES[o.orderStatus] || fallbackBadgeStyle
//             }`}
//           >
//             {orderStatusLabel(o.orderStatus)}
//           </span>
//         </td>

//         <td className="table-cell text-right font-semibold">
//           {formatINR(o.totalAmount)}
//         </td>

//         <td className="table-cell text-right">
//           <Link
//             to={`/orders/${o._id}`}
//             className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
//           >
//             <Eye size={13} /> View
//           </Link>
//         </td>
//       </tr>
//     );
//   })}
// </tbody>
//             </table>
//           </div>
//           <div className="border-t border-slate-100">
//             {/* <Pagination
//               page={page}
//               totalPages={data?.totalPages}
//               totalItems={data?.totalItems}
//               onPage={(p) => setParams({ page: String(p) }, false)}
//             /> */}
//             <Pagination
//   page={page}
//   totalPages={totalPages}
//   totalItems={totalItems}
//   onPage={(p) => setParams({ page: String(p) }, false)}
// />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Eye } from 'lucide-react';
import { getOrders } from '@/api/orders';
import { LoadingBlock, ErrorBlock, EmptyBlock } from '@/components/ui/states';
import Pagination from '@/components/ui/Pagination';
import { useFetch } from '@/components/ui/states';
import {
  formatDateTime,
  fulfillmentLabel,
  orderStatusLabel,
  paymentStatusLabel,
  PAYMENT_STATUS_STYLES,
  ORDER_STATUS_STYLES,
  ORDER_STATUS_LABELS,
  formatINR,
} from '@/utils/format';

const PAYMENT_FILTERS = [
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending payment' },
  { value: 'failed', label: 'Failed' },
  { value: 'all', label: 'All payment statuses' },
];

const FULFILLMENT_FILTERS = [
  { value: '', label: 'All fulfillment methods' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'pickup', label: 'Self-pickup' },
];

const ORDER_STATUS_FILTERS = [
  { value: '', label: 'All order statuses' },
  ...Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({ value, label })),
];

const selectClass =
  'rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200';

export default function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page')) || 1;
  const paymentStatus = searchParams.get('paymentStatus') || 'paid';
  const orderStatus = searchParams.get('orderStatus') || '';
  const fulfillmentMethod = searchParams.get('fulfillmentMethod') || '';
  const from = searchParams.get('from') || '';
  const to = searchParams.get('to') || '';
  const search = searchParams.get('search') || '';
  const [searchInput, setSearchInput] = useState(search);

  const setParams = (changes, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (resetPage) next.set('page', '1');
    setSearchParams(next);
  };

  const { data, loading, error, refetch } = useFetch(
    () =>
      getOrders({
        page,
        limit: 10,
        paymentStatus: paymentStatus || undefined,
        orderStatus: orderStatus || undefined,
        fulfillmentMethod: fulfillmentMethod || undefined,
        from: from || undefined,
        to: to || undefined,
        search: search || undefined,
      }),
    [page, paymentStatus, orderStatus, fulfillmentMethod, from, to, search]
  );
  const items = data?.orders ?? [];
  const totalItems = data?.total ?? 0;
  const totalPages = Math.ceil(totalItems / (data?.limit ?? 10));

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Orders</h1>
      <p className="mt-1 text-sm text-slate-500">Filter, review, and update fulfillment for customer orders.</p>

      <div className="card mt-4 p-3">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <select
            aria-label="Filter by payment status"
            className={selectClass}
            value={paymentStatus}
            onChange={(e) => setParams({ paymentStatus: e.target.value })}
          >
            {PAYMENT_FILTERS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            aria-label="Filter by order status"
            className={selectClass}
            value={orderStatus}
            onChange={(e) => setParams({ orderStatus: e.target.value })}
          >
            {ORDER_STATUS_FILTERS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            aria-label="Filter by fulfillment method"
            className={selectClass}
            value={fulfillmentMethod}
            onChange={(e) => {
              const method = e.target.value;
              setParams(method === 'pickup'
                ? { fulfillmentMethod: method, orderStatus: '', paymentStatus: 'all' }
                : { fulfillmentMethod: method });
            }}
          >
            {FULFILLMENT_FILTERS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:col-span-2 xl:col-span-3">
            <input
              type="date"
              aria-label="From date"
              className="min-w-0 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              value={from}
              onChange={(e) => setParams({ from: e.target.value })}
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              aria-label="To date"
              className="min-w-0 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              value={to}
              onChange={(e) => setParams({ to: e.target.value })}
            />
          </div>
          <form
            className="flex min-w-0 gap-2 sm:col-span-2 xl:col-span-3"
            onSubmit={(e) => {
              e.preventDefault();
              setParams({ search: searchInput.trim() });
            }}
          >
            <input
              type="search"
              placeholder="Search order number, name, phone…"
              aria-label="Search orders"
              className="min-w-0 w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <LoadingBlock label="Loading orders…" />
      ) : error ? (
        <ErrorBlock error={error} onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyBlock title="No orders match these filters." hint="Try widening the date range or clearing the search." />
      ) : (
        <div className="card mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-head">Order</th>
                  <th className="table-head">Customer</th>
                  <th className="table-head">Date</th>
                  <th className="table-head">Payment</th>
                  <th className="table-head">Fulfillment</th>
                  <th className="table-head">Status</th>
                  <th className="table-head text-right">Total</th>
                  <th className="table-head"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              {/* <tbody className="divide-y divide-slate-100">
                {items.map((o) => (
                  <tr key={o._id} className="hover:bg-slate-50">
                    <td className="table-cell font-medium text-slate-900">{o.orderNumber || o._id}</td>
                    <td className="table-cell">
                      <p>{o.customer?.name || '—'}</p>
                      <p className="text-xs text-slate-500">{o.customer?.phone || o.customer?.email || ''}</p>
                    </td>
                    <td className="table-cell whitespace-nowrap text-xs">{formatDateTime(o.createdAt)}</td>
                    <td className="table-cell">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${PAYMENT_STATUS_STYLES[o.payment?.status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                        {paymentStatusLabel(o.paymentStatus)}
                      </span>
                    </td>
                    <td className="table-cell text-xs">{fulfillmentLabel(o.fulfillmentMethod)}</td>
                    <td className="table-cell">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${ORDER_STATUS_STYLES[o.orderStatus] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                        {orderStatusLabel(o.orderStatus)}
                      </span>
                    </td>
                    <td className="table-cell text-right font-semibold">{formatINR(o.total)}</td>
                    <td className="table-cell text-right">
                      <Link
                        to={`/orders/${o._id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye size={13} /> View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody> */}
              <tbody className="divide-y divide-slate-100">
  {items.map((o) => {
    const paymentStatus = o.payment?.status;
    const fallbackBadgeStyle = 'border-slate-200 bg-slate-100 text-slate-600';

    return (
      <tr key={o._id} className="hover:bg-slate-50">
        <td className="table-cell font-medium text-slate-900">
          {o.orderNumber || o._id}
        </td>

        <td className="table-cell">
          <p>{o.customer?.name || '—'}</p>
          <p className="text-xs text-slate-500">
            {o.customer?.phone || o.customer?.email || ''}
          </p>
        </td>

        <td className="table-cell whitespace-nowrap text-xs">
          {formatDateTime(o.createdAt)}
        </td>

        <td className="table-cell">
          <span
            className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
              PAYMENT_STATUS_STYLES[paymentStatus] || fallbackBadgeStyle
            }`}
          >
            {paymentStatus ? paymentStatusLabel(paymentStatus) : '—'}
          </span>
        </td>

        <td className="table-cell text-xs">
          {fulfillmentLabel(o.fulfillmentMethod)}
        </td>

        <td className="table-cell">
          <span
            className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${
              ORDER_STATUS_STYLES[o.orderStatus] || fallbackBadgeStyle
            }`}
          >
            {orderStatusLabel(o.orderStatus)}
          </span>
        </td>

        <td className="table-cell text-right font-semibold">
          {formatINR(o.totalAmount)}
        </td>

        <td className="table-cell text-right">
          <Link
            to={`/orders/${o._id}`}
            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye size={13} /> View
          </Link>
        </td>
      </tr>
    );
  })}
</tbody>
            </table>
          </div>
          <div className="border-t border-slate-100">
            {/* <Pagination
              page={page}
              totalPages={data?.totalPages}
              totalItems={data?.totalItems}
              onPage={(p) => setParams({ page: String(p) }, false)}
            /> */}
            <Pagination
  page={page}
  totalPages={totalPages}
  totalItems={totalItems}
  onPage={(p) => setParams({ page: String(p) }, false)}
/>
          </div>
        </div>
      )}
    </div>
  );
}
