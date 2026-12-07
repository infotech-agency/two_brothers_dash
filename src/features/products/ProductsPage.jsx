import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { getAdminProducts, deleteProduct } from '@/api/products';
import { getAdminCategories } from '@/api/categories';
import { LoadingBlock, ErrorBlock, EmptyBlock, useFetch } from '@/components/ui/states';
import Pagination from '@/components/ui/Pagination';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ProductFormDialog from './ProductFormDialog';
import { formatINR } from '@/utils/format';
import { useSearchParams } from "react-router-dom";
function ActiveBadge({ active }) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${active ? 'border-success-100 bg-success-50 text-success-700' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const [searchInput, setSearchInput] = useState(search);
  const [editorState, setEditorState] = useState({ open: false, product: null });
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const setParams = (changes, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (resetPage) next.set('page', '1');
    setSearchParams(next);
  };

  const categories = useFetch(() => getAdminCategories(), []);
  const { data, loading, error, refetch } = useFetch(
    () => getAdminProducts({ page, limit: 10, search: search || undefined, category: category || undefined }),
    [page, search, category]
  );
 

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const items = data?.products || [];
  const categoryOptions = (categories.data || []).map((c) => ({ value: c._id, label: c.name }));

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      await deleteProduct(deleting._id);
      setDeleting(null);
      refetch();
    } catch (err) {
      setDeleteError(err.message || 'Could not delete the product.');
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Products</h1>
          <p className="mt-1 text-sm text-slate-500">Manage the equipment catalog, including inactive items.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditorState({ open: true, product: null })}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus size={16} /> Add product
        </button>
      </div>

      <div className="card mt-4 flex flex-col gap-2 p-3 sm:flex-row">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            setParams({ search: searchInput.trim() });
          }}
        >
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search by name or item code…"
            aria-label="Search products"
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </form>
        <select
          aria-label="Filter by category"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          value={category}
          onChange={(e) => setParams({ category: e.target.value })}
        >
          <option value="">All categories</option>
          {categoryOptions.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingBlock label="Loading products…" />
      ) : error ? (
        <ErrorBlock error={error} onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyBlock
          title="No products found."
          hint={search || category ? 'Try clearing the search or category filter.' : 'Add your first product to get started.'}
          action={
            !search && !category ? (
              <button
                type="button"
                onClick={() => setEditorState({ open: true, product: null })}
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Add product
              </button>
            ) : null
          }
        />
      ) : (
        <div className="card mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-head">Product</th>
                  <th className="table-head">Category</th>
                  <th className="table-head text-right">Price</th>
                  <th className="table-head text-right">Stock</th>
                  <th className="table-head">Status</th>
                  <th className="table-head"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        {p.images?.[0]?.url ? (
                          <img
                            src={p.images[0].url}
                            alt=""
                            className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                            No img
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.itemCode || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      {typeof p.category === 'object' && p.category?.name ? p.category.name : categoryOptions.find((c) => c.value === p.category)?.label || '—'}
                    </td>
                    <td className="table-cell text-right font-semibold">{formatINR(p.price)}</td>
                    <td className={`table-cell text-right ${Number(p.stock) <= 5 ? 'font-semibold text-danger-600' : ''}`}>{p.stock ?? '—'}</td>
                    <td className="table-cell"><ActiveBadge active={p.isActive} /></td>
                    <td className="table-cell text-right">
                      <button
                        type="button"
                        onClick={() => setEditorState({ open: true, product: p })}
                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError('');
                          setDeleting(p);
                        }}
                        className="ml-1.5 rounded-md border border-danger-200 bg-danger-50 px-2.5 py-1 text-xs font-medium text-danger-700 hover:bg-danger-100"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100">
            <Pagination
              page={page}
              totalPages={data?.totalPages}
              totalItems={data?.totalItems}
              onPage={(p) => setParams({ page: String(p) }, false)}
            />
          </div>
        </div>
      )}

      <ProductFormDialog
        open={editorState.open}
        product={editorState.product}
        categories={categoryOptions}
        onClose={() => setEditorState({ open: false, product: null })}
        onSaved={() => {
          setEditorState({ open: false, product: null });
          refetch();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete “${deleting?.name || ''}”?`}
        body="This permanently removes the product and its images. This action cannot be undone."
        confirmLabel="Delete product"
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />

      {deleteError ? (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-danger-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg" role="alert">
          {deleteError}
        </div>
      ) : null}
    </div>
  );
}
