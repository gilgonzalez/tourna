"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";

import { I18nProvider } from "@/components/i18n/I18nProvider";
import type { Locale } from "@/lib/i18n/config";
import type { AppMessages } from "@/lib/i18n/messages";

export default function Providers(props: {
  children: React.ReactNode;
  locale: Locale;
  messages: AppMessages;
}) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <I18nProvider locale={props.locale} messages={props.messages}>
      <SessionProvider>
        <QueryClientProvider client={queryClient}>{props.children}</QueryClientProvider>
      </SessionProvider>
    </I18nProvider>
  );
}
