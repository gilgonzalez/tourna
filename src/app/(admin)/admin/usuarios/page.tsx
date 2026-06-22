import AdminSectionHeader from "@/app/(admin)/admin/_components/AdminSectionHeader";
import { getI18n } from "@/lib/i18n/server";
import { listAssignableRoles, listAdminMembers } from "@/modules/users/server/member.queries";

import UsersAdminPanel from "./UsersAdminPanel";

export default async function AdminUsersPage() {
  const { messages } = await getI18n();
  const [members, roles] = await Promise.all([listAdminMembers(), listAssignableRoles()]);

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow={messages.common.users}
        title={messages.adminUsers.title}
        description={messages.adminUsers.subtitle}
      />
      <UsersAdminPanel messages={messages} members={members} roles={roles} />
    </div>
  );
}
