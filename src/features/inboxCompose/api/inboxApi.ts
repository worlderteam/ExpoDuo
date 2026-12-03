import { httpClient } from '@/shared/api/httpClient';
import { parseResponse } from '@/shared/api/parseResponse';

import { responseInboxItemListSchema } from './inboxSchemas';

import type { ResponseInboxItem } from './inboxSchemas';

export async function getInboxItems(): Promise<ResponseInboxItem[]> {
  const body = await httpClient.get('/inboxCompose');
  return parseResponse(responseInboxItemListSchema, body);
}
