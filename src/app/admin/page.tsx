import Link from "next/link";
import {
  ClipboardList,
  Wallet,
  AlertTriangle,
  Package,
  ArrowRight,
  Ticket,
  Sparkles,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatWaktuIndonesia } from "@/lib/format";

export const dynamic = "force-dynamic";

const REVENUE_STATUSES = ["Dibayar", "Diproses", "Dikirim", "Diterima"];

export default async function AdminDashboardPage() {
  await requireAdmin();

  const [orders, lowStockProducts, totalProducts, activeVoucherCount] =
    await Promise.all([
      prisma.formOrder.findMany({
        include: {
          pelanggan: { select: { namaLengkap: true, email: true } },
          details: { select: { qty: true } },
        },
        orderBy: { tanggalPemesanan: "desc" },
      }),
      prisma.produkAlatPancing.findMany({
        where: { stok: { lte: 10 } },
        orderBy: { stok: "asc" },
      }),
      prisma.produkAlatPancing.count(),
      prisma.voucher.count({ where: { statusVoucher: "Aktif" } }),
    ]);

  const omzet = orders
    .filter((o) => REVENUE_STATUSES.includes(o.statusPesanan))
    .reduce((sum, o) => sum + o.totalBayar, 0);

  const pendingPayCount = orders.filter(
    (o) => o.statusPesanan === "Menunggu Pembayaran"
  ).length;

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs md:flex-row md:items-center md:p-6">
        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
            Ringkasan Operasional
          </span>
          <h1 className="mt-1 break-words text-xl font-extrabold text-[#0B2A3C] sm:text-2xl">
            Dashboard Admin Dian Pancing Solo
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Pantau omzet, pesanan masuk, stok menipis, dan akses laporan AI.
          </p>
        </div>

        <Link
          href="/admin/laporan"
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F7941D] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#E0800E] md:w-auto"
        >
          <Sparkles className="h-4 w-4" />
          Buka Laporan AI
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Pesanan</span>
            <ClipboardList className="h-5 w-5 text-[#0E6B7B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B2A3C]">
            {orders.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {pendingPayCount} menunggu pembayaran
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Omzet Terbayar</span>
            <Wallet className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0E6B7B]">
            {formatRupiah(omzet)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Dari pesanan Dibayar s.d. Diterima
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Produk Stok Menipis</span>
            <AlertTriangle className="h-5 w-5 text-[#F7941D]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#F7941D]">
            {lowStockProducts.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Dari total {totalProducts} produk (stok &le; 10)
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Voucher Aktif</span>
            <Ticket className="h-5 w-5 text-[#0E6B7B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B2A3C]">
            {activeVoucherCount}
          </p>
          <Link
            href="/admin/voucher"
            className="mt-1 inline-block text-[11px] font-bold text-[#0E6B7B] hover:underline"
          >
            Kelola Voucher &rarr;
          </Link>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Pesanan Terbaru */}
        <section className="min-w-0 rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs sm:p-6 xl:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <h2 className="text-base font-extrabold text-[#0B2A3C]">
              Pesanan Terbaru
            </h2>
            <Link
              href="/admin/pesanan"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0E6B7B] hover:underline"
            >
              Kelola Semua
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Belum ada pesanan masuk.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {recentOrders.map((ord) => (
                <div
                  key={ord.idFormOrder}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B2A3C]">
                      {ord.idFormOrder} — {ord.pelanggan.namaLengkap}
                    </p>
                    <p className="text-slate-500">
                      {formatWaktuIndonesia(ord.tanggalPemesanan)} •{" "}
                      {ord.details.reduce((s, d) => s + d.qty, 0)} item
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-[#0E6B7B]">
                      {formatRupiah(ord.totalBayar)}
                    </p>
                    <span className="inline-block rounded-full bg-[#EAF4F8] px-2.5 py-0.5 text-[10px] font-bold text-[#0B2A3C]">
                      {ord.statusPesanan}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Produk Stok Menipis */}
        <section className="min-w-0 rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <h2 className="text-base font-extrabold text-[#0B2A3C]">
              Peringatan Stok Menipis (&le; 10)
            </h2>
            <Link
              href="/admin/produk"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0E6B7B] hover:underline"
            >
              Tambah Stok
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500">
              <Package className="mx-auto h-8 w-8 text-emerald-500" />
              <p className="mt-2">Seluruh stok produk masih aman (&gt; 10).</p>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {lowStockProducts.map((p) => (
                <div
                  key={p.idProduk}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#0B2A3C]">
                      {p.namaProduk}
                    </p>
                    <p className="text-slate-500">
                      {p.idProduk} • {p.kategori}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      p.stok === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    Sisa {p.stok}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
