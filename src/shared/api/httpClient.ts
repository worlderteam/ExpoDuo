import { env } from '@/shared/config/env';

import { ApiError } from './ApiError';
import { parseResponse } from './parseResponse';
import { endSession } from './session';
import { tokens } from './tokens';
import { responseTokenPairSchema } from './tokenSchemas';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type QueryParams = Record<string, string | number | boolean | undefined>;

export type HttpRequest = {
  method: HttpMethod;
  path: string;
  params?: QueryParams;
  body?: unknown;
  /** Requests that must not carry or refresh a token (sign-in, refresh itself). */
  skipAuth?: boolean;
};

export type HttpResponse = { status: number; body: unknown };

// Sends one request. The default uses fetch; the dev mock and tests swap it out.
export type HttpTransport = (
  request: HttpRequest & { headers: Record<string, string> },
) => Promise<HttpResponse>;

let transport: HttpTransport = fetchTransport;

export function setHttpTransport(nextTransport: HttpTransport) {
  transport = nextTransport;
}

// Returns `unknown` on purpose: every fetcher parses the result with zod (RQ-3).
export const httpClient = {
  get: (path: string, params?: QueryParams) => send({ method: 'GET', path, params }),
  post: (path: string, body?: unknown, options?: { skipAuth?: boolean }) =>
    send({ method: 'POST', path, body, ...options }),
  put: (path: string, body?: unknown) => send({ method: 'PUT', path, body }),
  patch: (path: string, body?: unknown) => send({ method: 'PATCH', path, body }),
  delete: (path: string) => send({ method: 'DELETE', path }),
};

async function send(request: HttpRequest, isRetry = false): Promise<unknown> {
  const response = await sendOnce(request);

  if (response.status === 401 && !request.skipAuth) {
    if (isRetry) return expireSession();
    try {
      await refreshTokens();
    } catch {
      return expireSession();
    }
    return send(request, true); // retry once with the new token (DF-3)
  }

  if (response.status >= 400) {
    const code = readErrorCode(response.body);
    throw new ApiError(response.status, code, `Request failed: ${request.method} ${request.path}`);
  }
  return response.body;
}

async function sendOnce(request: HttpRequest): Promise<HttpResponse> {
  const accessToken = request.skipAuth ? undefined : tokens.getAccessToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  try {
    return await transport({ ...request, headers });
  } catch {
    throw new ApiError(0, 'network_error', 'The request could not reach the server.');
  }
}

let refreshInFlight: Promise<void> | null = null;

// Single flight: concurrent 401s share one refresh request (DF-3).
export function refreshTokens(): Promise<void> {
  refreshInFlight ??= requestNewTokens().finally(function clearInFlight() {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function requestNewTokens(): Promise<void> {
  const refreshToken = await tokens.getRefreshToken();
  if (!refreshToken) throw new ApiError(401, 'no_refresh_token', 'Not signed in.');
  const body = await send({
    method: 'POST',
    path: '/auth/refresh',
    body: { refreshToken },
    skipAuth: true,
  });
  await tokens.save(parseResponse(responseTokenPairSchema, body));
}

async function expireSession(): Promise<never> {
  await endSession('session_expired');
  throw new ApiError(401, 'session_expired', 'The session has expired.');
}

async function fetchTransport({
  method,
  path,
  params,
  body,
  headers,
}: Parameters<HttpTransport>[0]) {
  const response = await fetch(buildUrl(path, params), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const parsed: unknown = text.length > 0 ? JSON.parse(text) : undefined;
  return { status: response.status, body: parsed };
}

// Built by hand: React Native's URL polyfill does not support every URL API.
function buildUrl(path: string, params?: QueryParams): string {
  const query = Object.entries(params ?? {})
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  return `${env.apiUrl.replace(/\/$/, '')}${path}${query ? `?${query}` : ''}`;
}

function readErrorCode(body: unknown): string {
  if (
    typeof body === 'object' &&
    body !== null &&
    'code' in body &&
    typeof body.code === 'string'
  ) {
    return body.code;
  }
  return 'unknown_error';
}
