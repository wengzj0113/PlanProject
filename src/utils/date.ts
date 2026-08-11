export function parseDate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function formatDate(value: Date): string {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
}
export function addDays(date: string, days: number) { const result = parseDate(date); result.setDate(result.getDate() + days); return formatDate(result) }
export function diffDays(start: string, end: string) { return Math.round((parseDate(end).getTime() - parseDate(start).getTime()) / 86400000) }
export function isValidDateRange(start: string, end: string) { return Boolean(start && end && diffDays(start, end) >= 0) }
export function today() { return formatDate(new Date()) }
