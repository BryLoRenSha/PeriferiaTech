import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '../api/client';
import {
  clearSession,
  isAdminToken,
  readSession,
  subscribeToSession,
  writeSession,
  type Session,
} from './session';

interface AuthContextValue {
  session: Session | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export class NotAdminError extends Error {
  constructor() {
    super('Esta cuenta no tiene permisos de administrador.');
    this.name = 'NotAdminError';
  }
}

interface AuthProviderProps {
  children: ReactNode;
  initialSession?: Session | null;
}

export function AuthProvider({ children, initialSession }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(() =>
    initialSession === undefined ? readSession() : initialSession,
  );

  useEffect(() => {
    // A test or story that injects `initialSession` owns the value; otherwise
    // mirror the store so a silent refresh, or a session cleared by a dead
    // refresh token, reaches the guard without a page reload.
    if (initialSession !== undefined) return;
    return subscribeToSession(() => setSession(readSession()));
  }, [initialSession]);

  const login = useCallback(async (username: string, password: string) => {
    const response = await authApi.login(username, password);
    if (!isAdminToken(response.token)) {
      throw new NotAdminError();
    }
    const next: Session = {
      username: response.username,
      email: response.email,
      token: response.token,
    };
    if (typeof response.refreshToken === 'string' && response.refreshToken) {
      next.refreshToken = response.refreshToken;
    }
    writeSession(next);
    setSession(next);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: session !== null,
      login,
      logout,
    }),
    [session, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
