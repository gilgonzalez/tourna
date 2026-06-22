"use client";

import { createContext, useContext } from "react";

import type { Locale } from "@/lib/i18n/config";
import type { AppMessages } from "@/lib/i18n/messages";

type I18nContextValue = {
  locale: Locale;
  messages: AppMessages;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider(props: I18nContextValue & { children: React.ReactNode }) {
  const { children, locale, messages } = props;

  return <I18nContext.Provider value={{ locale, messages }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);

  if (!value) {
    throw new Error("useI18n must be used within I18nProvider");
  }

  return value;
}
