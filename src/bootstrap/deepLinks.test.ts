import { renderHook } from '@testing-library/react-native';

import { env } from '@/shared/config/env';

import {
  handleIncomingLink,
  resolveIncomingLink,
  toAppPath,
  useOpenPendingLinkAfterSignIn,
} from './deepLinks';

import type { SessionStatus } from '@/features/auth';

const mockPush = jest.fn();
let mockPathname = '/sign-in';
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname,
}));

beforeEach(() => {
  mockPush.mockClear();
  mockPathname = '/sign-in';
});

const config = { scheme: 'worlderapp', linkHost: 'app.example.com' };

describe('toAppPath', () => {
  it.each([
    ['worlderapp://orders/ord_1042', '/orders/ord_1042'],
    ['worlderapp:///orders/ord_1042', '/orders/ord_1042'],
    ['worlderapp://', '/'],
    ['worlderapp://settings/', '/settings'],
    ['https://app.example.com/orders/ord_1042?ref=mail', '/orders/ord_1042?ref=mail'],
    ['https://APP.example.com', '/'],
    ['/orders/ord_1042', '/orders/ord_1042'],
  ])('%s → %s', (url, path) => {
    expect(toAppPath(url, config)).toBe(path);
  });

  it.each([
    'https://evil.example.com/orders/ord_1042',
    'http://app.example.com/orders/ord_1042',
    'otherapp://orders/ord_1042',
    'not a url',
  ])('rejects %s', (url) => {
    expect(toAppPath(url, config)).toBeNull();
  });

  it('ignores https links when the channel has no link host', () => {
    expect(toAppPath('https://app.example.com/settings', { ...config, linkHost: '' })).toBeNull();
  });
});

describe('resolveIncomingLink', () => {
  it('opens allowed paths and keeps the query string', () => {
    expect(resolveIncomingLink('worlderapp://settings?from=mail', config)).toEqual({
      path: '/settings?from=mail',
      requiresSession: true,
    });
  });

  // #region demo
  it('checks params against the route pattern', () => {
    expect(resolveIncomingLink('https://app.example.com/orders/ord_1042', config).path).toBe(
      '/orders/ord_1042',
    );
  });
  // #endregion demo

  it.each([
    'worlderapp://settings/../debug',
    'worlderapp://orders/ORD_1',
    'worlderapp://debug-menu',
    'https://evil.example.com/settings',
  ])('sends %s home', (url) => {
    expect(resolveIncomingLink(url, config)).toEqual({ path: '/', requiresSession: false });
  });
});

describe('a link that needs a session', () => {
  // The session store starts as 'checking', like at app start.
  async function renderWithStatus(status: SessionStatus) {
    return renderHook(
      ({ current }: { current: SessionStatus }) => useOpenPendingLinkAfterSignIn(current),
      {
        initialProps: { current: status },
      },
    );
  }

  it('waits for sign-in, then opens once navigation has left the sign-in screen', async () => {
    expect(handleIncomingLink(`${env.scheme}://settings`)).toBe('/settings');
    const { rerender } = await renderWithStatus('signedOut');

    await rerender({ current: 'signedIn' });
    expect(mockPush).not.toHaveBeenCalled(); // still on /sign-in: the guard moves first

    mockPathname = '/';
    await rerender({ current: 'signedIn' });
    expect(mockPush).toHaveBeenCalledWith('/settings');
  });

  it('is not opened twice after a restored session', async () => {
    handleIncomingLink(`${env.scheme}://settings`);
    mockPathname = '/settings';
    const { rerender } = await renderWithStatus('checking');
    await rerender({ current: 'signedIn' });
    expect(mockPush).not.toHaveBeenCalled();
  });
});
