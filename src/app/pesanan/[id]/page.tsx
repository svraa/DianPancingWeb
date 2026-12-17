import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MapPin, Landmark, Ticket } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatWaktuIndonesia } from "@/lib/format";
import { OrderActionsClient } from "@/components/pesanan/OrderActionsClient";
import { OrderReviewSection } from "@/components/pesanan/OrderReviewSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Detail Pesanan | Dian Pancing Solo",
};

export default async function PesananDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth("/pesanan");
  const { id } = await params;

  const order = await prisma.formOrder.findUnique({
    where: { idFormOrder: id },
    include: {
      details: {
        include: {
          produk: {
            select: {
              idProduk: true,
              namaProduk: true,
              kategori: true,
              deskripsiProduk: true,
              gambar: true,
            },
          },
        },
      },
      orderVouchers: {
        include: { voucher: true, redeemVoucher: true },
      },
      reviews: true,
    },
  });

  if (
    !order ||
    (order.idPelanggan !== user.idPelanggan && user.role !== "ADMIN")
  ) {
    notFound();
  }

  const subtotalProduk = order.details.reduce((sum, d) => sum + d.subtotal, 0);

  const reviewItems = order.details.map((d) => {
    const rev = order.reviews.find((r) => r.idProduk === d.idProduk) ?? null;
    return {
      idProduk: d.idProduk,
      qty: d.qty,
      subtotal: d.subtotal,
      custom: d.custom,
      produk: d.produk,
      existingReview: rev
        ? {
            idFormReview: rev.idFormReview,
            rating: rev.rating,
            foto: rev.foto,
            deskripsi: rev.deskripsi,
          }
        : null,
    };
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/pesanan"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7B] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Riwayat Pesanan
      </Link>

      <div className="mt-5 space-y-6">
        {/* Header Card */}
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-extrabold text-[#0B2A3C]">
                  Pesanan {order.idFormOrder}
                </h1>
                <span className="rounded-full bg-[#EAF4F8] px-3 py-1 text-xs font-bold text-[#0E6B7B]">
                  {order.statusPesanan}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Dipesan pada {formatWaktuIndonesia(order.tanggalPemesanan)} WIB
              </p>
            </div>

            <OrderActionsClient
              idFormOrder={order.idFormOrder}
              statusPesanan={order.statusPesanan}
            />
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-[#F6FAFC] p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#0E6B7B]">
                <MapPin className="h-3.5 w-3.5" />
                Alamat Pengiriman
              </p>
              <p className="mt-2 text-sm text-[#0B2A3C]">
                {order.alamatPengiriman}
              </p>
            </div>

            <div className="rounded-xl bg-[#F6FAFC] p-4 text-xs">
              <p className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#0E6B7B]">
                <Landmark className="h-3.5 w-3.5" />
                Pembayaran Virtual Account
              </p>
              <p className="mt-2 font-mono text-base font-extrabold text-[#0B2A3C]">
                {order.virtualAccount}
              </p>
              {order.orderVouchers.length > 0 && (
                <div className="mt-1.5 space-y-1">
                  {order.orderVouchers.map((ov) => (
                    <p
                      key={ov.idOrderVoucher}
                      className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      <span>
                        <strong>{ov.voucher.kodeVoucher}</strong> (
                        {ov.voucher.tipeVoucher === "ONGKIR"
                          ? "Potongan Ongkir"
                          : "Diskon"}{" "}
                        -{formatRupiah(ov.nilaiPotongan)} •{" "}
                        {ov.redeemVoucher
                          ? ov.redeemVoucher.statusPemakaian
                          : "Bawaan"}
                        )
                      </span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Item & Review Section */}
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-extrabold text-[#0B2A3C]">
            Daftar Produk &amp; Ulasan
          </h2>
          <OrderReviewSection
            idFormOrder={order.idFormOrder}
            statusPesanan={order.statusPesanan}
            items={reviewItems}
          />
        </div>

        {/* Totals */}
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-[#0B2A3C]">
            Rincian Pembayaran
          </h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal Produk</dt>
              <dd className="font-bold text-[#0B2A3C]">
                {formatRupiah(subtotalProduk)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Ongkir Flat Rate</dt>
              <dd className="font-semibold text-[#0B2A3C]">
                {formatRupiah(order.ongkir)}
              </dd>
            </div>
            {order.orderVouchers
              .filter((ov) => ov.voucher.tipeVoucher !== "ONGKIR")
              .map((ov) => (
                <div key={ov.idOrderVoucher} className="flex justify-between text-emerald-700">
                  <dt>Diskon voucher ({ov.voucher.kodeVoucher})</dt>
                  <dd className="font-bold">-{formatRupiah(ov.nilaiPotongan)}</dd>
                </div>
              ))}
            {order.orderVouchers
              .filter((ov) => ov.voucher.tipeVoucher === "ONGKIR")
              .map((ov) => (
                <div key={ov.idOrderVoucher} className="flex justify-between text-emerald-700">
                  <dt>Potongan ongkir ({ov.voucher.kodeVoucher})</dt>
                  <dd className="font-bold">-{formatRupiah(ov.nilaiPotongan)}</dd>
                </div>
              ))}
            {order.orderVouchers.length === 0 &&
              subtotalProduk + order.ongkir - order.totalBayar > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Potongan</dt>
                  <dd className="font-bold">
                    -{formatRupiah(subtotalProduk + order.ongkir - order.totalBayar)}
                  </dd>
                </div>
              )}
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base">
              <dt className="font-extrabold text-[#0B2A3C]">Total Bayar</dt>
              <dd className="text-xl font-extrabold text-[#0E6B7B]">
                {formatRupiah(order.totalBayar)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
