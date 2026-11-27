import { logError } from '@/shared/lib/logger';

import { ApiError } from './ApiError';

import type { z } from 'zod';

// Every API response is validated (RQ-3). A shape mismatch becomes a typed error, never `undefined`.
export function parseResponse<Schema extends z.ZodType>(
  schema: Schema,
  body: unknown,
): z.output<Schema> {
  const result = schema.safeParse(body);
  if (!result.success) {
    logError(result.error, { reason: 'invalid_response' });
    throw new ApiError(
      0,
      'invalid_response',
      'The server response did not match the expected shape.',
    );
  }
  return result.data;
}
