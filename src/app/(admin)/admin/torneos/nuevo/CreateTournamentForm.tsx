"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

import {
  Fieldset,
  Form,
  FormActions,
  FormDateField,
  FormTextField,
  useZodForm,
} from "@/components/forms";
import { actionButtonClassName, solidActionButtonClassName } from "@/components/forms/styles";
import { createTournament } from "@/modules/tournaments/server/tournament.actions";
import type { Locale } from "@/lib/i18n/config";
import type { AppMessages } from "@/lib/i18n/messages";

const createTournamentClientSchema = z
  .object({
    name: z.string().min(3),
    slug: z
      .string()
      .min(3)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido (usa kebab-case)"),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
  })
  .refine((values) => values.endDate >= values.startDate, {
    path: ["endDate"],
    message: "La fecha de fin debe ser igual o posterior a la de inicio.",
  });

type CreateTournamentFormValues = z.infer<typeof createTournamentClientSchema>;

type CreateTournamentFormProps = {
  locale: Locale;
  messages: AppMessages;
};

export default function CreateTournamentForm(props: CreateTournamentFormProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useZodForm<CreateTournamentFormValues>(createTournamentClientSchema, {
    defaultValues: {
      name: "",
      slug: "",
      startDate: "",
      endDate: "",
    },
  });

  async function onSubmit(values: CreateTournamentFormValues) {
    try {
      setSubmitError(null);
      const tournament = await createTournament({
        ...values,
        currency: "EUR",
      } as unknown as Parameters<typeof createTournament>[0]);
      router.push(`/admin/torneos/${tournament.id}`);
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : props.messages.adminTournamentNew.createError);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-5">
        <Fieldset
          legend={props.messages.adminTournamentNew.title}
          description={props.messages.adminTournamentNew.subtitle}
        >
          <FormTextField
            control={form.control}
            name="name"
            label={props.messages.common.name}
            placeholder={props.messages.adminTournamentNew.namePlaceholder}
            required
          />

          <FormTextField
            control={form.control}
            name="slug"
            label={props.messages.common.slug}
            placeholder={props.messages.adminTournamentNew.slugPlaceholder}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormDateField
              control={form.control}
              name="startDate"
              label={props.messages.common.startDate}
              locale={props.locale}
              required
            />
            <FormDateField
              control={form.control}
              name="endDate"
              label={props.messages.common.endDate}
              locale={props.locale}
              required
            />
          </div>
        </Fieldset>

        {submitError ? <p className="text-sm font-medium text-[var(--danger)]">{submitError}</p> : null}

        <FormActions>
          <button
            type="button"
            onClick={() => form.reset()}
            className={actionButtonClassName}
            disabled={form.formState.isSubmitting}
          >
            {props.messages.common.reset}
          </button>
          <button
            type="submit"
            className={solidActionButtonClassName}
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting
              ? `${props.messages.adminTournamentNew.createButton}...`
              : props.messages.adminTournamentNew.createButton}
          </button>
        </FormActions>
      </form>
    </Form>
  );
}
