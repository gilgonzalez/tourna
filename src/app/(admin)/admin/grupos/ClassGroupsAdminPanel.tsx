"use client";

import { useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  FieldArraySection,
  Form,
  FormCheckboxField,
  FormSelectField,
  FormTextField,
  FormTextareaField,
  SortableList,
  reorderFieldArray,
  useZodForm,
} from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AppMessages } from "@/lib/i18n/messages";
import { createClassGroup, toggleClassGroupActive } from "@/modules/facilities/server/facility.actions";
import { createClassGroupSchema, type CreateClassGroupInput } from "@/modules/facilities/server/facility.schemas";

type ClassGroupsAdminPanelProps = {
  messages: AppMessages;
  classGroups: Array<{
    id: string;
    name: string;
    description: string | null;
    teacherName: string | null;
    level: string | null;
    maxParticipants: number | null;
    priceCents: number | null;
    currency: string;
    isActive: boolean;
    schedules: Array<{
      id: string;
      weekday: keyof AppMessages["weekday"];
      startMinute: number;
      endMinute: number;
      court: { id: string; name: string } | null;
    }>;
    _count: { reservations: number };
  }>;
  courts: Array<{ id: string; name: string }>;
};

function minutesToLabel(total: number) {
  const hours = String(Math.floor(total / 60)).padStart(2, "0");
  const minutes = String(total % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export default function ClassGroupsAdminPanel({
  messages,
  classGroups,
  courts,
}: ClassGroupsAdminPanelProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busyGroupId, setBusyGroupId] = useState<string | null>(null);
  const isEnglish = messages.common.tournaments === "Tournaments";
  const copy = {
    inactive: isEnglish ? "Offline" : "Fuera de servicio",
    capacity: isEnglish ? "Capacity" : "Capacidad",
    noSchedules: isEnglish ? "No recurring schedules yet." : "Sin horarios recurrentes todavía.",
    deactivate: isEnglish ? "Deactivate group" : "Desactivar grupo",
    activate: isEnglish ? "Activate group" : "Activar grupo",
    groupDescription: isEnglish
      ? "Group goals, practical notes and training focus."
      : "Objetivo del grupo, observaciones y enfoque.",
    activeDescription: isEnglish ? "Available in the agenda and bookings" : "Disponible para agenda y reservas",
    scheduleDescription: isEnglish
      ? "Repeatable weekly slots to organize classes."
      : "Franjas semanales repetibles para organizar clases.",
    day: isEnglish ? "Day" : "Día",
    startMin: isEnglish ? "Start (min)" : "Inicio (min)",
    endMin: isEnglish ? "End (min)" : "Fin (min)",
    noFixedCourt: isEnglish ? "No fixed court" : "Sin pista fija",
    removeSchedule: isEnglish ? "Remove schedule" : "Eliminar horario",
  };
  const form = useZodForm<CreateClassGroupInput>(createClassGroupSchema, {
    defaultValues: {
      name: "",
      description: "",
      teacherName: "",
      level: "",
      maxParticipants: undefined,
      priceCents: undefined,
      currency: "EUR",
      isActive: true,
      schedules: [],
    },
  });

  const schedules = useFieldArray({
    control: form.control,
    name: "schedules",
  });

  async function onSubmit(values: CreateClassGroupInput) {
    try {
      setSubmitError(null);
      await createClassGroup(values);
      form.reset();
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : messages.adminClassGroups.createError);
    }
  }

  async function onToggle(classGroupId: string) {
    try {
      setBusyGroupId(classGroupId);
      await toggleClassGroupActive(classGroupId);
      router.refresh();
    } finally {
      setBusyGroupId(null);
    }
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.15fr)_460px]">
      <div className="space-y-4">
        {classGroups.map((group) => (
          <Card key={group.id} className="admin-grid-bg overflow-hidden">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>{group.name}</CardTitle>
                  <CardDescription className="mt-2">
                    {[group.teacherName, group.level].filter(Boolean).join(" · ") || messages.common.noLocation}
                  </CardDescription>
                </div>
                <Badge variant={group.isActive ? "success" : "neutral"}>
                  {group.isActive ? messages.common.active : copy.inactive}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {group.description ? <p className="text-sm text-[var(--muted)]">{group.description}</p> : null}
              <div className="grid gap-3 md:grid-cols-3">
                <div className="admin-subtle-panel p-3">
                  <div className="text-[var(--muted)]">{messages.common.price}</div>
                  <div className="mt-1 text-lg font-semibold">
                    {group.priceCents ? `${(group.priceCents / 100).toFixed(2)} ${group.currency}` : "—"}
                  </div>
                </div>
                <div className="admin-subtle-panel p-3">
                  <div className="text-[var(--muted)]">{copy.capacity}</div>
                  <div className="mt-1 text-lg font-semibold">{group.maxParticipants ?? "—"}</div>
                </div>
                <div className="admin-subtle-panel p-3">
                  <div className="text-[var(--muted)]">{messages.common.reservations}</div>
                  <div className="mt-1 text-lg font-semibold">{group._count.reservations}</div>
                </div>
              </div>

              <div className="grid gap-3">
                {group.schedules.map((schedule) => (
                  <div key={schedule.id} className="admin-subtle-panel px-4 py-3 text-sm">
                    <div className="font-medium">
                      {messages.weekday[schedule.weekday]} · {minutesToLabel(schedule.startMinute)} - {minutesToLabel(schedule.endMinute)}
                    </div>
                    <div className="mt-1 text-[var(--muted)]">
                      {schedule.court ? schedule.court.name : messages.common.courts}
                    </div>
                  </div>
                ))}
                {group.schedules.length === 0 ? (
                  <div className="admin-empty-state px-4 py-3 text-sm">
                    {copy.noSchedules}
                  </div>
                ) : null}
              </div>

              <Button
                variant="secondary"
                className="w-full"
                disabled={busyGroupId === group.id}
                onClick={() => onToggle(group.id)}
              >
                {busyGroupId === group.id ? "..." : group.isActive ? copy.deactivate : copy.activate}
              </Button>
            </CardContent>
          </Card>
        ))}

        {classGroups.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-sm text-[var(--muted)]">{messages.adminClassGroups.empty}</CardContent>
          </Card>
        ) : null}
      </div>

      <Card className="h-fit 2xl:sticky 2xl:top-4">
        <CardHeader>
          <CardTitle>{messages.adminClassGroups.createTitle}</CardTitle>
          <CardDescription>{messages.adminClassGroups.createDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <FormTextField
                control={form.control}
                name="name"
                label={messages.common.name}
                placeholder={messages.adminClassGroups.namePlaceholder}
                required
              />
              <FormTextareaField
                control={form.control}
                name="description"
                label={messages.common.data}
                placeholder={copy.groupDescription}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormTextField
                  control={form.control}
                  name="teacherName"
                  label={messages.common.teacher}
                  placeholder={messages.adminClassGroups.teacherPlaceholder}
                />
                <FormTextField
                  control={form.control}
                  name="level"
                  label={messages.common.level}
                  placeholder={messages.adminClassGroups.levelPlaceholder}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormTextField
                  control={form.control}
                  name="maxParticipants"
                  type="number"
                  label={copy.capacity}
                />
                <FormTextField
                  control={form.control}
                  name="priceCents"
                  type="number"
                  label={`${messages.common.price} (céntimos)`}
                />
              </div>
              <FormCheckboxField
                control={form.control}
                name="isActive"
                label={messages.common.active}
                description={copy.activeDescription}
              />

              <FieldArraySection
                title={messages.common.schedule}
                description={copy.scheduleDescription}
                addLabel={messages.adminClassGroups.addSchedule}
                onAdd={() =>
                  schedules.append({
                    weekday: "MONDAY",
                    startMinute: 1080,
                    endMinute: 1170,
                    courtId: undefined,
                    startsOn: "",
                    endsOn: "",
                    notes: "",
                  })
                }
              >
                <SortableList
                  items={schedules.fields}
                  onReorder={(nextItems) => reorderFieldArray(schedules.fields, schedules.move, nextItems)}
                  renderItem={(_, index) => (
                    <div className="grid gap-4">
                      <FormSelectField
                        control={form.control}
                        name={`schedules.${index}.weekday`}
                        label={copy.day}
                        options={Object.entries(messages.weekday).map(([value, label]) => ({
                          value,
                          label,
                        }))}
                      />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <FormTextField
                          control={form.control}
                          name={`schedules.${index}.startMinute`}
                          type="number"
                          label={copy.startMin}
                        />
                        <FormTextField
                          control={form.control}
                          name={`schedules.${index}.endMinute`}
                          type="number"
                          label={copy.endMin}
                        />
                      </div>
                      <FormSelectField
                        control={form.control}
                        name={`schedules.${index}.courtId`}
                        label={messages.common.courts}
                        placeholder={copy.noFixedCourt}
                        options={courts.map((court) => ({ value: court.id, label: court.name }))}
                      />
                      <Button type="button" variant="outline" onClick={() => schedules.remove(index)}>
                        {copy.removeSchedule}
                      </Button>
                    </div>
                  )}
                />
              </FieldArraySection>

              {submitError ? <p className="text-sm font-medium text-[var(--danger)]">{submitError}</p> : null}
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "..." : messages.adminClassGroups.createButton}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
