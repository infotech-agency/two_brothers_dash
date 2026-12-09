import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, RefreshCcw } from 'lucide-react';

export function LoadingBlock({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2 py-10 text-sm text-slate-500 ${className}`}>
      <Loader2 size={16} className="animate-spin" />
      {label}
    </div>
  );
}

export function ErrorBlock({ error, onRetry, className = '' }) {
  const network = Boolean(error?.isNetwork);
  return (
    <div className={`py-8 text-center ${className}`} role="alert">
      <AlertTriangle size={22} className="mx-auto text-danger-500" />
      <p className="mx-auto mt-2 max-w-sm text-sm font-medium text-slate-700">
        {network ? 'Cannot reach the 2 brother server' : error?.message || 'Something went wrong.'}
      </p>
      {network ? (
        <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
          Check that the backend is running and that VITE_API_BASE_URL points to it.
        </p>
      ) : null}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCcw size={14} /> Try again
        </button>
      ) : null}
    </div>
  );
}

export function EmptyBlock({ title, hint, icon: Icon, action }) {
  return (
    <div className="py-12 text-center">
      {Icon ? <Icon size={26} className="mx-auto text-slate-300" /> : null}
      <p className="mt-2 text-sm font-medium text-slate-600">{title}</p>
      {hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcher()
      .then((data) => {
        if (alive) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (alive) setState({ data: null, loading: false, error });
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  return { ...state, refetch: () => setNonce((n) => n + 1) };
}
