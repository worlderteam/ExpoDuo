// Amounts are integer minor units (cents) to avoid floating point errors (I18N-6).
// The currency decides the divisor: 100 for USD and IDR, 1 for JPY and KRW.
export function formatMoney(
  amountInMinorUnits: number,
  currency: string,
  language: string,
): string {
  const format = new Intl.NumberFormat(language, { style: 'currency', currency });
  const fractionDigits = format.resolvedOptions().maximumFractionDigits ?? 2;
  return format.format(amountInMinorUnits / 10 ** fractionDigits);
}
