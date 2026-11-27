import { useState } from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react-native';

import { useSessionStatus } from '@/features/auth/store/sessionStore';
import { setHttpTransport } from '@/shared/api/httpClient';

import { SignInScreen } from './SignInScreen';

import type { ReactNode } from 'react';

function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { mutations: { retry: false } } }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

async function fillAndSubmit(email: string, password: string) {
  await fireEvent.changeText(screen.getByLabelText('Email'), email);
  await fireEvent.changeText(screen.getByLabelText('Password'), password);
  await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
}

beforeEach(() => {
  setHttpTransport(async function fakeSignIn({ body }) {
    const { password } = body as { password: string };
    return password === 'password1'
      ? { status: 200, body: { accessToken: 'a1', refreshToken: 'r1' } }
      : { status: 401, body: { code: 'invalid_credentials' } };
  });
});

describe('SignInScreen', () => {
  it('shows translated validation errors without calling the API', async () => {
    await render(<SignInScreen />, { wrapper: Providers });
    await fillAndSubmit('not-an-email', 'short');
    expect(await screen.findByText('Enter a valid email address')).toBeOnTheScreen();
    expect(screen.getByText('Use at least 8 characters')).toBeOnTheScreen();
  });

  it('maps the server code invalid_credentials onto the password field', async () => {
    await render(<SignInScreen />, { wrapper: Providers });
    await fillAndSubmit('sari@example.com', 'wrong-password');
    expect(await screen.findByText('Email or password is incorrect')).toBeOnTheScreen();
  });

  it('signs in with valid credentials', async () => {
    await render(<SignInScreen />, { wrapper: Providers });
    await fillAndSubmit('sari@example.com', 'password1');
    const { result } = await renderHook(() => useSessionStatus());
    await waitFor(() => expect(result.current).toBe('signedIn'));
  });
});
