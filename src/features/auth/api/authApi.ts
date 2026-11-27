import { httpClient } from '@/shared/api/httpClient';
import { parseResponse } from '@/shared/api/parseResponse';
import { responseTokenPairSchema } from '@/shared/api/tokenSchemas';

import type { RequestSignIn } from './authSchemas';
import type { ResponseTokenPair } from '@/shared/api/tokenSchemas';

export async function signIn(request: RequestSignIn): Promise<ResponseTokenPair> {
  const body = await httpClient.post('/auth/sign-in', request, { skipAuth: true });
  return parseResponse(responseTokenPairSchema, body);
}
