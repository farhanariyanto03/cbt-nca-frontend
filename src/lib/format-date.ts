/**
 * Shared Indonesian date & datetime formatting utilities.
 */

interface FormatDateTimeOptions {
  withWib?: boolean;
}

/**
 * Format a date string into Indonesian short date, e.g. "10 Des 2026".
 * Returns "-" when input is null, undefined, empty, or invalid.
 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

/**
 * Format a date string into Indonesian date & time, e.g. "10 Des 2026, 14.30".
 * Returns "-" when input is null, undefined, empty, or invalid.
 */
export function formatDateTime(
  dateStr?: string | null,
  options: FormatDateTimeOptions = {}
): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "-";
  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return options.withWib ? `${formatted} WIB` : formatted;
}
