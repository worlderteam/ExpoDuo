# src/shared/lib/

Small, pure helpers with no business meaning.

| File             | Purpose                                                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `logger.ts`      | `logError` and `logInfo`: the only code allowed to use `console`. Connect your crash reporter (e.g. Sentry) here, and scrub tokens and personal data before sending. |
| `formatDate.ts`  | Formats an ISO date string for the user's language. Data keeps dates as ISO strings.                                                                                 |
| `formatMoney.ts` | Formats an amount in minor units (cents) for a currency and language. Amounts are never floats.                                                                      |

Add a helper here only when it is generic and used in more than one place. A helper used by one feature stays in that feature's `utils/`.
