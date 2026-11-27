import { markSignedOut, restoreSession } from '@/features/auth';
import { mockTransport } from '@/mocks/mockTransport';
import { setHttpTransport } from '@/shared/api/httpClient';
import { connectQueryClientToDevice, queryClient } from '@/shared/api/queryClient';
import { setSessionEndHandler } from '@/shared/api/session';
import { env } from '@/shared/config/env';
import { initI18n } from '@/shared/i18n/i18n';
import { getStartupLanguage } from '@/shared/i18n/languageSettings';

let hasRun = false;

// Composition root (handbook section 3.2): wires app-wide services once, before the first render.
// It is the only place that may import mocks and connect features to shared services.
export function bootstrap() {
  if (hasRun) return;
  hasRun = true;

  initI18n(getStartupLanguage());

  if (env.usesMockApi) setHttpTransport(mockTransport);
  connectQueryClientToDevice();

  // Every session end (sign-out, expired refresh) resets the app in one place (DF-5, RQ-12).
  setSessionEndHandler(function resetAfterSessionEnd() {
    queryClient.clear();
    markSignedOut();
  });

  void restoreSession();
}
