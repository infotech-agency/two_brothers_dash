// import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { getCustomers } from '@/api/customers';
// import { LoadingBlock, ErrorBlock, EmptyBlock, useFetch } from '@/components/ui/states';
// import Pagination from '@/components/ui/Pagination';
// import { formatINR, formatDate } from '@/utils/format';

// export default function CustomersPage() {
//   const navigate = useNavigate();
//   const [searchInput, setSearchInput] = useState('');
//   const [search, setSearch] = useState('');
//   const [page, setPage] = useState(1);

//   const { data, loading, error, refetch } = useFetch(
//     () => getCustomers({ page, limit: 10, search: search || undefined }),
//     [page, search]
//   );

//   const items = data?.items || [];
//   console.log("cust", items)

//   return (
//     <div>
//       <h1 className="text-2xl font-bold tracking-tight text-slate-900">Customers</h1>
//       <p className="mt-1 text-sm text-slate-500">Everyone with a paid order — guests and registered buyers.</p>

//       <form
//         className="card mt-4 max-w-md p-3"
//         onSubmit={(e) => {
//           e.preventDefault();
//           setPage(1);
//           setSearch(searchInput.trim());
//         }}
//       >
//         <input
//           type="search"
//           placeholder="Search by name, email, or phone…"
//           aria-label="Search customers"
//           className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
//           value={searchInput}
//           onChange={(e) => setSearchInput(e.target.value)}
//         />
//       </form>

//       {loading ? (
//         <LoadingBlock label="Loading customers…" />
//       ) : error ? (
//         <ErrorBlock error={error} onRetry={refetch} />
//       ) : items.length === 0 ? (
//         <EmptyBlock
//           title="No customers found."
//           hint={search ? 'Try a different search.' : 'Customers appear here after their first paid order.'}
//         />
//       ) : (
//         <div className="card mt-4 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-slate-100">
//               <thead className="bg-slate-50">
//                 <tr>
//                   <th className="table-head">Customer</th>
//                   <th className="table-head">Contact</th>
//                   <th className="table-head text-right">Orders</th>
//                   <th className="table-head text-right">Total spent</th>
//                   <th className="table-head">Last order</th>
//                   <th className="table-head">Type</th>
//                   <th className="table-head"><span className="sr-only">Actions</span></th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {items.map((c, i) => (
//                   <tr key={c.email || c._id || i} className="hover:bg-slate-50">
//                     <td className="table-cell font-medium text-slate-900">{c.name || '—'}</td>
//                     <td className="table-cell">
//                       <p>{c.email || '—'}</p>
//                       <p className="text-xs text-slate-500">{c.phone || ''}</p>
//                     </td>
//                     <td className="table-cell text-right">{c.totalOrders ?? c.orders ?? '—'}</td>
//                     <td className="table-cell text-right font-semibold">{formatINR(c.totalSpent)}</td>
//                     <td className="table-cell whitespace-nowrap text-xs">{formatDate(c.lastOrderAt || c.lastOrderDate)}</td>
//                     <td className="table-cell">
//                       <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${c.isGuest ? 'bg-slate-100 text-slate-600 border-slate-200' : 'border-brand-200 bg-brand-50 text-brand-700'}`}>
//                         {c.isGuest ? 'Guest' : 'Registered'}
//                       </span>
//                     </td>
//                     <td className="table-cell text-right">
//                       <button
//                         type="button"
//                         onClick={() => {
//                           setPage(1);
//                           setSearch('');
//                           setSearchInput('');
//                           navigate(`/customers/${encodeURIComponent(c.email || c._id)}/orders`);
//                         }}
//                         className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
//                       >
//                         <Eye size={13} /> History
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//           <div className="border-t border-slate-100">
//             <Pagination
//               page={page}
//               totalPages={data?.totalPages}
//               totalItems={data?.totalItems}
//               onPage={(p) => setPage(p)}
//             />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }


import { useState } from 'react';
import { Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCustomers } from '@/api/customers';
import {
  LoadingBlock,
  ErrorBlock,
  EmptyBlock,
  useFetch,
} from '@/components/ui/states';
import Pagination from '@/components/ui/Pagination';
import { formatINR, formatDate } from '@/utils/format';

const PAGE_SIZE = 10;

export default function CustomersPage() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useFetch(
    () => getCustomers({ page, limit: PAGE_SIZE, search: search || undefined }),
    [page, search]
  );

  const customers = data?.customers ?? [];
  const totalItems = data?.total ?? 0;
  const totalPages = Math.ceil(totalItems / (data?.limit ?? PAGE_SIZE));

  function handleSearch(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Customers
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Guests and registered buyers with at least one paid order.
      </p>

      <form
        className="card mt-4 flex max-w-md gap-2 p-3"
        onSubmit={handleSearch}
      >
        <input
          type="search"
          placeholder="Search by name, email, or phone…"
          aria-label="Search customers"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <button
          type="submit"
          className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Search
        </button>
      </form>

      {loading ? (
        <LoadingBlock label="Loading customers…" />
      ) : error ? (
        <ErrorBlock error={error} onRetry={refetch} />
      ) : customers.length === 0 ? (
        <EmptyBlock
          title="No customers found."
          hint={
            search
              ? 'Try a different search.'
              : 'Customers appear here after their first paid order.'
          }
        />
      ) : (
        <div className="card mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-head">Customer</th>
                  <th className="table-head">Contact</th>
                  <th className="table-head text-right">Orders</th>
                  <th className="table-head text-right">Total spent</th>
                  <th className="table-head">Last order</th>
                  <th className="table-head">Type</th>
                  <th className="table-head">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {customers.map((customer, index) => {
                  const customerId = customer.email || customer._id;
                  const badgeStyle = customer.registered
                    ? 'border-brand-200 bg-brand-50 text-brand-700'
                    : 'border-slate-200 bg-slate-100 text-slate-600';

                  return (
                    <tr
                      key={customerId || index}
                      className="hover:bg-slate-50"
                    >
                      <td className="table-cell font-medium text-slate-900">
                        {customer.name || '—'}
                      </td>
                      <td className="table-cell">
                        <p>{customer.email || '—'}</p>
                        <p className="text-xs text-slate-500">
                          {customer.phone || ''}
                        </p>
                      </td>
                      <td className="table-cell text-right">
                        {customer.totalOrders ?? '—'}
                      </td>
                      <td className="table-cell text-right font-semibold">
                        {formatINR(customer.totalSpent)}
                      </td>
                      <td className="table-cell whitespace-nowrap text-xs">
                        {customer.lastOrderDate
                          ? formatDate(customer.lastOrderDate)
                          : '—'}
                      </td>
                      <td className="table-cell">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${badgeStyle}`}
                        >
                          {customer.registered ? 'Registered' : 'Guest'}
                        </span>
                      </td>
                      <td className="table-cell text-right">
                        {customerId && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/customers/${encodeURIComponent(customerId)}/orders`
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye size={13} aria-hidden="true" />
                            History
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100">
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              onPage={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}