// The only place allowed to touch console (ERR-5). Connect your crash reporter here (Sentry),
// and scrub tokens and personal data in its beforeSend (SEC-4).

export function logError(error: unknown, context?: Record<string, unknown>) {
  if (__DEV__) {
    console.error(error, context);
  }
  // TODO: Sentry.captureException(error, { extra: context });
}

export function logInfo(message: string, context?: Record<string, unknown>) {
  if (__DEV__) {
    console.info(message, context);
  }
}
