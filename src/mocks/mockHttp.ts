import type { HttpTransport } from '@/shared/api/httpClient';

export type MockRequest = Parameters<HttpTransport>[0];
export type MockResponse = Awaited<ReturnType<HttpTransport>>;

/** Returns a response when it handles the request, or undefined to let the next handler try. */
export type MockHandler = (request: MockRequest) => MockResponse | undefined;

export function ok(body: unknown): MockResponse {
  return { status: 200, body };
}

export function error(status: number, code: string): MockResponse {
  return { status, body: { code } };
}

export function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}
