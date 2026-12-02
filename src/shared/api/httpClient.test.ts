import { ApiError } from './ApiError';
import { httpClient, setHttpTransport } from './httpClient';
import { endSession, setSessionEndHandler } from './session';
import { tokens } from './tokens';

import type { HttpTransport } from './httpClient';

function fakeApi() {
  const calls = { refresh: 0, me: 0 };
  async function fakeTransport({ path, headers, body }: Parameters<HttpTransport>[0]) {
    if (path === '/auth/refresh') {
      calls.refresh += 1;
      const token = (body as { refreshToken?: string }).refreshToken;
      return token === 'r1'
        ? { status: 200, body: { accessToken: 'new', refreshToken: 'r2' } }
        : { status: 401, body: { code: 'invalid_refresh_token' } };
    }
    calls.me += 1;
    return headers.Authorization === 'Bearer new'
      ? { status: 200, body: { id: 'u_1' } }
      : { status: 401, body: { code: 'unauthorized' } };
  }
  setHttpTransport(fakeTransport);
  return calls;
}

async function waitFor(condition: () => boolean) {
  while (!condition()) await new Promise((resolve) => setTimeout(resolve, 1));
}

describe('httpClient token refresh', () => {
  it('refreshes once for concurrent 401s and retries each request once', async () => {
    const calls = fakeApi();
    await tokens.save({ accessToken: 'old', refreshToken: 'r1' });

    const results = await Promise.all([httpClient.get('/me'), httpClient.get('/me')]);

    expect(results).toEqual([{ id: 'u_1' }, { id: 'u_1' }]);
    expect(calls.refresh).toBe(1); // single flight (DF-3)
    expect(calls.me).toBe(4); // two requests, each retried once
  });

  it('ends the session when the refresh fails', async () => {
    fakeApi();
    const onSessionEnd = jest.fn();
    setSessionEndHandler(onSessionEnd);
    await tokens.save({ accessToken: 'old', refreshToken: 'revoked' });

    await expect(httpClient.get('/me')).rejects.toMatchObject({ code: 'session_expired' });
    expect(onSessionEnd).toHaveBeenCalledWith('session_expired');
    expect(await tokens.getRefreshToken()).toBeNull();
  });

  it('keeps the session when the refresh cannot reach the server', async () => {
    const onSessionEnd = jest.fn();
    setSessionEndHandler(onSessionEnd);
    setHttpTransport(async ({ path }) => {
      if (path === '/auth/refresh') throw new Error('offline');
      return { status: 401, body: { code: 'unauthorized' } };
    });
    await tokens.save({ accessToken: 'old', refreshToken: 'r1' });

    await expect(httpClient.get('/me')).rejects.toMatchObject({ code: 'network_error' });
    expect(onSessionEnd).not.toHaveBeenCalled();
    expect(await tokens.getRefreshToken()).toBe('r1');
  });

  it('does not restore the session when sign-out happens during a refresh', async () => {
    setSessionEndHandler(jest.fn());
    let finishRefresh: (() => void) | undefined;
    setHttpTransport(async ({ path }) => {
      if (path === '/auth/refresh') {
        await new Promise<void>((resolve) => {
          finishRefresh = resolve;
        });
        return { status: 200, body: { accessToken: 'new', refreshToken: 'r2' } };
      }
      return { status: 401, body: { code: 'unauthorized' } };
    });
    await tokens.save({ accessToken: 'old', refreshToken: 'r1' });

    const request = httpClient.get('/me');
    await waitFor(() => finishRefresh !== undefined);
    await endSession('signed_out');
    finishRefresh?.();

    await expect(request).rejects.toMatchObject({ code: 'session_ended' });
    expect(await tokens.getRefreshToken()).toBeNull();
  });

  it('maps an error response to ApiError with the server code', async () => {
    setHttpTransport(async () => ({ status: 404, body: { code: 'order_not_found' } }));
    const request = httpClient.get('/orders/x');
    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({ status: 404, code: 'order_not_found' });
  });
});
