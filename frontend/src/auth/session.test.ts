import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearSession,
  decodeJwtPayload,
  isAdminToken,
  readSession,
  subscribeToSession,
  writeSession,
  type Session,
} from './session';
import { ADMIN_TOKEN, USER_TOKEN, makeToken } from '../test/token';

const session: Session = {
  username: 'admin',
  email: 'admin@periferiatech.com',
  token: ADMIN_TOKEN,
};

beforeEach(() => {
  localStorage.clear();
});

describe('decodeJwtPayload', () => {
  it('reads the JWT payload', () => {
    expect(decodeJwtPayload(ADMIN_TOKEN)).toMatchObject({
      sub: 'admin',
      role: 'ROLE_ADMIN',
    });
  });

  it('returns null for a malformed token', () => {
    expect(decodeJwtPayload('not-a-jwt')).toBeNull();
    expect(decodeJwtPayload('')).toBeNull();
  });
});

describe('isAdminToken', () => {
  it('accepts a ROLE_ADMIN token', () => {
    expect(isAdminToken(ADMIN_TOKEN)).toBe(true);
  });

  it('rejects a ROLE_USER token', () => {
    expect(isAdminToken(USER_TOKEN)).toBe(false);
  });

  it('rejects a token without a role claim', () => {
    expect(isAdminToken(makeToken({ sub: 'x' }))).toBe(false);
  });
});

describe('session storage', () => {
  it('writes, reads and clears the session', () => {
    expect(readSession()).toBeNull();

    writeSession(session);
    expect(readSession()).toEqual(session);

    clearSession();
    expect(readSession()).toBeNull();
  });

  it('ignores corrupted storage', () => {
    localStorage.setItem('periferiatech.admin.session', '{not-json');
    expect(readSession()).toBeNull();
  });

  it('keeps the refresh token', () => {
    writeSession({ ...session, refreshToken: 'rt-1' });

    expect(readSession()).toEqual({ ...session, refreshToken: 'rt-1' });
  });

  it('drops a refresh token that is not a string', () => {
    localStorage.setItem(
      'periferiatech.admin.session',
      JSON.stringify({ ...session, refreshToken: 42 }),
    );

    expect(readSession()).toEqual(session);
  });

  it('still reads a session stored before refresh tokens existed', () => {
    localStorage.setItem('periferiatech.admin.session', JSON.stringify(session));

    expect(readSession()).toEqual(session);
  });
});

describe('subscribeToSession', () => {
  it('notifies on write and clear, and stops after unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToSession(listener);

    writeSession(session);
    expect(listener).toHaveBeenCalledTimes(1);

    clearSession();
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    writeSession(session);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
