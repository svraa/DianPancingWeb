import { requireAdmin } from "@/lib/auth";
import { generateAdminReports } from "@/lib/admin-reports";
import { AdminLaporanClient } from "@/components/admin/AdminLaporanClient";

export const dynamic = "force-dynamic";

export default async function AdminLaporanPage() {
  await requireAdmin();
  const initialReport = await generateAdminReports("30hari");
  return <AdminLaporanClient initialReport={initialReport} />;
}
