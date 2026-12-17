import Link from "next/link";
import type { Metadata } from "next";
import { Package, ArrowRight, ShoppingBag, MessageSquarePlus } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatTanggalIndonesia } from "@/lib/format";
import { OrderActionsClient } from "@/components/pesanan/OrderActionsClient";
import { ProductImage } from "@/components/produk/ProductImage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Riwayat Pesanan | Dian Pancing Solo",
};

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "Menunggu Pembayaran":
      return "bg-amber-100 text-amber-800";
    case "Dibayar":
      return "bg-sky-100 text-sky-800";
    case "Diproses":
      return "bg-indigo-100 text-indigo-800";
    case "Dikirim":
      return "bg-cyan-100 text-cyan-800";
    case "Diterima":
      return "bg-emerald-100 text-emerald-800";
    case "Dibatalkan":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
}

export default async function PesananListPage() {
  const user = await requireAuth("/pesanan");

  const orders = await prisma.formOrder.findMany({
    where: { idPelanggan: user.idPelanggan },
    include: {
      details: {
        include: { produk: true },
      },
      orderVouchers: {
        include: { voucher: true },
      },
      reviews: {
        select: { idProduk: true },
      },
    },
    orderBy: { tanggalPemesanan: "desc" },
  });

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B2A3C] text-[#F7941D]">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#0B2A3C]">
              Riwayat Pesanan Saya
            </h1>
            <p className="text-xs text-slate-600">
              Pantau status pembayaran Virtual Account, pengiriman, dan beri ulasan
            </p>
          </div>
        </div>
        <Link
          href="/produk"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0B5663]"
        >
          Belanja Lagi
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-12 text-center shadow-sm">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-extrabold text-[#0B2A3C]">
            Belum Ada Pesanan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Anda belum pernah melakukan pemesanan di Dian Pancing Solo.
          </p>
          <Link
            href="/produk"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#E0800E]"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const unreviewedCount =
              ord.statusPesanan === "Diterima"
                ? ord.details.filter(
                    (d) => !ord.reviews.some((r) => r.idProduk === d.idProduk)
                  ).length
                : 0;

            return (
              <article
                key={ord.idFormOrder}
                className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs transition hover:border-[#0E6B7B]/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-extrabold text-[#0B2A3C]">
                      {ord.idFormOrder}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatTanggalIndonesia(ord.tanggalPemesanan)}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusBadgeClass(
                        ord.statusPesanan
                      )}`}
                    >
                      {ord.statusPesanan}
                    </span>
                    {unreviewedCount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                        <MessageSquarePlus className="h-3 w-3" />
                        {unreviewedCount} produk belum diulas
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-500">Total Bayar: </span>
                    <span className="text-base font-extrabold text-[#0E6B7B]">
                      {formatRupiah(ord.totalBayar)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-2 text-xs text-slate-600">
                    {ord.details.map((d) => (
                      <div key={d.idProduk} className="flex items-center gap-2.5">
                        <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E2EFF4] bg-[#EAF4F8]">
                          <ProductImage
                            namaProduk={d.produk.namaProduk}
                            kategori={d.produk.kategori}
                            deskripsiProduk={d.produk.deskripsiProduk}
                            gambar={d.produk.gambar}
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <p>
                          <strong className="text-[#0B2A3C]">
                            {d.produk.namaProduk}
                          </strong>{" "}
                          x{d.qty}
                          {d.custom ? ` • Catatan: ${d.custom}` : ""}
                        </p>
                      </div>
                    ))}
                    <p className="pt-1 text-[11px] text-slate-500">
                      VA: <span className="font-mono">{ord.virtualAccount}</span>
                      {ord.orderVouchers.length > 0
                        ? ` • Voucher: ${ord.orderVouchers
                            .map((ov) => ov.voucher.kodeVoucher)
                            .join(", ")}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <OrderActionsClient
                      idFormOrder={ord.idFormOrder}
                      statusPesanan={ord.statusPesanan}
                      compact
                    />
                    <Link
                      href={`/pesanan/${ord.idFormOrder}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCE4] px-4 py-2 text-xs font-bold text-[#0B2A3C] transition hover:border-[#0E6B7B] hover:text-[#0E6B7B]"
                    >
                      {unreviewedCount > 0 ? "Detail & Add Review" : "Lihat Detail"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
