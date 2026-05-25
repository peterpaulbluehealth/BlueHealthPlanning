import {
  createContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { api } from '../../lib/api';
import type { User } from '../../types';

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('bh_token'),
  );
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = useCallback(async (tok: string) => {
    localStorage.setItem('bh_token', tok);
    setToken(tok);
    try {
      const me = await api.get<User>('/auth/me');
      setUser(me);
    } catch {
      localStorage.removeItem('bh_token');
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('bh_token');
    if (stored) {
      loadUser(stored).finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [loadUser]);

  const login = useCallback(
    async (newToken: string) => {
      await loadUser(newToken);
    },
    [loadUser],
  );

  const logout = useCallback(() => {
    api.post('/auth/logout').catch(() => undefined);
    localStorage.removeItem('bh_token');
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  }, []);

  const isAdmin =
    user?.role === 'ADMIN' || user?.role === 'OPS_MANAGER';

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, logout, isAdmin }}
    >
      {children}
    </AuthContext.Provider>
  );
}
