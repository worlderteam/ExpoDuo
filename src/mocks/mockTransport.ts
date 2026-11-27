import { createOrderFixtures } from './orderFixtures';

import type { HttpTransport } from '@/shared/api/httpClient';

// In-memory API for development without a backend (env.apiUrl empty). Wired in bootstrap only.
// Sign in with any email and the password "password". Access tokens expire after 2 minutes,
// so the refresh flow runs during normal use.
const LATENCY_MS = 400;
const ACCESS_TOKEN_TTL_MS = 2 * 60_000;

const orders = createOrderFixtures();
const accessTokens = new Map<string, number>(); // token -> expiry time
const refreshTokens = new Set<string>();
let signedInEmail = 'demo@example.com';
let tokenCounter = 0;

type MockRequest = Parameters<HttpTransport>[0];
type MockResponse = Awaited<ReturnType<HttpTransport>>;

export async function mockTransport(request: MockRequest): Promise<MockResponse> {
  await wait(LATENCY_MS);
  return route(request);
}

function route(request: MockRequest): MockResponse {
  const { method, path, params, body } = request;

  if (method === 'POST' && path === '/auth/sign-in') {
    const credentials = asRecord(body);
    if (credentials.password !== 'password') return error(401, 'invalid_credentials');
    signedInEmail = typeof credentials.email === 'string' ? credentials.email : signedInEmail;
    return ok(issueTokens());
  }

  if (method === 'POST' && path === '/auth/refresh') {
    const token = asRecord(body).refreshToken;
    if (typeof token !== 'string' || !refreshTokens.delete(token))
      return error(401, 'invalid_refresh_token');
    return ok(issueTokens());
  }

  if (!isAuthorized(request)) return error(401, 'unauthorized');

  if (method === 'GET' && path === '/me') {
    return ok({ id: 'u_1', displayName: 'Sari Wulandari', email: signedInEmail, avatarUrl: null });
  }

  if (method === 'GET' && path === '/orders') {
    const status = params?.status;
    const matching = status ? orders.filter((order) => order.status === status) : orders;
    return ok([...matching].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  const detail = /^\/orders\/([^/]+)$/.exec(path);
  if (method === 'GET' && detail) {
    const order = orders.find((candidate) => candidate.id === decodeURIComponent(detail[1] ?? ''));
    return order ? ok(order) : error(404, 'order_not_found');
  }

  const cancel = /^\/orders\/([^/]+)\/cancel$/.exec(path);
  if (method === 'POST' && cancel) {
    const order = orders.find((candidate) => candidate.id === decodeURIComponent(cancel[1] ?? ''));
    if (!order) return error(404, 'order_not_found');
    if (order.status !== 'pending') return error(409, 'order_not_cancellable');
    order.status = 'cancelled';
    return ok(order);
  }

  return error(404, 'route_not_found');
}

function issueTokens() {
  tokenCounter += 1;
  const accessToken = `access_${tokenCounter}`;
  const refreshToken = `refresh_${tokenCounter}`;
  accessTokens.set(accessToken, Date.now() + ACCESS_TOKEN_TTL_MS);
  refreshTokens.add(refreshToken);
  return { accessToken, refreshToken };
}

function isAuthorized({ headers }: MockRequest): boolean {
  const token = headers.Authorization?.replace('Bearer ', '');
  const expiry = token ? accessTokens.get(token) : undefined;
  return expiry !== undefined && expiry > Date.now();
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}

function ok(body: unknown): MockResponse {
  return { status: 200, body };
}

function error(status: number, code: string): MockResponse {
  return { status, body: { code } };
}

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}
