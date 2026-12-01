import type { Locale, SalaryRange } from "@/types";

// Latin digits in Arabic for readability (ar-u-nu-latn).
const intlLocale = (locale: Locale) => (locale === "ar" ? "ar-u-nu-latn" : "en-US");

export function formatNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(intlLocale(locale)).format(value);
}

/** USD is always formatted with en-US ("$1,800") so RTL never reorders the symbol and digits. */
export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatSalaryRange(salary: SalaryRange) {
  return `${formatMoney(salary.min)} – ${formatMoney(salary.max)}`;
}

export function formatDate(iso: string, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium" }).format(new Date(iso));
}

export function formatRelative(iso: string, locale: Locale, now: number = Date.now()) {
  const diffSeconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: "auto" });
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return rtf.format(diffSeconds, "second");
  if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSeconds / 3600), "hour");
  return rtf.format(Math.round(diffSeconds / 86400), "day");
}

/** "2026-09" style key used to renew monthly points without a cron job. */
export function getPeriodKey(date: Date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}`;
}

export function getNextPeriodStart(date: Date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 1);
}
