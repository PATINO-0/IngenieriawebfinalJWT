import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getToken, setToken as saveToken, clearToken } from "../services/session";
import { getMe, Me } from "../services/profile";

type Role = "admin" | "seller" | "customer";
type AuthState = {
  token: string | null;
  me: (Me & { role: Role }) | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: Role[]) => boolean;
};

const AuthContext = createContext<AuthState>({
  token: null,
  me: null,
  loading: false,
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  login: async () => {},
  logout: () => {},
  hasRole: () => false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(getToken());
  const [me, setMe] = useState<(Me & { role: Role }) | null>(null);
  const [loading, setLoading] = useState<boolean>(!!token);

  const fetchMe = async (t: string) => {
    try {
      const data = await getMe();
      setMe(data as any);
    } catch {
      // token inválido o expirado -> salir
      setMe(null);
      clearToken();
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      setLoading(true);
      fetchMe(token);
    }
  }, [token]);

  const login = async (t: string) => {
    saveToken(t);
    setToken(t);
    setLoading(true);
    await fetchMe(t);
  };

  const logout = () => {
    clearToken();
    setMe(null);
    setToken(null);
  };

  const hasRole = (...roles: Role[]) => {
    if (!me) return false;
    return roles.includes(me.role);
  };

  const value = useMemo(() => ({ token, me, loading, login, logout, hasRole }), [token, me, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
