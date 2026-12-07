/**
 * Utility functions for formatting and parsing Indonesian Rupiah (IDR) currency values.
 */

interface FormatRupiahOptions {
  prefix?: string; // e.g. "Rp " or "Rp. " or ""
  withSymbol?: boolean; // Default: true
  useDotPrefix?: boolean; // Default: false (if true, uses "Rp. ")
  maximumFractionDigits?: number; // Default: 0
}

/**
 * Format a number or numeric string to Rupiah format.
 * Examples:
 * - formatRupiah(20000) => "Rp 20.000"
 * - formatRupiah(20000, { useDotPrefix: true }) => "Rp. 20.000"
 * - formatRupiah("150000") => "Rp 150.000"
 * - formatRupiah(20000, { withSymbol: false }) => "20.000"
 */
export function formatRupiah(
  amount: number | string | null | undefined,
  options: FormatRupiahOptions = {}
): string {
  if (amount === null || amount === undefined || amount === "") {
    return options.withSymbol === false ? "0" : options.useDotPrefix ? "Rp. 0" : "Rp 0";
  }

  const numericValue = typeof amount === "string" ? parseFloat(amount.replace(/[^\d.-]/g, "")) : amount;

  if (isNaN(numericValue)) {
    return options.withSymbol === false ? "0" : options.useDotPrefix ? "Rp. 0" : "Rp 0";
  }

  const {
    prefix = options.useDotPrefix ? "Rp. " : "Rp ",
    withSymbol = true,
    maximumFractionDigits = 0,
  } = options;

  const formattedNumber = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits,
  }).format(numericValue);

  return withSymbol ? `${prefix}${formattedNumber}` : formattedNumber;
}

/**
 * Parses a formatted Rupiah string back to a number.
 * Examples:
 * - parseRupiah("Rp 20.000") => 20000
 * - parseRupiah("Rp. 150.000") => 150000
 * - parseRupiah("20.000") => 20000
 */
export function parseRupiah(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value === "number") return isNaN(value) ? 0 : value;

  // Extract digits and optional negative sign
  const cleaned = value.replace(/[^\d-]/g, "");
  const parsed = parseInt(cleaned, 10);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Format live user input string into thousands separated string.
 * Example for text input change:
 * formatRupiahInput("20000") => "20.000"
 */
export function formatRupiahInput(value: string | number): string {
  const number = parseRupiah(value);
  if (number === 0 && (value === "" || value === 0)) return "";
  return new Intl.NumberFormat("id-ID").format(number);
}

export default formatRupiah;
