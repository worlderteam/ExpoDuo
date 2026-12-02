import type { MockRequest, MockResponse } from './mockHttp';

// Outside the development channel, Metro resolves ./mockTransport to this file (metro.config.js),
// so the mock API, its fixtures and its "any email + password" sign-in are not in the bundle.
// Those channels always have an https API_URL, so bootstrap never calls it.
export async function mockTransport(request: MockRequest): Promise<MockResponse> {
  throw new Error(`The mock API is development only (${request.method} ${request.path}).`);
}
