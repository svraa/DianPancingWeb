import { prisma } from "@/lib/prisma";
import type { SelectableVoucherItem } from "@/lib/shop";

export async function getSelectableVouchersForUser(
  idPelanggan: string
): Promise<SelectableVoucherItem[]> {
  const [builtInVouchers, userRedeems] = await Promise.all([
    prisma.voucher.findMany({
      where: {
        perluRedeem: false,
        statusVoucher: "Aktif",
      },
      orderBy: [{ tipeVoucher: "asc" }, { minimalBelanja: "asc" }],
    }),
    prisma.formRedeemVoucher.findMany({
      where: {
        idPelanggan,
        statusPemakaian: "Belum Dipakai",
      },
      include: { voucher: true },
      orderBy: { tanggalRedeem: "desc" },
    }),
  ]);

  const items: SelectableVoucherItem[] = [];
  const seenVoucherIds = new Set<string>();

  for (const v of builtInVouchers) {
    seenVoucherIds.add(v.idVoucher);
    items.push({
      idVoucher: v.idVoucher,
      kodeVoucher: v.kodeVoucher,
      namaVoucher: v.namaVoucher,
      tipeVoucher: v.tipeVoucher === "ONGKIR" ? "ONGKIR" : "DISKON",
      jenisDiskon: v.jenisDiskon,
      nilaiDiskon: v.nilaiDiskon,
      maksPotongan: v.maksPotongan,
      minimalBelanja: v.minimalBelanja,
      perluRedeem: false,
      idFormRedeem: null,
      tanggalMulai: v.tanggalMulai.toISOString(),
      tanggalBerakhir: v.tanggalBerakhir.toISOString(),
      statusVoucher: v.statusVoucher,
    });
  }

  for (const r of userRedeems) {
    if (seenVoucherIds.has(r.voucher.idVoucher)) continue;
    seenVoucherIds.add(r.voucher.idVoucher);
    items.push({
      idVoucher: r.voucher.idVoucher,
      kodeVoucher: r.voucher.kodeVoucher,
      namaVoucher: r.voucher.namaVoucher,
      tipeVoucher: r.voucher.tipeVoucher === "ONGKIR" ? "ONGKIR" : "DISKON",
      jenisDiskon: r.voucher.jenisDiskon,
      nilaiDiskon: r.voucher.nilaiDiskon,
      maksPotongan: r.voucher.maksPotongan,
      minimalBelanja: r.voucher.minimalBelanja,
      perluRedeem: r.voucher.perluRedeem,
      idFormRedeem: r.idFormRedeem,
      tanggalMulai: r.voucher.tanggalMulai.toISOString(),
      tanggalBerakhir: r.voucher.tanggalBerakhir.toISOString(),
      statusVoucher: r.voucher.statusVoucher,
    });
  }

  return items;
}
