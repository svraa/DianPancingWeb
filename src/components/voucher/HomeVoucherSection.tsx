"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { formatRupiah, formatTanggalIndonesia, daysRemaining } from "@/lib/format";
import { formatVoucherBenefit } from "@/lib/shop";
import { RedeemVoucherButton } from "@/components/voucher/RedeemVoucherModal";

export interface HomeVoucherCardItem {
  idVoucher: string;
  kodeVoucher: string;
  namaVoucher: string;
  tipeVoucher?: string;
  jenisDiskon: string;
  nilaiDiskon: number;
  maksPotongan?: number | null;
  minimalBelanja: number;
  tanggalBerakhir: string;
  statusVoucher: string;
  isExpired: boolean;
  alreadyRedeemed: boolean;
}

export function HomeVoucherSection({
  initialVouchers,
  isLoggedIn,
}: {
  initialVouchers: HomeVoucherCardItem[];
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [vouchers, setVouchers] =
    useState<HomeVoucherCardItem[]>(initialVouchers);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleRedeem(v: HomeVoucherCardItem) {
    if (!isLoggedIn) {
      router.push("/masuk?next=%2F%23voucher-spesial");
      return;
    }

    if (v.isExpired || v.alreadyRedeemed || busyId) return;

    setToast(null);
    setBusyId(v.idVoucher);
    try {
      const res = await fetch("/api/voucher/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idVoucher: v.idVoucher }),
      });

      if (res.status === 401) {
        router.push("/masuk?next=%2F%23voucher-spesial");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "error",
          text: data.error || "Gagal me-redeem voucher.",
        });
        return;
      }

      setVouchers((prev) =>
        prev.map((item) =>
          item.idVoucher === v.idVoucher
            ? { ...item, alreadyRedeemed: true }
            : item
        )
      );
      setToast({
        type: "success",
        text:
          data.message ||
          `Voucher ${v.kodeVoucher} berhasil di-redeem dan masuk ke Voucher Saya!`,
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        text: "Koneksi bermasalah saat me-redeem voucher.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section id="voucher-spesial" aria-labelledby="voucher-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F7941D]">
            Promo Hemat Dian Pancing Solo
          </span>
          <h2
            id="voucher-heading"
            className="mt-1 text-xl font-extrabold text-[#0B2A3C] sm:text-2xl"
          >
            Voucher Spesial untuk Kamu!
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Gunakan voucher menarik dan dapatkan keuntungan lebih saat
            berbelanja.
          </p>
        </div>
        <RedeemVoucherButton
          variant="primary"
          label="Redeem Voucher"
          onRedeemed={() => router.refresh()}
        />
      </div>

      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          {toast.type === "success" && (
            <Link
              href="/profil#voucher-saya"
              className="text-xs font-bold text-[#0E6B7B] underline"
            >
              Buka Voucher Saya
            </Link>
          )}
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {vouchers.map((v) => {
          const sisaHari = daysRemaining(v.tanggalBerakhir);
          const segeraHabis = !v.isExpired && sisaHari <= 3;
          const busy = busyId === v.idVoucher;

          return (
            <article
              key={v.idVoucher}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md ${
                v.isExpired
                  ? "border-slate-200 opacity-75"
                  : "border-[#D4E4EC]"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF4F8] px-2.5 py-1 text-xs font-extrabold tracking-wide text-[#0E6B7B]">
                    <Ticket className="h-3.5 w-3.5 text-[#F7941D]" />
                    {v.kodeVoucher}
                  </span>

                  {v.isExpired ? (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-700">
                      Kedaluwarsa
                    </span>
                  ) : segeraHabis ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold text-red-600">
                      <Clock className="h-3 w-3" />
                      Sisa {Math.max(sisaHari, 0)} hari
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      {v.statusVoucher}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-base font-extrabold text-[#0B2A3C]">
                  {formatVoucherBenefit(
                    v.jenisDiskon,
                    v.nilaiDiskon,
                    v.maksPotongan,
                    v.tipeVoucher
                  )}
                </p>
                <h3 className="mt-1 text-xs font-semibold text-slate-700">
                  {v.namaVoucher}
                </h3>
              </div>

              <div className="mt-4 border-t border-dashed border-slate-200 pt-3">
                <p className="text-[11px] text-slate-500">
                  Min. belanja:{" "}
                  <strong className="text-[#0B2A3C]">
                    {formatRupiah(v.minimalBelanja)}
                  </strong>
                </p>
                <p className="text-[11px] text-slate-500">
                  Berlaku s.d. {formatTanggalIndonesia(v.tanggalBerakhir)}
                </p>

                <div className="mt-3">
                  {v.alreadyRedeemed ? (
                    <span className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Sudah Di-redeem
                    </span>
                  ) : v.isExpired ? (
                    <button
                      type="button"
                      disabled
                      className="w-full cursor-not-allowed rounded-xl bg-slate-200 py-2 text-xs font-bold text-slate-500"
                    >
                      Kedaluwarsa
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRedeem(v)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#F7941D] py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E0800E] disabled:opacity-60"
                    >
                      {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {busy ? "Memproses..." : "Redeem Voucher"}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
