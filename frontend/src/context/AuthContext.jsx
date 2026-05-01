import { createContext, useContext, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('mintellect_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('mintellect_user');
    return raw ? JSON.parse(raw) : null;
  });

  const persistSession = (auth) => {
    localStorage.setItem('mintellect_token', auth.token);
    localStorage.setItem('mintellect_user', JSON.stringify(auth.user));
    setToken(auth.token);
    setUser(auth.user);
  };

  const login = async (payload) => {
    const auth = await authService.login(payload);
    persistSession(auth);
    return auth;
  };

  const register = async (payload) => {
    const auth = await authService.register(payload);
    persistSession(auth);
    return auth;
  };

  const logout = () => {
    localStorage.removeItem('mintellect_token');
    localStorage.removeItem('mintellect_user');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ token, user, isAuthenticated: Boolean(token), login, register, logout }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
