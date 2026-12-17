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
  Sparkles,
} from "lucide-react";
import { formatRupiah, formatTanggalIndonesia, daysRemaining } from "@/lib/format";
import { formatVoucherBenefit } from "@/lib/shop";
import type { VoucherItem } from "@/components/voucher/RedeemVoucherModal";

export function VoucherListClient({
  initialVouchers,
}: {
  initialVouchers: VoucherItem[];
}) {
  const router = useRouter();
  const [vouchers, setVouchers] = useState<VoucherItem[]>(initialVouchers);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleRedeem(v: VoucherItem) {
    setNotice(null);
    setBusyId(v.idVoucher);
    try {
      const res = await fetch("/api/voucher/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idVoucher: v.idVoucher }),
      });

      if (res.status === 401) {
        router.push("/masuk?next=%2Fvoucher");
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
          `Voucher ${v.kodeVoucher} berhasil di-redeem dan masuk ke Voucher Saya!`,
      });
      setVouchers((prev) =>
        prev.map((item) =>
          item.idVoucher === v.idVoucher
            ? { ...item, alreadyRedeemed: true, redeemStatus: "Belum Dipakai" }
            : item
        )
      );
      router.refresh();
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi bermasalah saat me-redeem voucher.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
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
                  className="mt-1 inline-block text-xs font-bold text-[#0E6B7B] underline"
                >
                  Lihat di Voucher Saya
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {vouchers.length === 0 ? (
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-10 text-center">
          <Ticket className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-[#0B2A3C]">
            Belum ada voucher tersedia.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vouchers.map((v) => {
            const disabled = v.isExpired || v.alreadyRedeemed;
            const daysLeft = daysRemaining(v.tanggalBerakhir);
            const busy = busyId === v.idVoucher;

            return (
              <div
                key={v.idVoucher}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs ${
                  disabled ? "border-slate-200 opacity-70" : "border-[#CBE0EA]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EAF4F8] px-2.5 py-1 text-xs font-extrabold text-[#0E6B7B]">
                      <Sparkles className="h-3.5 w-3.5 text-[#F7941D]" />
                      {v.kodeVoucher}
                    </span>

                    {v.isExpired ? (
                      <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                        Kedaluwarsa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        <Clock className="h-3 w-3" />
                        Berakhir dalam {Math.max(0, daysLeft)} hari
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-base font-extrabold text-[#0B2A3C]">
                    {formatVoucherBenefit(v.jenisDiskon, v.nilaiDiskon)}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">{v.namaVoucher}</p>
                </div>

                <div className="mt-4 border-t border-dashed border-slate-200 pt-4">
                  <p className="text-xs text-slate-500">
                    Min. belanja:{" "}
                    <strong className="text-[#0B2A3C]">
                      {formatRupiah(v.minimalBelanja)}
                    </strong>
                  </p>
                  <p className="text-xs text-slate-500">
                    Berlaku s.d. {formatTanggalIndonesia(v.tanggalBerakhir)}
                  </p>

                  <div className="mt-3">
                    {v.alreadyRedeemed ? (
                      <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Sudah Di-redeem
                      </div>
                    ) : v.isExpired ? (
                      <button
                        type="button"
                        disabled
                        className="w-full cursor-not-allowed rounded-xl bg-slate-200 py-2.5 text-xs font-bold text-slate-500"
                      >
                        Nonaktif / Kedaluwarsa
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRedeem(v)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0E6B7B] py-2.5 text-xs font-bold text-white transition hover:bg-[#0B5663] disabled:opacity-60"
                      >
                        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        {busy ? "Memproses..." : "Redeem Voucher"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
