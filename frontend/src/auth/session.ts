export interface Session {
  username: string;
  email: string;
  token: string;
  /**
   * Long-lived token used to mint a new access token. Optional so a session
   * stored before refresh tokens existed still reads back and degrades to the
   * old "401 means logout" behavior.
   */
  refreshToken?: string;
}

const SESSION_KEY = 'periferiatech.admin.session';

type SessionListener = () => void;

const listeners = new Set<SessionListener>();

/**
 * Notifies when the stored session changes outside React (a silent token
 * refresh, or a session cleared because the refresh token died), so
 * `AuthProvider` can mirror it into state.
 */
export function subscribeToSession(listener: SessionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify(): void {
  for (const listener of [...listeners]) listener();
}

export function decodeJwtPayload(
  token: string,
): Record<string, unknown> | null {
  if (typeof token !== 'string' || token.length === 0) return null;

  const part = token.split('.')[1];
  if (!part) return null;

  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return parsed !== null && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function isAdminToken(token: string): boolean {
  return decodeJwtPayload(token)?.role === 'ROLE_ADMIN';
}

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session> | null;
    if (
      !parsed ||
      typeof parsed.username !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.token !== 'string'
    ) {
      return null;
    }

    const session: Session = {
      username: parsed.username,
      email: parsed.email,
      token: parsed.token,
    };
    if (typeof parsed.refreshToken === 'string') {
      session.refreshToken = parsed.refreshToken;
    }
    return session;
  } catch {
    return null;
  }
}

export function writeSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  notify();
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
  notify();
}
