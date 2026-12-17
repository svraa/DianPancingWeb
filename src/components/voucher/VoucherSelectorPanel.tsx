"use client";

import { useState } from "react";
import { Ticket, Truck, Percent, CheckCircle2, Info, X } from "lucide-react";
import { formatRupiah, formatTanggalIndonesia } from "@/lib/format";
import {
  calculateVoucherDiscount,
  formatVoucherBenefit,
  type SelectableVoucherItem,
} from "@/lib/shop";
import type { StoredVoucherSelection } from "@/lib/voucher-selection-store";

export function VoucherSelectorPanel({
  vouchers,
  subtotalProduk,
  ongkir,
  selection,
  onChange,
  embedded = false,
}: {
  vouchers: SelectableVoucherItem[];
  subtotalProduk: number;
  ongkir: number;
  selection: StoredVoucherSelection;
  onChange: (next: StoredVoucherSelection) => void;
  embedded?: boolean;
}) {
  const [nowMs] = useState(() => Date.now());

  const ongkirVouchers = vouchers.filter((v) => v.tipeVoucher === "ONGKIR");
  const diskonVouchers = vouchers.filter((v) => v.tipeVoucher === "DISKON");

  function handleToggle(v: SelectableVoucherItem, eligible: boolean) {
    if (!eligible) return;
    if (v.tipeVoucher === "ONGKIR") {
      onChange({
        ...selection,
        ongkirVoucherId:
          selection.ongkirVoucherId === v.idVoucher ? null : v.idVoucher,
      });
    } else {
      onChange({
        ...selection,
        diskonVoucherId:
          selection.diskonVoucherId === v.idVoucher ? null : v.idVoucher,
      });
    }
  }

  function renderGroup(
    title: string,
    icon: React.ReactNode,
    list: SelectableVoucherItem[],
    selectedId: string | null
  ) {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#0B2A3C]">
            {icon}
            {title}
          </h3>
          {selectedId && (
            <button
              type="button"
              onClick={() =>
                onChange(
                  title.includes("Ongkir")
                    ? { ...selection, ongkirVoucherId: null }
                    : { ...selection, diskonVoucherId: null }
                )
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
            >
              <X className="h-3 w-3" />
              Batalkan Pilihan
            </button>
          )}
        </div>

        {list.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBDCE4] bg-[#F8FCFE] p-4 text-xs text-slate-500">
            Belum ada voucher pada kelompok ini. Klaim voucher promo di halaman
            Beranda bila tersedia.
          </div>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {list.map((v) => {
              const calc = calculateVoucherDiscount({
                subtotalProduk,
                ongkir,
                tipeVoucher: v.tipeVoucher,
                jenisDiskon: v.jenisDiskon,
                nilaiDiskon: v.nilaiDiskon,
                maksPotongan: v.maksPotongan,
                minimalBelanja: v.minimalBelanja,
                statusVoucher: v.statusVoucher,
                tanggalMulai: v.tanggalMulai,
                tanggalBerakhir: v.tanggalBerakhir,
                nowMs,
              });
              const isSelected = selectedId === v.idVoucher && calc.eligible;

              return (
                <button
                  key={v.idVoucher}
                  type="button"
                  disabled={!calc.eligible}
                  onClick={() => handleToggle(v, calc.eligible)}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                    !calc.eligible
                      ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-65"
                      : isSelected
                        ? "border-[#0E6B7B] bg-[#EAF4F8] ring-2 ring-[#0E6B7B]/25"
                        : "border-[#D4E4EC] bg-white hover:border-[#0E6B7B]"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#0B2A3C] px-2 py-0.5 text-[10px] font-bold text-white">
                          <Ticket className="h-2.5 w-2.5 text-[#F7941D]" />
                          {v.kodeVoucher}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            v.perluRedeem
                              ? "bg-amber-100 text-amber-800"
                              : "bg-teal-100 text-[#0E6B7B]"
                          }`}
                        >
                          {v.perluRedeem ? "Hasil Redeem" : "Bawaan"}
                        </span>
                      </div>

                      {isSelected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          <CheckCircle2 className="h-3 w-3" />
                          Dipilih
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm font-extrabold text-[#0E6B7B]">
                      {formatVoucherBenefit(
                        v.jenisDiskon,
                        v.nilaiDiskon,
                        v.maksPotongan,
                        v.tipeVoucher
                      )}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#0B2A3C]">
                      {v.namaVoucher}
                    </p>
                  </div>

                  <div className="mt-2.5 space-y-0.5 border-t border-dashed border-slate-200 pt-2 text-[11px] text-slate-500">
                    <p>
                      Min. belanja:{" "}
                      {v.minimalBelanja > 0
                        ? formatRupiah(v.minimalBelanja)
                        : "Tanpa minimal"}
                    </p>
                    <p>
                      Berlaku s.d. {formatTanggalIndonesia(v.tanggalBerakhir)}
                    </p>
                    {!calc.eligible ? (
                      <p className="pt-0.5 font-bold text-rose-600">
                        {calc.reason}
                      </p>
                    ) : (
                      <p className="pt-0.5 font-bold text-emerald-700">
                        Hemat {formatRupiah(calc.discountAmount)}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={
        embedded
          ? "space-y-5"
          : "space-y-5 rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-sm sm:p-6"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#0B2A3C]">
            Pilih Voucher
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Gabungkan voucher bawaan dan voucher hasil redeem milik Anda.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4E5] px-3 py-1 text-xs font-bold text-[#C96B00]">
          <Info className="h-3.5 w-3.5" />
          Maks. 2 voucher: 1 ongkir + 1 diskon
        </span>
      </div>

      {renderGroup(
        "Voucher Gratis Ongkir",
        <Truck className="h-4 w-4 text-[#0E6B7B]" />,
        ongkirVouchers,
        selection.ongkirVoucherId
      )}

      <div className="border-t border-slate-100 pt-4">
        {renderGroup(
          "Voucher Diskon",
          <Percent className="h-4 w-4 text-[#F7941D]" />,
          diskonVouchers,
          selection.diskonVoucherId
        )}
      </div>
    </div>
  );
}
