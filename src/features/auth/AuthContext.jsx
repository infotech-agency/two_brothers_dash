import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginAdmin } from '@/api/auth';
import { ADMIN_KEY, TOKEN_KEY } from '@/api/client';

const AuthContext = createContext(null);

function readSession() {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const admin = JSON.parse(sessionStorage.getItem(ADMIN_KEY) || 'null');
    if (token && admin) return { token, admin };
  } catch {
    // ignore malformed session data
  }
  return null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readSession());

  const login = useCallback(async (email, password) => {
    const data = await loginAdmin(email, password);
    if (!data?.token || !data?.admin) {
      const err = new Error('The server response was missing the admin session data.');
      throw err;
    }
    sessionStorage.setItem(TOKEN_KEY, data.token);
    sessionStorage.setItem(ADMIN_KEY, JSON.stringify(data.admin));
    setSession({ token: data.token, admin: data.admin });
    return data.admin;
  }, []);

  const signOut = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_KEY);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ admin: session?.admin || null, isAuthenticated: Boolean(session), login, signOut }),
    [session, login, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  if (!isAuthenticated) {
    sessionStorage.setItem('cooktech_admin_return_to', window.location.pathname + window.location.search);
    setTimeout(() => navigate('/login', { replace: true }), 0);
    return null;
  }
  return children;
}
