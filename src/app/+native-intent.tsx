import { handleIncomingLink } from '@/bootstrap/deepLinks';

// Expo Router calls this for every URL that opens the app on iOS and Android (not on web, where
// the browser URL is the route). It must never throw: a bad link goes home instead.
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    return handleIncomingLink(path);
  } catch {
    return '/';
  }
}
