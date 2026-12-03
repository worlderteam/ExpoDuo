import { handleAuth, handleMe, isAuthorized } from './handlers/authHandlers';
import { handleInbox2 } from './handlers/inbox2Handlers';
import { handleInbox } from './handlers/inboxHandlers';
import { error } from './mockHttp';

import type { MockHandler, MockRequest, MockResponse } from './mockHttp';

// In-memory API for development without a backend (API_URL empty: no .env.dev).
// Wired in bootstrap only. One handler per feature in ./handlers; the first that answers wins.
const LATENCY_MS = 400;

// Routes that need a signed-in user. `npm run new:feature` adds its handler above the marker.
const protectedHandlers: MockHandler[] = [
  handleMe,
  handleInbox2,
  handleInbox,
  // @new-feature:mock-handlers
];

export async function mockTransport(request: MockRequest): Promise<MockResponse> {
  await wait(LATENCY_MS);
  return route(request);
}

function route(request: MockRequest): MockResponse {
  const publicResponse = handleAuth(request);
  if (publicResponse) return publicResponse;

  if (!isAuthorized(request)) return error(401, 'unauthorized');

  for (const handle of protectedHandlers) {
    const response = handle(request);
    if (response) return response;
  }
  return error(404, 'route_not_found');
}

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}
