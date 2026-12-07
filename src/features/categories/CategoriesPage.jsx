import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { deleteCategory, getAdminCategories } from '@/api/categories';
import { LoadingBlock, ErrorBlock, EmptyBlock, useFetch } from '@/components/ui/states';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import CategoryFormDialog from './CategoryFormDialog';

function ActiveBadge({ active }) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${active ? 'border-success-100 bg-success-50 text-success-700' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

export default function CategoriesPage() {
  const { data, loading, error, refetch } = useFetch(() => getAdminCategories(), []);
  const [editorState, setEditorState] = useState({ open: false, category: null });
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const items = data || [];

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      await deleteCategory(deleting._id);
      setDeleting(null);
      refetch();
    } catch (err) {
      setDeleteError(err.message || 'Could not delete the category.');
      setDeleting(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Categories</h1>
          <p className="mt-1 text-sm text-slate-500">Group products for the storefront navigation.</p>
        </div>
        <button
          type="button"
          onClick={() => setEditorState({ open: true, category: null })}
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus size={16} /> Add category
        </button>
      </div>

      {loading ? (
        <LoadingBlock label="Loading categories…" />
      ) : error ? (
        <ErrorBlock error={error} onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyBlock
          title="No categories yet."
          hint="Create your first category so products can be grouped."
          action={
            <button
              type="button"
              onClick={() => setEditorState({ open: true, category: null })}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Add category
            </button>
          }
        />
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((c) => (
            <div key={c._id} className="card flex items-center gap-3 p-3">
              {c.image?.url ? (
                <img src={c.image.url} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover" />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                  No img
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-semibold text-slate-900">{c.name}</p>
                  <ActiveBadge active={c.isActive} />
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{c.description || 'No description'}</p>
              </div>
              <button
                type="button"
                aria-label={`Edit ${c.name}`}
                onClick={() => setEditorState({ open: true, category: c })}
                className="shrink-0 rounded-md border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-50"
              >
                <Pencil size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <CategoryFormDialog
        open={editorState.open}
        category={editorState.category}
        onClose={() => setEditorState({ open: false, category: null })}
        onSaved={() => {
          setEditorState({ open: false, category: null });
          refetch();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title={`Delete “${deleting?.name || ''}”?`}
        body="Categories that still contain products cannot be deleted. This action cannot be undone."
        confirmLabel="Delete category"
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />

      {deleteError ? (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 max-w-md rounded-lg bg-danger-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg" role="alert">
          {deleteError}
        </div>
      ) : null}
    </div>
  );
}
