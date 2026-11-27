import { httpClient } from '@/shared/api/httpClient';
import { parseResponse } from '@/shared/api/parseResponse';

import { responseUserSchema } from './userSchemas';

import type { ResponseUser } from './userSchemas';

export async function getMe(): Promise<ResponseUser> {
  const body = await httpClient.get('/me');
  return parseResponse(responseUserSchema, body);
}
