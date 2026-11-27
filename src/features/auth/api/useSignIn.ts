import { useMutation } from '@tanstack/react-query';

import { markSignedIn } from '@/features/auth/store/sessionStore';
import { tokens } from '@/shared/api/tokens';

import { signIn } from './authApi';

// One hook per mutation; it owns what happens on success (RQ-6).
export function useSignIn() {
  return useMutation({
    mutationFn: signIn,
    onSuccess: async function startSession(tokenPair) {
      await tokens.save(tokenPair);
      markSignedIn();
    },
  });
}
