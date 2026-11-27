import { asRecord, error, ok } from '@/mocks/mockHttp';

import type { MockRequest, MockResponse } from '@/mocks/mockHttp';

// Sign in with any email and the password "password". Access tokens expire after 2 minutes,
// so the refresh flow runs during normal use.
const ACCESS_TOKEN_TTL_MS = 2 * 60_000;

const accessTokens = new Map<string, number>(); // token -> expiry time
const refreshTokens = new Set<string>();
let signedInEmail = 'demo@example.com';
let tokenCounter = 0;

// Public routes: sign-in and refresh.
export function handleAuth({ method, path, body }: MockRequest): MockResponse | undefined {
  if (method === 'POST' && path === '/auth/sign-in') {
    const credentials = asRecord(body);
    if (credentials.password !== 'password') return error(401, 'invalid_credentials');
    signedInEmail = typeof credentials.email === 'string' ? credentials.email : signedInEmail;
    return ok(issueTokens());
  }

  if (method === 'POST' && path === '/auth/refresh') {
    const token = asRecord(body).refreshToken;
    if (typeof token !== 'string' || !refreshTokens.delete(token)) {
      return error(401, 'invalid_refresh_token');
    }
    return ok(issueTokens());
  }

  return undefined;
}

export function handleMe({ method, path }: MockRequest): MockResponse | undefined {
  if (method === 'GET' && path === '/me') {
    return ok({ id: 'u_1', displayName: 'Sari Wulandari', email: signedInEmail, avatarUrl: null });
  }
  return undefined;
}

export function isAuthorized({ headers }: MockRequest): boolean {
  const token = headers.Authorization?.replace('Bearer ', '');
  const expiry = token ? accessTokens.get(token) : undefined;
  return expiry !== undefined && expiry > Date.now();
}

function issueTokens() {
  tokenCounter += 1;
  const accessToken = `access_${tokenCounter}`;
  const refreshToken = `refresh_${tokenCounter}`;
  accessTokens.set(accessToken, Date.now() + ACCESS_TOKEN_TTL_MS);
  refreshTokens.add(refreshToken);
  return { accessToken, refreshToken };
}
