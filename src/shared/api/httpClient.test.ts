import { ApiError } from './ApiError';
import { httpClient, setHttpTransport } from './httpClient';
import { setSessionEndHandler } from './session';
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

  it('maps an error response to ApiError with the server code', async () => {
    setHttpTransport(async () => ({ status: 404, body: { code: 'order_not_found' } }));
    const request = httpClient.get('/orders/x');
    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({ status: 404, code: 'order_not_found' });
  });
});
