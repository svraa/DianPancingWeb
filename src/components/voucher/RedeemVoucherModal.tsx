"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ticket,
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { formatRupiah, formatTanggalIndonesia } from "@/lib/format";
import { formatVoucherBenefit } from "@/lib/shop";

export interface VoucherItem {
  idVoucher: string;
  kodeVoucher: string;
  namaVoucher: string;
  tipeVoucher?: string;
  jenisDiskon: string;
  nilaiDiskon: number;
  maksPotongan?: number | null;
  minimalBelanja: number;
  perluRedeem?: boolean;
  tanggalMulai: string;
  tanggalBerakhir: string;
  statusVoucher: string;
  isExpired: boolean;
  alreadyRedeemed: boolean;
  redeemStatus: string | null;
}

function getCountdownLabel(targetIso: string): string {
  const diffMs = new Date(targetIso).getTime() - Date.now();
  if (diffMs <= 0) return "Sudah berakhir";

  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;

  if (days >= 1) {
    return `Berakhir dalam ${days} hari${hours > 0 ? ` ${hours} jam` : ""}`;
  }
  const minutes = Math.max(1, Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
  return `Berakhir dalam ${hours} jam ${minutes} menit`;
}

export function RedeemVoucherButton({
  onRedeemed,
  variant = "primary",
  label = "Redeem Voucher",
}: {
  onRedeemed?: () => void;
  variant?: "primary" | "outline";
  label?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadVouchers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/voucher", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setVouchers(data.vouchers || []);
      } else {
        setNotice({
          type: "error",
          text: data.error || "Gagal memuat daftar voucher.",
        });
      }
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi bermasalah saat memuat voucher.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  function handleOpen() {
    setOpen(true);
    setNotice(null);
    void loadVouchers();
  }

  async function handleRedeem(voucher: VoucherItem) {
    setNotice(null);
    setRedeemingId(voucher.idVoucher);
    try {
      const res = await fetch("/api/voucher/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idVoucher: voucher.idVoucher }),
      });

      if (res.status === 401) {
        setOpen(false);
        router.push("/masuk?next=%2F%23voucher-spesial");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal me-redeem voucher.",
        });
        return;
      }

      setNotice({
        type: "success",
        text:
          data.message ||
          `Voucher ${voucher.kodeVoucher} berhasil di-redeem dan masuk ke Voucher Saya!`,
      });
      await loadVouchers();
      router.refresh();
      onRedeemed?.();
    } catch {
      setNotice({
        type: "error",
        text: "Terjadi kesalahan koneksi saat me-redeem voucher.",
      });
    } finally {
      setRedeemingId(null);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className={
          variant === "primary"
            ? "inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0800E]"
            : "inline-flex items-center gap-2 rounded-xl border border-[#0E6B7B] bg-white px-4 py-2.5 text-sm font-bold text-[#0E6B7B] transition hover:bg-[#EAF4F8]"
        }
      >
        <Ticket className="h-4 w-4" />
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B2A3C]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="redeem-modal-title"
        >
          <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#D4E4EC] bg-[#F4FAFC] shadow-2xl sm:rounded-2xl">
            {/* Header Modal */}
            <div className="flex items-center justify-between border-b border-[#D4E4EC] bg-[#0B2A3C] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7941D]">
                  <Ticket className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 id="redeem-modal-title" className="text-base font-extrabold">
                    Redeem Voucher Belanja
                  </h2>
                  <p className="text-xs text-[#9AD3DF]">
                    Klaim voucher ke &ldquo;Voucher Saya&rdquo; sebelum masa berlaku habis
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Tutup modal voucher"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body Modal */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {notice && (
                <div
                  role="status"
                  className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                    notice.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {notice.type === "success" ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <div>
                      <p className="font-semibold">{notice.text}</p>
                      {notice.type === "success" && (
                        <Link
                          href="/profil#voucher-saya"
                          onClick={() => setOpen(false)}
                          className="mt-1 inline-block text-xs font-bold text-[#0E6B7B] underline"
                        >
                          Lihat di Voucher Saya
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-28 animate-pulse rounded-2xl bg-white p-4"
                    />
                  ))}
                </div>
              ) : vouchers.length === 0 ? (
                <div className="rounded-2xl border border-[#D4E4EC] bg-white p-8 text-center">
                  <Ticket className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-2 text-sm font-semibold text-[#0B2A3C]">
                    Belum ada voucher tersedia saat ini.
                  </p>
                </div>
              ) : (
                vouchers.map((v) => {
                  const disabled = v.isExpired || v.alreadyRedeemed;
                  const countdown = getCountdownLabel(v.tanggalBerakhir);
                  const benefit = formatVoucherBenefit(
                    v.jenisDiskon,
                    v.nilaiDiskon,
                    v.maksPotongan,
                    v.tipeVoucher
                  );
                  const isBusy = redeemingId === v.idVoucher;

                  return (
                    <div
                      key={v.idVoucher}
                      className={`flex flex-col justify-between gap-4 rounded-2xl border bg-white p-4 shadow-xs transition sm:flex-row sm:items-center ${
                        disabled
                          ? "border-slate-200 opacity-65"
                          : "border-[#CBE0EA] hover:border-[#0E6B7B]"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#EAF4F8] px-2.5 py-1 text-xs font-extrabold tracking-wide text-[#0E6B7B]">
                            <Sparkles className="h-3 w-3 text-[#F7941D]" />
                            {v.kodeVoucher}
                          </span>
                          <span className="rounded-full bg-[#0B2A3C] px-2.5 py-0.5 text-[11px] font-bold text-white">
                            {benefit}
                          </span>
                          {v.isExpired ? (
                            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                              Kedaluwarsa
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                              <Clock className="h-3 w-3" />
                              {countdown}
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-bold text-[#0B2A3C]">
                          {v.namaVoucher}
                        </h3>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span>
                            Min. belanja{" "}
                            <strong className="text-[#0B2A3C]">
                              {formatRupiah(v.minimalBelanja)}
                            </strong>
                          </span>
                          <span>
                            Batas waktu: {formatTanggalIndonesia(v.tanggalBerakhir)}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {v.alreadyRedeemed ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" />
                            Sudah Di-redeem
                          </span>
                        ) : v.isExpired ? (
                          <button
                            type="button"
                            disabled
                            className="cursor-not-allowed rounded-xl bg-slate-200 px-4 py-2 text-xs font-bold text-slate-500"
                          >
                            Nonaktif
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleRedeem(v)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E6B7B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B5663] disabled:opacity-60"
                          >
                            {isBusy && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            {isBusy ? "Memproses..." : "Redeem"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Modal */}
            <div className="flex items-center justify-between border-t border-[#D4E4EC] bg-white px-5 py-3 text-xs text-slate-500">
              <span>Voucher hasil redeem dapat dipilih di Langkah 2 Checkout.</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-1.5 font-semibold text-[#0B2A3C] hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
