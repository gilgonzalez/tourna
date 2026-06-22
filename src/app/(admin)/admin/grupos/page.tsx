import AdminSectionHeader from "@/app/(admin)/admin/_components/AdminSectionHeader";
import { getI18n } from "@/lib/i18n/server";
import { listAdminClassGroups, listClassGroupDependencies } from "@/modules/facilities/server/facility.queries";

import ClassGroupsAdminPanel from "./ClassGroupsAdminPanel";

export default async function AdminClassGroupsPage() {
  const { messages } = await getI18n();
  const [classGroups, courts] = await Promise.all([listAdminClassGroups(), listClassGroupDependencies()]);

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow={messages.common.groups}
        title={messages.adminClassGroups.title}
        description={messages.adminClassGroups.subtitle}
      />
      <ClassGroupsAdminPanel messages={messages} classGroups={classGroups} courts={courts} />
    </div>
  );
}
