import { ok } from '@/mocks/mockHttp';

import type { MockRequest, MockResponse } from '@/mocks/mockHttp';

// Mock API for the inbox2 feature (development without a backend).
// Keep it in the shape of responseInbox2ItemListSchema.
const items = [
  { id: 'inbox2_1', title: 'Inbox2 one', createdAt: '2026-01-02T09:00:00Z' },
  { id: 'inbox2_2', title: 'Inbox2 two', createdAt: '2026-01-01T09:00:00Z' },
];

export function handleInbox2({ method, path }: MockRequest): MockResponse | undefined {
  if (method === 'GET' && path === '/inbox2') return ok(items);
  return undefined;
}
