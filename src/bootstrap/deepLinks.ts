import { useEffect, useRef } from 'react';

import { usePathname, useRouter } from 'expo-router';

import { getSessionStatus } from '@/features/auth';
import { env } from '@/shared/config/env';

import type { SessionStatus } from '@/features/auth';

// Deep links (handbook DL-1, DL-2). Every link from outside the app (custom scheme, universal
// link, App Link, notification) goes through src/app/+native-intent.tsx, which calls
// handleIncomingLink(). A link is untrusted input: only paths listed here open, anything else
// goes home. Route files validate params again (see src/app/orders/[orderId].tsx).

type LinkRoute = {
  pattern: RegExp;
  /** A signed-out user signs in first, then the link opens. */
  requiresSession: boolean;
};

// The only paths a link may open. Matched against the path without query string.
const LINK_ROUTES: LinkRoute[] = [
  { pattern: /^\/$/, requiresSession: true },
  { pattern: /^\/settings$/, requiresSession: true },
  // #region demo
  { pattern: /^\/orders$/, requiresSession: true },
  { pattern: /^\/orders\/ord_[a-z0-9]+$/, requiresSession: true },
  // #endregion demo
];

const HOME = '/';
const SIGN_IN = '/sign-in';

export type LinkConfig = { scheme: string; linkHost: string };

export type IncomingLink = { path: string; requiresSession: boolean };

/**
 * Turns an incoming URL into an app path, or null when it does not belong to this app.
 *   worlderapp://orders/ord_1042            → /orders/ord_1042
 *   https://<LINK_HOST>/orders/ord_1042?x=1 → /orders/ord_1042?x=1
 */
export function toAppPath(url: string, config: LinkConfig): string | null {
  if (url.startsWith('/')) return normalize(url);
  const match = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)(.*)$/i.exec(url);
  if (!match) return null;
  const [, scheme = '', host = '', rest = ''] = match;
  if (scheme.toLowerCase() === config.scheme) return normalize(`/${host}${rest}`);
  const isOurHost = config.linkHost !== '' && host.toLowerCase() === config.linkHost;
  if (scheme.toLowerCase() === 'https' && isOurHost) return normalize(rest);
  return null;
}

/** Decides where an incoming URL may go. Pure: no session, no navigation. */
export function resolveIncomingLink(url: string, config: LinkConfig): IncomingLink {
  const path = toAppPath(url, config);
  if (!path) return { path: HOME, requiresSession: false };
  const pathname = path.split(/[?#]/)[0] ?? HOME;
  const route = LINK_ROUTES.find((candidate) => candidate.pattern.test(pathname));
  if (!route) return { path: HOME, requiresSession: false };
  return { path, requiresSession: route.requiresSession };
}

function normalize(path: string): string {
  const [pathname = '', suffix = ''] = path.split(/(?=[?#])/);
  const trimmed = pathname.replace(/\/{2,}/g, '/').replace(/(.)\/$/, '$1');
  return `${trimmed || HOME}${suffix}`;
}

// A link that needs a session while nobody is signed in waits here until sign-in.
let pendingLink: string | null = null;

// Reads and clears the waiting link. A plain function on purpose: a hook must not reassign
// module state (React Compiler copy-propagates `const x = moduleVar` past the reassignment).
function takePendingLink(): string | null {
  const link = pendingLink;
  pendingLink = null;
  return link;
}

export function handleIncomingLink(url: string): string {
  // Development client launcher URLs (exp+<slug>://...) are not app links: pass them through.
  if (/^exp\+/i.test(url)) return url;

  const link = resolveIncomingLink(url, { scheme: env.scheme, linkHost: env.linkHost });
  // Expo Router still receives the path: the protected-route guard shows sign-in meanwhile.
  pendingLink = link.requiresSession && getSessionStatus() !== 'signedIn' ? link.path : null;
  return link.path;
}

/**
 * Opens a link that arrived while signed out, right after the user signs in.
 *
 * It waits until navigation has left the sign-in screen: when the session starts, the
 * protected-route guard first moves to the home route, and a push made before that would be
 * overridden. After a restored session (app start) the link was already the initial route,
 * so it is dropped instead of opened twice.
 */
export function useOpenPendingLinkAfterSignIn(status: SessionStatus) {
  const router = useRouter();
  const pathname = usePathname();
  const hasBeenSignedOut = useRef(false);

  useEffect(
    function openPendingLink() {
      if (status === 'signedOut') {
        hasBeenSignedOut.current = true;
        return;
      }
      if (status !== 'signedIn') return;
      if (!hasBeenSignedOut.current) {
        takePendingLink(); // restored session: the link is already open
        return;
      }
      if (pathname === SIGN_IN) return; // the guard has not moved on yet

      hasBeenSignedOut.current = false;
      const link = takePendingLink();
      if (link && link !== HOME) router.push(link);
    },
    [status, pathname, router],
  );
}
