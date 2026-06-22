import { format, getDay, isValid, parse, startOfWeek } from "date-fns";
import { enUS, es as esLocale } from "date-fns/locale";
import { dateFnsLocalizer } from "react-big-calendar";

import { defaultLocale, isLocale, type Locale } from "@/lib/i18n/config";

const dateFnsLocales = {
  en: enUS,
  es: esLocale,
} as const;

const localizers = {
  en: dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales: {
      en: enUS,
      "en-US": enUS,
    },
  }),
  es: dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales: {
      es: esLocale,
      "es-ES": esLocale,
    },
  }),
} as const;

export function resolveCalendarLocale(locale?: Locale | string): Locale {
  if (locale && isLocale(locale)) {
    return locale;
  }

  return defaultLocale;
}

export function getDateFnsLocale(locale?: Locale | string) {
  return dateFnsLocales[resolveCalendarLocale(locale)];
}

export function getBigCalendarLocalizer(locale?: Locale | string) {
  return localizers[resolveCalendarLocale(locale)];
}

export function formatDateValue(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export function formatDateTimeValue(date: Date) {
  return format(date, "yyyy-MM-dd'T'HH:mm");
}

export function parseDateValue(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = parse(value, "yyyy-MM-dd", new Date());
  return isValid(parsed) ? parsed : undefined;
}

export function parseDateTimeValue(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsed = parse(value, "yyyy-MM-dd'T'HH:mm", new Date());
  return isValid(parsed) ? parsed : undefined;
}

export function withTime(date: Date, time: string) {
  const [hours, minutes] = time.split(":").map((part) => Number.parseInt(part, 10));
  const nextDate = new Date(date);

  nextDate.setHours(Number.isFinite(hours) ? hours : 0, Number.isFinite(minutes) ? minutes : 0, 0, 0);

  return nextDate;
}
