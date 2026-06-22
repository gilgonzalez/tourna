import { requireAnyPermission } from "@/modules/auth/server/rbac";
import AdminNav from "./_components/AdminNav";

export default async function AdminLayout(props: { children: React.ReactNode }) {
  // Permite acceder al panel a organizadores y árbitros.
  await requireAnyPermission([
    "tournament:manage",
    "match:score",
    "registration:manage",
    "court:manage",
    "class:manage",
    "reservation:manage",
    "users:manage",
  ]);

  return (
    <div className="admin-shell relative min-h-screen overflow-hidden">
      <div className="relative mx-auto grid w-full max-w-[1560px] gap-4 px-3 py-3 md:gap-6 md:px-5 md:py-5 lg:grid-cols-[320px_minmax(0,1fr)] xl:px-6">
        <AdminNav />
        <div className="relative min-w-0 pb-10">{props.children}</div>
      </div>
    </div>
  );
}
