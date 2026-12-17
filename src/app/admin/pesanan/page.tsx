import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminPesananClient } from "@/components/admin/AdminPesananClient";

export const dynamic = "force-dynamic";

export default async function AdminPesananPage() {
  await requireAdmin();

  const orders = await prisma.formOrder.findMany({
    include: {
      pelanggan: { select: { namaLengkap: true, email: true } },
      details: {
        include: { produk: { select: { namaProduk: true } } },
      },
      orderVouchers: {
        include: { voucher: { select: { kodeVoucher: true } } },
      },
    },
    orderBy: { tanggalPemesanan: "desc" },
  });

  const serialized = orders.map((o) => ({
    idFormOrder: o.idFormOrder,
    tanggalPemesanan: o.tanggalPemesanan.toISOString(),
    totalBayar: o.totalBayar,
    statusPesanan: o.statusPesanan,
    virtualAccount: o.virtualAccount,
    alamatPengiriman: o.alamatPengiriman,
    pelanggan: o.pelanggan,
    details: o.details,
    orderVouchers: o.orderVouchers,
  }));

  return <AdminPesananClient initialOrders={serialized} />;
}
