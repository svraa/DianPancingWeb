"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  Check,
  Clock,
  CheckCircle2,
  Landmark,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { formatRupiah, formatWaktuIndonesia } from "@/lib/format";

function formatCountdown(deadlineMs: number): string {
  const diff = deadlineMs - Date.now();
  if (diff <= 0) return "00:00:00 (Melewati batas 24 jam)";
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((diff % (1000 * 60)) / 1000);
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function PaymentSimulationClient({
  idFormOrder,
  virtualAccount,
  totalBayar,
  statusPesanan,
  tanggalPemesananIso,
}: {
  idFormOrder: string;
  virtualAccount: string;
  totalBayar: number;
  statusPesanan: string;
  tanggalPemesananIso: string;
}) {
  const router = useRouter();
  const deadlineMs =
    new Date(tanggalPemesananIso).getTime() + 24 * 60 * 60 * 1000;

  const [countdown, setCountdown] = useState(() => formatCountdown(deadlineMs));
  const [copied, setCopied] = useState(false);
  const [paying, setPaying] = useState(false);
  const [status, setStatus] = useState(statusPesanan);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "Menunggu Pembayaran") return;
    const timer = setInterval(() => {
      setCountdown(formatCountdown(deadlineMs));
    }, 1000);
    return () => clearInterval(timer);
  }, [deadlineMs, status]);

  async function handleCopyVa() {
    try {
      await navigator.clipboard.writeText(virtualAccount);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback
    }
  }

  async function handleSimulatePay() {
    setError(null);
    setSuccessMsg(null);
    setPaying(true);

    try {
      const res = await fetch("/api/webhooks/virtual-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idFormOrder,
          virtualAccount,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses simulasi pembayaran.");
        setPaying(false);
        return;
      }

      setStatus("Dibayar");
      setSuccessMsg(
        data.message || "Pembayaran Virtual Account berhasil dikonfirmasi!"
      );
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat menghubungi server pembayaran.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Status Banner */}
      {status === "Dibayar" || status !== "Menunggu Pembayaran" ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-lg font-extrabold">
                {successMsg || `Status Pesanan: ${status}`}
              </h2>
              <p className="mt-1 text-sm text-emerald-800">
                Pembayaran telah dikonfirmasi, stok produk otomatis diperbarui,
                dan voucher (jika digunakan) telah ditandai Terpakai.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href={`/pesanan/${idFormOrder}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0B5663]"
                >
                  Lihat Detail Pesanan
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pesanan"
                  className="inline-flex items-center rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100"
                >
                  Ke Daftar Pesanan
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Deadline Card */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 shrink-0 text-[#F7941D]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Batas Waktu Pembayaran (24 Jam)
                </p>
                <p className="text-xs text-amber-800">
                  Selesaikan sebelum {formatWaktuIndonesia(new Date(deadlineMs))} WIB
                </p>
              </div>
            </div>
            <span className="w-fit rounded-xl bg-[#0B2A3C] px-4 py-2 font-mono text-sm font-extrabold text-[#F7941D]">
              {countdown}
            </span>
          </div>

          {/* VA Box */}
          <div className="rounded-2xl border border-[#D4E4EC] bg-[#F6FAFC] p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
              <Landmark className="h-4 w-4" />
              Nomor Virtual Account
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBDCE4] bg-white px-4 py-3.5">
              <span className="font-mono text-xl font-extrabold tracking-wider text-[#0B2A3C] sm:text-2xl">
                {virtualAccount}
              </span>
              <button
                type="button"
                onClick={handleCopyVa}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E6B7B] px-3.5 py-2 text-xs font-bold text-[#0E6B7B] transition hover:bg-[#EAF4F8]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Nomor VA
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-sm font-semibold text-slate-600">
                Total Pembayaran
              </span>
              <span className="text-2xl font-extrabold text-[#0E6B7B]">
                {formatRupiah(totalBayar)}
              </span>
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

          {/* Simulation CTA */}
          <div className="rounded-2xl border border-dashed border-[#0E6B7B]/40 bg-[#EAF4F8]/60 p-5">
            <p className="text-xs font-semibold text-[#0B2A3C]">
              Mode Simulasi Pembayaran (Tanpa Payment Gateway Asli)
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Klik tombol di bawah untuk memicu webhook internal pembayaran
              Virtual Account secara instan.
            </p>
            <button
              type="button"
              disabled={paying}
              onClick={handleSimulatePay}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7941D] px-6 py-3.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#E0800E] disabled:opacity-60"
            >
              {paying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {paying
                ? "Mengonfirmasi Pembayaran..."
                : "Simulasikan Pembayaran Berhasil"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
