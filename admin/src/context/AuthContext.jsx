import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { onSessionExpired } from '../services/api.js';
import { fetchCurrentAdmin, loginAdmin, logoutAdmin } from '../services/adminAuthService.js';
import { clearCsrfToken } from '../services/csrf.js';

export const AuthContext = createContext(null);

// The admin object includes `effectivePermissions` calculated by the backend.
// `can()` only decides what to SHOW. The backend re-checks every request.
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const adminRef = useRef(null);
  adminRef.current = admin;

  const loadSession = useCallback(async () => {
    setStatus('loading');
    try {
      setAdmin(await fetchCurrentAdmin());
      setStatus('ready');
    } catch (error) {
      if (error.status === 401) {
        setAdmin(null);
        setStatus('ready');
      } else {
        setStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    onSessionExpired(() => {
      if (!adminRef.current) return;
      clearCsrfToken();
      setAdmin(null);
      toast.error('Your session has expired. Please sign in again.');
    });
  }, []);

  const login = useCallback(async (values) => setAdmin(await loginAdmin(values)), []);
  const logout = useCallback(async () => {
    await logoutAdmin();
    setAdmin(null);
  }, []);
  const can = useCallback((permission) => admin?.effectivePermissions?.includes(permission) ?? false, [admin]);

  const value = useMemo(
    () => ({ admin, status, can, login, logout, retry: loadSession }),
    [admin, status, can, login, logout, loadSession]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
