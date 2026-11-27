import { z } from 'zod';

import { logError } from '@/shared/lib/logger';

import { parseResponse } from './parseResponse';

// Lenient list parsing (ZOD-6): a broken item is logged and dropped, the rest still render.
// Only for feeds where partial data beats an error screen; the default is parseResponse.
export function parseItems<Item extends z.ZodType>(item: Item, body: unknown): z.output<Item>[] {
  const list = parseResponse(z.array(z.unknown()), body);
  return list.flatMap((raw) => {
    const result = item.safeParse(raw);
    if (result.success) return [result.data];
    logError(result.error, { reason: 'invalid_list_item' });
    return [];
  });
}
