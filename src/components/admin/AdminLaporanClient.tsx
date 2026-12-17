"use client";

import { useState } from "react";
import {
  Sparkles,
  TrendingUp,
  Activity,
  RefreshCw,
  AlertCircle,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type {
  AiNarrativeBlock,
  ReportPeriod,
  TransaksiAggregates,
  TrenAggregates,
} from "@/lib/admin-reports";

export interface FullAdminReportPayload {
  period: ReportPeriod;
  tren: TrenAggregates;
  trenAi: AiNarrativeBlock;
  transaksi: TransaksiAggregates;
  transaksiAi: AiNarrativeBlock;
}

export function AdminLaporanClient({
  initialReport,
}: {
  initialReport: FullAdminReportPayload;
}) {
  const [report, setReport] = useState<FullAdminReportPayload>(initialReport);
  const [period, setPeriod] = useState<ReportPeriod>(initialReport.period);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadReport(targetPeriod: ReportPeriod) {
    setPeriod(targetPeriod);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/laporan?period=${targetPeriod}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyusun laporan AI.");
        return;
      }
      setReport(data as FullAdminReportPayload);
    } catch {
      setError("Koneksi bermasalah saat memuat laporan AI.");
    } finally {
      setLoading(false);
    }
  }

  const maxCatRevenue = Math.max(
    1,
    ...report.tren.kategoriPerforma.map((k) => k.revenue)
  );
  const maxDailyOmzet = Math.max(
    1,
    ...report.tren.trenHarian.map((d) => d.omzet)
  );

  const renderNarrativeCard = (ai: AiNarrativeBlock, accent: "teal" | "orange") => (
    <div className="rounded-2xl border border-[#CBE0EA] bg-[#F6FAFC] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles
            className={`h-4 w-4 ${
              accent === "orange" ? "text-[#F7941D]" : "text-[#0E6B7B]"
            }`}
          />
          <h3 className="text-sm font-extrabold text-[#0B2A3C]">{ai.judul}</h3>
        </div>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0E6B7B] shadow-2xs">
          {ai.source === "ai"
            ? "Analisis AI Server-Side"
            : "Ringkasan Templat Otomatis"}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700">{ai.narasi}</p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B2A3C]">
            Insight &amp; Temuan Utama
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
            {ai.poinUtama.map((p, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E6B7B]" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl bg-white p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#F7941D]">
            Saran &amp; Tindak Lanjut
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
            {ai.rekomendasi.map((r, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F7941D]" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header + Filter Periode */}
      <div className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
            Analitik Bisnis &amp; Ringkasan AI
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0B2A3C]">
            Laporan &amp; Ringkasan AI
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Agregasi metrik riil PostgreSQL dipadukan dengan narasi AI otomatis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={period}
            disabled={loading}
            onChange={(e) => void loadReport(e.target.value as ReportPeriod)}
            aria-label="Filter periode laporan"
            className="rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm font-bold text-[#0B2A3C]"
          >
            <option value="7hari">7 Hari Terakhir</option>
            <option value="30hari">30 Hari Terakhir</option>
            <option value="90hari">90 Hari Terakhir</option>
            <option value="semua">Semua Waktu</option>
          </select>

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadReport(period)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0B5663] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Perbarui Laporan
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && (
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-8 text-center shadow-xs">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#0E6B7B]" />
          <p className="mt-2 text-sm font-bold text-[#0B2A3C]">
            Menghitung agregat dan menyusun laporan AI...
          </p>
        </div>
      )}

      {/* 1. LAPORAN TREN PEMESANAN */}
      <section className="space-y-5 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <TrendingUp className="h-5 w-5 text-[#0E6B7B]" />
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2A3C]">
              1. Laporan Tren Pemesanan ({report.tren.periodLabel})
            </h2>
            <p className="text-xs text-slate-500">
              Produk terlaris, performa kategori, tren harian, ulasan,
              community, voucher &amp; afiliasi
            </p>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-[#F6FAFC] p-4">
            <p className="text-xs text-slate-500">Pesanan &amp; Omzet</p>
            <p className="mt-1 text-lg font-extrabold text-[#0B2A3C]">
              {report.tren.totalOrders} pesanan
            </p>
            <p className="text-xs font-bold text-[#0E6B7B]">
              {formatRupiah(report.tren.totalOmzet)}
            </p>
          </div>
          <div className="rounded-xl bg-[#F6FAFC] p-4">
            <p className="text-xs text-slate-500">Rating &amp; Ulasan</p>
            <p className="mt-1 text-lg font-extrabold text-[#0B2A3C]">
              {report.tren.ratingRataRata} / 5.0
            </p>
            <p className="text-xs text-slate-600">
              {report.tren.totalUlasan} ulasan masuk
            </p>
          </div>
          <div className="rounded-xl bg-[#F6FAFC] p-4">
            <p className="text-xs text-slate-500">Aktivitas Community</p>
            <p className="mt-1 text-lg font-extrabold text-[#0B2A3C]">
              {report.tren.aktivitasCommunity.totalPostingan} postingan
            </p>
            <p className="text-xs text-slate-600">
              {report.tren.aktivitasCommunity.totalBalasan} balasan •{" "}
              {report.tren.aktivitasCommunity.totalCommunity} grup
            </p>
          </div>
          <div className="rounded-xl bg-[#F6FAFC] p-4">
            <p className="text-xs text-slate-500">Afiliasi &amp; Voucher</p>
            <p className="mt-1 text-lg font-extrabold text-[#0B2A3C]">
              {report.tren.performaAfiliasi.totalKlik} klik /{" "}
              {report.tren.performaAfiliasi.totalKonversi} beli
            </p>
            <p className="text-xs text-slate-600">
              {report.tren.performaVoucher.totalRedeem} redeem (
              {report.tren.performaVoucher.totalTerpakai} terpakai)
            </p>
          </div>
        </div>

        {/* Simple Charts Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Kategori Bar Chart */}
          <div className="rounded-xl border border-[#E2EFF4] p-4">
            <h3 className="text-sm font-extrabold text-[#0B2A3C]">
              Penjualan per Kategori
            </h3>
            {report.tren.kategoriPerforma.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Belum ada data penjualan kategori pada periode ini.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {report.tren.kategoriPerforma.map((k) => {
                  const pct = Math.max(
                    6,
                    Math.round((k.revenue / maxCatRevenue) * 100)
                  );
                  return (
                    <div key={k.kategori} className="space-y-1 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className="text-[#0B2A3C]">{k.kategori}</span>
                        <span className="text-[#0E6B7B]">
                          {k.qty} pcs • {formatRupiah(k.revenue)}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAF4F8]">
                        <div
                          className="h-full rounded-full bg-[#0E6B7B]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tren Harian + Produk Terlaris */}
          <div className="rounded-xl border border-[#E2EFF4] p-4">
            <h3 className="text-sm font-extrabold text-[#0B2A3C]">
              Tren Omzet Harian &amp; Produk Terlaris
            </h3>
            {report.tren.trenHarian.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                Belum ada data harian pada periode ini.
              </p>
            ) : (
              <div className="mt-4 flex h-28 items-end gap-2 overflow-x-auto border-b border-slate-100 pb-2">
                {report.tren.trenHarian.map((d) => {
                  const hPct = Math.max(
                    12,
                    Math.round((d.omzet / maxDailyOmzet) * 100)
                  );
                  return (
                    <div
                      key={d.tanggal}
                      className="flex flex-1 flex-col items-center gap-1"
                      title={`${d.tanggal}: ${d.orders} pesanan (${formatRupiah(
                        d.omzet
                      )})`}
                    >
                      <div className="flex h-20 w-full items-end justify-center">
                        <div
                          className="w-full max-w-[28px] rounded-t-md bg-[#F7941D]"
                          style={{ height: `${hPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {d.tanggal.slice(5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-3 space-y-1.5 text-xs">
              {report.tren.produkTerlaris.slice(0, 3).map((p, i) => (
                <div
                  key={p.idProduk}
                  className="flex items-center justify-between"
                >
                  <span className="font-semibold text-[#0B2A3C]">
                    #{i + 1} {p.namaProduk}
                  </span>
                  <span className="font-bold text-[#0E6B7B]">
                    {p.qty} pcs
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {renderNarrativeCard(report.trenAi, "teal")}
      </section>

      {/* 2. LAPORAN AKTIVITAS TRANSAKSI */}
      <section className="space-y-5 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <Activity className="h-5 w-5 text-[#F7941D]" />
          <div>
            <h2 className="text-lg font-extrabold text-[#0B2A3C]">
              2. Laporan Aktivitas Transaksi ({report.transaksi.periodLabel})
            </h2>
            <p className="text-xs text-slate-500">
              Volume pesanan, alur status, pemakaian voucher, pola pembelian,
              dan kendala stok
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Alur Status */}
          <div className="rounded-xl border border-[#E2EFF4] p-4">
            <h3 className="text-sm font-extrabold text-[#0B2A3C]">
              Distribusi Alur Status Pesanan
            </h3>
            <div className="mt-4 space-y-2.5">
              {report.transaksi.alurStatus.map((s) => (
                <div key={s.status} className="space-y-1 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-[#0B2A3C]">{s.status}</span>
                    <span className="text-slate-600">
                      {s.jumlah} ({s.persen}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0B2A3C]"
                      style={{ width: `${s.persen}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pola Pembelian & Stok Menipis */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#F6FAFC] p-3.5">
                <p className="text-slate-500">Rata-rata Nilai Order</p>
                <p className="mt-1 text-base font-extrabold text-[#0E6B7B]">
                  {formatRupiah(report.transaksi.polaPembelian.rataRataNilaiOrder)}
                </p>
              </div>
              <div className="rounded-xl bg-[#F6FAFC] p-3.5">
                <p className="text-slate-500">Pemakaian Voucher</p>
                <p className="mt-1 text-base font-extrabold text-[#0B2A3C]">
                  {report.transaksi.penggunaanVoucher.persentaseVoucher}% (
                  {report.transaksi.penggunaanVoucher.pesananDenganVoucher} order)
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs">
              <p className="flex items-center gap-1.5 font-extrabold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-[#F7941D]" />
                Produk Stok Menipis ({report.transaksi.stokMenipis.length})
              </p>
              {report.transaksi.stokMenipis.length === 0 ? (
                <p className="mt-1 text-amber-800">
                  Tidak ada produk dengan stok &le; 10.
                </p>
              ) : (
                <ul className="mt-2 space-y-1 text-amber-900">
                  {report.transaksi.stokMenipis.slice(0, 5).map((p) => (
                    <li key={p.idProduk} className="flex justify-between">
                      <span>{p.namaProduk}</span>
                      <strong>Sisa {p.stok}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {renderNarrativeCard(report.transaksiAi, "orange")}
      </section>
    </div>
  );
}
