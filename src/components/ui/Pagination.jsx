export default function Pagination({ page, totalPages, totalItems, onPage }) {
  if (!totalPages || totalPages <= 1) {
    return totalItems ? (
      <p className="px-3 py-3 text-xs text-slate-500">{totalItems} result{totalItems === 1 ? '' : 's'}</p>
    ) : null;
  }
  const pages = [];
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  for (let p = start; p <= Math.min(totalPages, start + 2); p += 1) pages.push(p);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-3">
      <p className="text-xs text-slate-500">
        Page {page} of {totalPages} · {totalItems} result{totalItems === 1 ? '' : 's'}
      </p>
      <div className="flex gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          Previous
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPage(p)}
            className={`min-w-[2rem] rounded-md border px-2 py-1.5 text-xs font-medium ${
              p === page
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
          className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
