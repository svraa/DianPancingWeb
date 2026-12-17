import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Landmark } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";
import { PaymentSimulationClient } from "@/components/pesanan/PaymentSimulationClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pembayaran Virtual Account | Dian Pancing Solo",
};

export default async function BayarPesananPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth("/pesanan");
  const { id } = await params;

  const order = await prisma.formOrder.findUnique({
    where: { idFormOrder: id },
    include: {
      details: { include: { produk: true } },
      orderVouchers: { include: { voucher: true } },
    },
  });

  if (
    !order ||
    (order.idPelanggan !== user.idPelanggan && user.role !== "ADMIN")
  ) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={`/pesanan/${order.idFormOrder}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7B] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Detail Pesanan
      </Link>

      <div className="mt-5 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B2A3C] text-[#F7941D]">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#0B2A3C]">
                Pembayaran Pesanan {order.idFormOrder}
              </h1>
              <p className="text-xs text-slate-500">
                Virtual Account Bank — Dian Pancing Solo
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <PaymentSimulationClient
            idFormOrder={order.idFormOrder}
            virtualAccount={order.virtualAccount}
            totalBayar={order.totalBayar}
            statusPesanan={order.statusPesanan}
            tanggalPemesananIso={order.tanggalPemesanan.toISOString()}
          />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <h2 className="text-sm font-bold text-[#0B2A3C]">
            Rincian Barang ({order.details.length} produk)
          </h2>
          <ul className="mt-3 space-y-2 text-xs text-slate-600">
            {order.details.map((d) => (
              <li
                key={d.idProduk}
                className="flex items-center justify-between gap-2"
              >
                <span>
                  {d.produk.namaProduk} x{d.qty}
                  {d.custom ? ` (${d.custom})` : ""}
                </span>
                <span className="font-bold text-[#0B2A3C]">
                  {formatRupiah(d.subtotal)}
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between border-t border-dashed border-slate-200 pt-2">
              <span>Ongkos Kirim Flat</span>
              <span className="font-semibold text-[#0B2A3C]">
                {formatRupiah(order.ongkir)}
              </span>
            </li>
            {order.orderVouchers.map((ov) => (
              <li
                key={ov.idOrderVoucher}
                className="flex items-center justify-between text-emerald-700"
              >
                <span>
                  {ov.voucher.tipeVoucher === "ONGKIR"
                    ? "Potongan Ongkir"
                    : "Diskon Voucher"}{" "}
                  ({ov.voucher.kodeVoucher} — {ov.voucher.namaVoucher})
                </span>
                <span className="font-semibold">
                  -{formatRupiah(ov.nilaiPotongan)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
