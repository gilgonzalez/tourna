import { getIntlLocale, type Locale } from "./config";

export function formatDate(date: Date, locale: Locale) {
  return date.toLocaleDateString(getIntlLocale(locale));
}

export function formatDateRange(startDate: Date, endDate: Date, locale: Locale) {
  return `${formatDate(startDate, locale)} – ${formatDate(endDate, locale)}`;
}
