"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Form, FormCheckboxField, FormSelectField, FormTextField, FormTextareaField, useZodForm } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AppMessages } from "@/lib/i18n/messages";
import { createCourt, toggleCourtActive } from "@/modules/facilities/server/facility.actions";
import { createCourtSchema, type CreateCourtInput } from "@/modules/facilities/server/facility.schemas";

type CourtsAdminPanelProps = {
  messages: AppMessages;
  courts: Array<{
    id: string;
    name: string;
    description: string | null;
    surface: "PANORAMIC" | "STANDARD" | "SINGLES" | "MULTISPORT";
    isIndoor: boolean;
    isActive: boolean;
    _count: {
      matches: number;
      reservations: number;
      schedules: number;
    };
  }>;
};

export default function CourtsAdminPanel({ messages, courts }: CourtsAdminPanelProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busyCourtId, setBusyCourtId] = useState<string | null>(null);
  const isEnglish = messages.common.tournaments === "Tournaments";
  const copy = {
    inactive: isEnglish ? "Offline" : "Fuera de servicio",
    outdoor: isEnglish ? "Outdoor" : "Exterior",
    activate: isEnglish ? "Activate court" : "Activar pista",
    deactivate: isEnglish ? "Deactivate court" : "Desactivar pista",
    covered: isEnglish ? "Covered court" : "Cubierta",
    operational: isEnglish ? "Available for operations" : "Disponible para operativa",
  };
  const form = useZodForm<CreateCourtInput>(createCourtSchema, {
    defaultValues: {
      name: "",
      description: "",
      surface: "PANORAMIC",
      isIndoor: false,
      isActive: true,
    },
  });

  async function onSubmit(values: CreateCourtInput) {
    try {
      setSubmitError(null);
      await createCourt(values);
      form.reset();
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : messages.adminCourts.createError);
    }
  }

  async function onToggleCourt(courtId: string) {
    try {
      setBusyCourtId(courtId);
      await toggleCourtActive(courtId);
      router.refresh();
    } finally {
      setBusyCourtId(null);
    }
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.2fr)_420px]">
      <div className="grid gap-4 xl:grid-cols-2">
        {courts.map((court) => (
          <Card key={court.id} className="admin-grid-bg overflow-hidden">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>{court.name}</CardTitle>
                  <CardDescription className="mt-2">
                    {messages.courtSurface[court.surface]} · {court.isIndoor ? messages.common.indoor : copy.outdoor}
                  </CardDescription>
                </div>
                <Badge variant={court.isActive ? "success" : "neutral"}>
                  {court.isActive ? messages.common.active : copy.inactive}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {court.description ? (
                <p className="text-sm text-[var(--muted)]">{court.description}</p>
              ) : null}
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="admin-subtle-panel p-3">
                  <div className="text-[var(--muted)]">{messages.common.reservations}</div>
                  <div className="mt-1 text-xl font-semibold">{court._count.reservations}</div>
                </div>
                <div className="admin-subtle-panel p-3">
                  <div className="text-[var(--muted)]">{messages.common.groups}</div>
                  <div className="mt-1 text-xl font-semibold">{court._count.schedules}</div>
                </div>
                <div className="admin-subtle-panel p-3">
                  <div className="text-[var(--muted)]">{messages.common.tournaments}</div>
                  <div className="mt-1 text-xl font-semibold">{court._count.matches}</div>
                </div>
              </div>
              <Button
                variant="secondary"
                className="w-full"
                disabled={busyCourtId === court.id}
                onClick={() => onToggleCourt(court.id)}
              >
                {busyCourtId === court.id
                  ? "..."
                  : court.isActive
                    ? copy.deactivate
                    : copy.activate}
              </Button>
            </CardContent>
          </Card>
        ))}
        {courts.length === 0 ? (
          <Card className="md:col-span-2">
            <CardContent className="pt-6 text-sm text-[var(--muted)]">{messages.adminCourts.empty}</CardContent>
          </Card>
        ) : null}
      </div>

      <Card className="h-fit 2xl:sticky 2xl:top-4">
        <CardHeader>
          <CardTitle>{messages.adminCourts.createTitle}</CardTitle>
          <CardDescription>{messages.adminCourts.createDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <FormTextField
                control={form.control}
                name="name"
                label={messages.common.name}
                placeholder={messages.adminCourts.namePlaceholder}
                required
              />
              <FormTextareaField
                control={form.control}
                name="description"
                label={messages.common.data}
                placeholder={messages.adminCourts.descriptionPlaceholder}
              />
              <FormSelectField
                control={form.control}
                name="surface"
                label={messages.common.surface}
                options={Object.entries(messages.courtSurface).map(([value, label]) => ({ value, label }))}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormCheckboxField
                  control={form.control}
                  name="isIndoor"
                  label={messages.common.indoor}
                  description={copy.covered}
                />
                <FormCheckboxField
                  control={form.control}
                  name="isActive"
                  label={messages.common.active}
                  description={copy.operational}
                />
              </div>
              {submitError ? <p className="text-sm font-medium text-[var(--danger)]">{submitError}</p> : null}
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "..." : messages.adminCourts.createButton}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
