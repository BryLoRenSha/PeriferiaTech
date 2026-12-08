import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '../api/client';
import {
  clearSession,
  isAdminToken,
  readSession,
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
