// Dates stay ISO strings in data (ZOD-5) and are formatted only here (I18N-6).
export function formatDate(isoDate: string, language: string): string {
  return new Intl.DateTimeFormat(language, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(isoDate));
}
