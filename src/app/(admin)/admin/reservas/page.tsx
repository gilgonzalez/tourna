import AdminSectionHeader from "@/app/(admin)/admin/_components/AdminSectionHeader";
import { getI18n } from "@/lib/i18n/server";
import {
  getAdminReservationAgenda,
  listAdminReservations,
  listReservationDependencies,
} from "@/modules/facilities/server/facility.queries";

import ReservationsAdminPanel from "./ReservationsAdminPanel";

export default async function AdminReservationsPage(props: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { locale, messages } = await getI18n();
  const searchParams = await props.searchParams;
  const [reservations, dependencies, agenda] = await Promise.all([
    listAdminReservations(),
    listReservationDependencies(),
    getAdminReservationAgenda(searchParams.week),
  ]);

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow={messages.common.reservations}
        title={messages.adminReservations.title}
        description={messages.adminReservations.subtitle}
      />
      <ReservationsAdminPanel
        locale={locale}
        messages={messages}
        agenda={agenda}
        reservations={reservations}
        courts={dependencies.courts}
        classGroups={dependencies.classGroups}
      />
    </div>
  );
}
