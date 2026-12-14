import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => sessionStorage.getItem('vc_token') || '');
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
  if (!token && !sessionStorage.getItem('vc_token')) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api('/auth/me', { token: token || undefined });
      setUser(data.data);
    } catch {
      setUser(null);
      setToken('');
      sessionStorage.removeItem('vc_token');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    if (data.data.token) {
      sessionStorage.setItem('vc_token', data.data.token);
      setToken(data.data.token);
    }
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST', token: token || undefined });
    } finally {
      setUser(null);
      setToken('');
      sessionStorage.removeItem('vc_token');
    }
  };

  const value = useMemo(
    () => ({ user, token, loading, login, logout, refresh, setUser }),
    [user, token, loading, login, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}