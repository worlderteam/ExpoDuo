// Amounts are integer minor units (cents) to avoid floating point errors (I18N-6).
export function formatMoney(amountInCents: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language, { style: 'currency', currency }).format(
    amountInCents / 100,
  );
}
