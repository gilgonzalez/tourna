"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Form, FormSelectField, FormTextField, useZodForm } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AppMessages } from "@/lib/i18n/messages";
import { addClubMember, updateClubMember } from "@/modules/users/server/member.actions";
import { z } from "zod";

const addUserSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
  roleId: z.string().cuid(),
});

type UsersAdminPanelProps = {
  messages: AppMessages;
  roles: Array<{ id: string; key: string; name: string }>;
  members: Array<{
    id: string;
    isActive: boolean;
    user: { id: string; name: string | null; email: string | null; status: "ACTIVE" | "DISABLED" };
    role: { id: string; key: string; name: string };
  }>;
};

function MemberRow(props: {
  messages: AppMessages;
  member: UsersAdminPanelProps["members"][number];
  roles: UsersAdminPanelProps["roles"];
  onSaved: () => void;
}) {
  const [roleId, setRoleId] = useState(props.member.role.id);
  const [isActive, setIsActive] = useState(props.member.isActive);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEnglish = props.messages.common.tournaments === "Tournaments";
  const copy = {
    userFallback: isEnglish ? "User" : "Usuario",
    noEmail: isEnglish ? "No email" : "Sin email",
    membershipStatus: isEnglish ? "Membership active" : "Membresía activa",
  };

  async function onSave() {
    try {
      setSaving(true);
      setError(null);
      await updateClubMember({
        membershipId: props.member.id,
        roleId,
        isActive,
      });
      props.onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : props.messages.adminUsers.saveError);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px_190px_150px] xl:items-center">
          <div>
            <div className="font-semibold tracking-tight">{props.member.user.name || props.member.user.email || copy.userFallback}</div>
            <div className="mt-1 text-sm text-[var(--muted)]">{props.member.user.email || copy.noEmail}</div>
          </div>
          <select
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            className="w-full rounded-[20px] border border-[var(--line-strong)] bg-[var(--surface-strong)] px-4 py-3 text-sm shadow-[var(--shadow-soft)]"
          >
            {props.roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
          <label className="admin-subtle-panel flex items-center gap-3 px-4 py-3 text-sm">
            <input type="checkbox" checked={isActive} onChange={(event) => setIsActive(event.target.checked)} />
            {copy.membershipStatus}
          </label>
          <div className="space-y-2">
            <Badge variant={props.member.user.status === "ACTIVE" ? "success" : "danger"}>
              {props.member.user.status}
            </Badge>
            <Button className="w-full" disabled={saving} onClick={onSave}>
              {saving ? "..." : props.messages.adminUsers.saveMember}
            </Button>
          </div>
        </div>
        {error ? <p className="mt-3 text-sm font-medium text-[var(--danger)]">{error}</p> : null}
      </CardContent>
    </Card>
  );
}

export default function UsersAdminPanel({ messages, roles, members }: UsersAdminPanelProps) {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isEnglish = messages.common.tournaments === "Tournaments";
  const copy = {
    memberList: isEnglish ? "Team members" : "Equipo del club",
    memberDescription: isEnglish
      ? "Update access, roles and active memberships from a cleaner operational view."
      : "Actualiza accesos, roles y membresías activas desde una vista más clara para operación.",
  };
  const form = useZodForm(addUserSchema, {
    defaultValues: {
      email: "",
      name: "",
      roleId: roles[0]?.id ?? "",
    },
  });

  async function onSubmit(values: z.infer<typeof addUserSchema>) {
    try {
      setSubmitError(null);
      await addClubMember(values);
      form.reset({
        email: "",
        name: "",
        roleId: roles[0]?.id ?? "",
      });
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : messages.adminUsers.addError);
    }
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.1fr)_420px]">
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>{copy.memberList}</CardTitle>
            <CardDescription>{copy.memberDescription}</CardDescription>
          </CardHeader>
        </Card>
        {members.map((member) => (
          <MemberRow key={member.id} messages={messages} member={member} roles={roles} onSaved={() => router.refresh()} />
        ))}
        {members.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-sm text-[var(--muted)]">{messages.adminUsers.empty}</CardContent>
          </Card>
        ) : null}
      </div>

      <Card className="h-fit 2xl:sticky 2xl:top-4">
        <CardHeader>
          <CardTitle>{messages.adminUsers.addTitle}</CardTitle>
          <CardDescription>{messages.adminUsers.addDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              <FormTextField
                control={form.control}
                name="email"
                type="email"
                label={messages.common.email}
                placeholder={messages.adminUsers.emailPlaceholder}
                required
              />
              <FormTextField
                control={form.control}
                name="name"
                label={messages.common.name}
                placeholder={messages.adminUsers.namePlaceholder}
              />
              <FormSelectField
                control={form.control}
                name="roleId"
                label={messages.common.role}
                options={roles.map((role) => ({ value: role.id, label: role.name }))}
              />
              {submitError ? <p className="text-sm font-medium text-[var(--danger)]">{submitError}</p> : null}
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "..." : messages.adminUsers.addButton}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
