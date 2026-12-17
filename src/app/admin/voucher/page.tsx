import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminVoucherClient } from "@/components/admin/AdminVoucherClient";

export const dynamic = "force-dynamic";

export default async function AdminVoucherPage() {
  await requireAdmin();

  const vouchers = await prisma.voucher.findMany({
    include: { _count: { select: { redeems: true, orderVouchers: true } } },
    orderBy: [{ statusVoucher: "asc" }, { tanggalBerakhir: "desc" }],
  });

  const serialized = vouchers.map((v) => ({
    idVoucher: v.idVoucher,
    kodeVoucher: v.kodeVoucher,
    namaVoucher: v.namaVoucher,
    tipeVoucher: v.tipeVoucher,
    jenisDiskon: v.jenisDiskon,
    nilaiDiskon: v.nilaiDiskon,
    maksPotongan: v.maksPotongan,
    minimalBelanja: v.minimalBelanja,
    perluRedeem: v.perluRedeem,
    tanggalMulai: v.tanggalMulai.toISOString(),
    tanggalBerakhir: v.tanggalBerakhir.toISOString(),
    statusVoucher: v.statusVoucher,
    redeemCount: v._count.redeems,
    usedInOrdersCount: v._count.orderVouchers,
  }));

  return <AdminVoucherClient initialVouchers={serialized} />;
}
