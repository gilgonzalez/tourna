export const localeCookieName = "locale";

export const locales = ["es", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "es";

export function isLocale(value: string | undefined | null): value is Locale {
  return locales.includes(value as Locale);
}

export function getIntlLocale(locale: Locale) {
  return locale === "es" ? "es-ES" : "en-US";
}
