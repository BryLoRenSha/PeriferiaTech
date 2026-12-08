export function makeToken(payload: Record<string, unknown>): string {
  const encode = (value: unknown) =>
    btoa(JSON.stringify(value))
      .replace(/=+$/, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

export const ADMIN_TOKEN = makeToken({
  sub: 'admin',
  role: 'ROLE_ADMIN',
  exp: 4102444800,
});

export const USER_TOKEN = makeToken({
  sub: 'buyer',
  role: 'ROLE_USER',
  exp: 4102444800,
});
