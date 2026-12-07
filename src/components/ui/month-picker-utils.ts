export const INDONESIAN_MONTHS = [
  { value: "01", short: "Jan", label: "Januari" },
  { value: "02", short: "Feb", label: "Februari" },
  { value: "03", short: "Mar", label: "Maret" },
  { value: "04", short: "Apr", label: "April" },
  { value: "05", short: "Mei", label: "Mei" },
  { value: "06", short: "Jun", label: "Juni" },
  { value: "07", short: "Jul", label: "Juli" },
  { value: "08", short: "Agu", label: "Agustus" },
  { value: "09", short: "Sep", label: "September" },
  { value: "10", short: "Okt", label: "Oktober" },
  { value: "11", short: "Nov", label: "November" },
  { value: "12", short: "Des", label: "Desember" },
] as const;

/**
 * Parses "YYYY-MM" or "YYYY-MM-DD" into { year, month } (month is 1-12)
 */
export function parseYearMonth(value?: string | null): { year: number; month: number } | null {
  if (!value) return null;
  const match = value.match(/^(\d{4})-(\d{2})/);
  if (!match) return null;
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  if (isNaN(year) || isNaN(month) || month < 1 || month > 12) return null;
  return { year, month };
}

/**
 * Format string "YYYY-MM" to "Bulan YYYY" (e.g. "2026-10" -> "Oktober 2026")
 */
export function formatMonthYear(value?: string | null): string {
  if (!value) return "";
  const parsed = parseYearMonth(value);
  if (!parsed) return value;
  const monthItem = INDONESIAN_MONTHS[parsed.month - 1];
  return monthItem ? `${monthItem.label} ${parsed.year}` : value;
}
