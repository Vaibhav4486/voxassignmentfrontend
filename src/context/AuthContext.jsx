import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { authApi } from '../api/auth.api';
import { clearAuth, getAuth, setAuth } from '../api/http';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuthState] = useState(() => getAuth());

  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email.trim(), password); // { token, id, name, email, role }
    setAuth(res);
    setAuthState(res);
    return res;
  }, []);

  const register = useCallback((body) => authApi.register(body), []);

  const logout = useCallback(() => {
    clearAuth();
    setAuthState(null);
  }, []);

  const value = useMemo(
    () => ({ user: auth, token: auth?.token, isAuthed: !!auth?.token, login, register, logout }),
    [auth, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
