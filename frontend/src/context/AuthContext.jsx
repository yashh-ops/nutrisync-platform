import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { onSessionExpired } from '../services/api.js';
import { fetchCurrentUser, loginUser, logoutAllDevices, logoutUser, registerUser } from '../services/authService.js';
import { clearCsrfToken } from '../services/csrf.js';

export const AuthContext = createContext(null);

// status: 'loading' (checking the session) | 'ready' | 'error' (server unreachable)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const userRef = useRef(null);
  userRef.current = user;

  const loadSession = useCallback(async () => {
    setStatus('loading');
    try {
      setUser(await fetchCurrentUser());
      setStatus('ready');
    } catch (error) {
      if (error.status === 401) {
        setUser(null); // simply not signed in
        setStatus('ready');
      } else {
        setStatus('error'); // network problem or server error
      }
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    onSessionExpired(() => {
      if (!userRef.current) return;
      clearCsrfToken();
      setUser(null); // ProtectedRoute then sends the user to the sign-in page
      toast.error('Your session has expired. Please sign in again.');
    });
  }, []);

  const login = useCallback(async (values) => setUser(await loginUser(values)), []);
  const register = useCallback(async (values) => setUser(await registerUser(values)), []);
  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
  }, []);

  const logoutAll = useCallback(async () => {
    await logoutAllDevices();
    setUser(null);
  }, []);

  // For when the server has already ended the session (for example after deleting the account).
  const endSession = useCallback(() => {
    clearCsrfToken();
    setUser(null);
  }, []);

  // Pages call this after saving the profile so the rest of the app sees the new data.
  const updateUser = useCallback((nextUser) => setUser(nextUser), []);

  const value = useMemo(
    () => ({ user, status, login, register, logout, logoutAll, updateUser, endSession, retry: loadSession }),
    [user, status, login, register, logout, logoutAll, updateUser, endSession, loadSession]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
