"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { Form, FormTextField, useZodForm } from "@/components/forms";
import { solidActionButtonClassName } from "@/components/forms/styles";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { z } from "zod";

const loginSchema = z.object({
  email: z.email(),
});

export default function LoginPage() {
  const { messages } = useI18n();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const form = useZodForm(loginSchema, {
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setError(null);
    setLoading(true);

    const res = await signIn("credentials", {
      email: values.email,
      callbackUrl: "/admin",
      redirect: false,
    });

    setLoading(false);
    if (res?.error) setError(res.error);
    if (res?.ok && res.url) window.location.href = res.url;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="surface-card sport-grid w-full max-w-md rounded-[28px] p-6">
        <h1 className="text-xl font-semibold tracking-tight">{messages.login.title}</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {messages.login.subtitle}
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <FormTextField
              control={form.control}
              name="email"
              type="email"
              autoComplete="email"
              label={messages.common.email}
              placeholder="admin@club.com"
              required
            />

            {error ? (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            ) : null}

            <button type="submit" disabled={loading} className={`${solidActionButtonClassName} w-full`}>
              {loading ? messages.login.loading : messages.login.submit}
            </button>
          </form>
        </Form>
      </div>
    </div>
  );
}
