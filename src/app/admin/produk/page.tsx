import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminProdukClient } from "@/components/admin/AdminProdukClient";

export const dynamic = "force-dynamic";

export default async function AdminProdukPage() {
  await requireAdmin();

  const products = await prisma.produkAlatPancing.findMany({
    include: { detailKategori: true },
    orderBy: { idProduk: "asc" },
  });

  return <AdminProdukClient initialProducts={products} />;
}
