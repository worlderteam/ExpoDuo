import { ok } from '@/mocks/mockHttp';

import type { MockRequest, MockResponse } from '@/mocks/mockHttp';

// Mock API for the inbox feature (development without a backend).
// Keep it in the shape of responseInboxItemListSchema.
const items = [
  { id: 'inboxCompose_1', title: 'Inbox one', createdAt: '2026-01-02T09:00:00Z' },
  { id: 'inboxCompose_2', title: 'Inbox two', createdAt: '2026-01-01T09:00:00Z' },
];

export function handleInbox({ method, path }: MockRequest): MockResponse | undefined {
  if (method === 'GET' && path === '/inboxCompose') return ok(items);
  return undefined;
}
