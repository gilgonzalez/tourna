import AdminSectionHeader from "@/app/(admin)/admin/_components/AdminSectionHeader";
import { getI18n } from "@/lib/i18n/server";
import { listAdminCourts } from "@/modules/facilities/server/facility.queries";

import CourtsAdminPanel from "./CourtsAdminPanel";

export default async function AdminCourtsPage() {
  const { messages } = await getI18n();
  const courts = await listAdminCourts();

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow={messages.common.courts}
        title={messages.adminCourts.title}
        description={messages.adminCourts.subtitle}
      />
      <CourtsAdminPanel messages={messages} courts={courts} />
    </div>
  );
}
