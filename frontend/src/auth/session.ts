export interface Session {
  username: string;
  email: string;
  token: string;
}

const SESSION_KEY = 'periferiatech.admin.session';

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
    return {
      username: parsed.username,
      email: parsed.email,
      token: parsed.token,
    };
  } catch {
    return null;
  }
}

export function writeSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}
