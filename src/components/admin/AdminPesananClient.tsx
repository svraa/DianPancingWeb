"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  ClipboardList,
} from "lucide-react";
import { formatRupiah, formatWaktuIndonesia } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/shop";

export interface AdminOrderView {
  idFormOrder: string;
  tanggalPemesanan: string;
  totalBayar: number;
  statusPesanan: string;
  virtualAccount: string;
  alamatPengiriman: string;
  pelanggan: {
    namaLengkap: string;
    email: string;
  };
  details: Array<{
    idProduk: string;
    qty: number;
    custom: string | null;
    produk: { namaProduk: string };
  }>;
  orderVouchers: Array<{
    voucher: { kodeVoucher: string };
  }>;
}

export function AdminPesananClient({
  initialOrders,
}: {
  initialOrders: AdminOrderView[];
}) {
  const router = useRouter();
  const [orders, setOrders] = useState<AdminOrderView[]>(initialOrders);
  const [filterStatus, setFilterStatus] = useState<string>("SEMUA");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const visibleOrders =
    filterStatus === "SEMUA"
      ? orders
      : orders.filter((o) => o.statusPesanan === filterStatus);

  async function handleStatusChange(idFormOrder: string, nextStatus: string) {
    setNotice(null);
    setSavingId(idFormOrder);
    try {
      const res = await fetch(`/api/admin/pesanan/${idFormOrder}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusPesanan: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal mengubah status pesanan.",
        });
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.idFormOrder === idFormOrder
            ? { ...o, statusPesanan: nextStatus }
            : o
        )
      );
      setNotice({ type: "success", text: data.message });
      router.refresh();
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi bermasalah saat mengubah status pesanan.",
      });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2A3C]">
            Kelola Pesanan ({orders.length})
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Perbarui status pesanan pelanggan mulai dari Diproses, Dikirim,
            Diterima, hingga Dibatalkan.
          </p>
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          aria-label="Filter status pesanan"
          className="rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm font-semibold text-[#0B2A3C]"
        >
          <option value="SEMUA">Semua Status</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-10 text-center">
          <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-bold text-[#0B2A3C]">
            Tidak ada pesanan dengan status ini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((ord) => {
            const busy = savingId === ord.idFormOrder;
            return (
              <div
                key={ord.idFormOrder}
                className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-extrabold text-[#0B2A3C]">
                        {ord.idFormOrder}
                      </span>
                      <span className="rounded-full bg-[#EAF4F8] px-3 py-0.5 text-xs font-bold text-[#0E6B7B]">
                        {ord.statusPesanan}
                      </span>
                      {ord.orderVouchers.length > 0 && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          Voucher:{" "}
                          {ord.orderVouchers
                            .map((ov) => ov.voucher.kodeVoucher)
                            .join(", ")}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Pelanggan: <strong>{ord.pelanggan.namaLengkap}</strong> (
                      {ord.pelanggan.email}) •{" "}
                      {formatWaktuIndonesia(ord.tanggalPemesanan)} WIB
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-[#0E6B7B]">
                      {formatRupiah(ord.totalBayar)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div className="space-y-1 text-xs text-slate-600">
                    {ord.details.map((d) => (
                      <p key={d.idProduk}>
                        <strong className="text-[#0B2A3C]">
                          {d.produk.namaProduk}
                        </strong>{" "}
                        x{d.qty}
                        {d.custom ? ` • Kustom: "${d.custom}"` : ""}
                      </p>
                    ))}
                    <p className="pt-1 text-[11px] text-slate-500">
                      Alamat: {ord.alamatPengiriman} • VA:{" "}
                      <span className="font-mono">{ord.virtualAccount}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {busy && (
                      <Loader2 className="h-4 w-4 animate-spin text-[#0E6B7B]" />
                    )}
                    <label
                      htmlFor={`status-${ord.idFormOrder}`}
                      className="text-xs font-bold text-slate-600"
                    >
                      Ubah Status:
                    </label>
                    <select
                      id={`status-${ord.idFormOrder}`}
                      disabled={busy}
                      value={ord.statusPesanan}
                      onChange={(e) =>
                        handleStatusChange(ord.idFormOrder, e.target.value)
                      }
                      className="rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3 py-2 text-xs font-bold text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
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
