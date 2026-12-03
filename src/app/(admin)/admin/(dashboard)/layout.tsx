import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminContext, requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  const { user, mode } = await getAdminContext();

  return (
    <AdminShell userEmail={user?.email} mode={mode}>
      {children}
    </AdminShell>
  );
}
