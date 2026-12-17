"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Ticket,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import { formatRupiah, formatTanggalIndonesia } from "@/lib/format";
import { formatVoucherBenefit } from "@/lib/shop";

export interface AdminVoucherView {
  idVoucher: string;
  kodeVoucher: string;
  namaVoucher: string;
  tipeVoucher: string;
  jenisDiskon: string;
  nilaiDiskon: number;
  maksPotongan: number | null;
  minimalBelanja: number;
  perluRedeem: boolean;
  tanggalMulai: string;
  tanggalBerakhir: string;
  statusVoucher: string;
  redeemCount: number;
  usedInOrdersCount?: number;
}

export function AdminVoucherClient({
  initialVouchers,
}: {
  initialVouchers: AdminVoucherView[];
}) {
  const router = useRouter();
  const [vouchers, setVouchers] = useState<AdminVoucherView[]>(initialVouchers);
  const [showForm, setShowForm] = useState(false);

  const [namaVoucher, setNamaVoucher] = useState("");
  const [kodeVoucher, setKodeVoucher] = useState("");
  const [tipeVoucher, setTipeVoucher] = useState<"DISKON" | "ONGKIR">("DISKON");
  const [jenisDiskon, setJenisDiskon] = useState<
    "PERSEN" | "NOMINAL" | "GRATIS_ONGKIR"
  >("PERSEN");
  const [nilaiDiskon, setNilaiDiskon] = useState("10");
  const [maksPotongan, setMaksPotongan] = useState("");
  const [minimalBelanja, setMinimalBelanja] = useState("200000");
  const [perluRedeem, setPerluRedeem] = useState<"ya" | "tidak">("ya");
  const [tanggalMulai, setTanggalMulai] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [tanggalBerakhir, setTanggalBerakhir] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [statusVoucher, setStatusVoucher] = useState("Aktif");

  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function handleTipeChange(nextTipe: "DISKON" | "ONGKIR") {
    setTipeVoucher(nextTipe);
    if (nextTipe === "DISKON" && jenisDiskon === "GRATIS_ONGKIR") {
      setJenisDiskon("PERSEN");
    }
  }

  function handleJenisChange(
    nextJenis: "PERSEN" | "NOMINAL" | "GRATIS_ONGKIR"
  ) {
    setJenisDiskon(nextJenis);
    if (nextJenis === "GRATIS_ONGKIR") {
      setTipeVoucher("ONGKIR");
      setNilaiDiskon("0");
    }
  }

  async function handleCreateVoucher(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/voucher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaVoucher,
          kodeVoucher,
          tipeVoucher,
          jenisDiskon,
          nilaiDiskon:
            jenisDiskon === "GRATIS_ONGKIR" ? 0 : Number(nilaiDiskon),
          maksPotongan:
            jenisDiskon === "PERSEN" && maksPotongan.trim() !== ""
              ? Number(maksPotongan)
              : null,
          minimalBelanja: Number(minimalBelanja),
          perluRedeem: perluRedeem === "ya",
          tanggalMulai,
          tanggalBerakhir,
          statusVoucher,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal menambahkan voucher.",
        });
        return;
      }

      const v = data.voucher;
      setVouchers((prev) => [
        {
          idVoucher: v.idVoucher,
          kodeVoucher: v.kodeVoucher,
          namaVoucher: v.namaVoucher,
          tipeVoucher: v.tipeVoucher,
          jenisDiskon: v.jenisDiskon,
          nilaiDiskon: v.nilaiDiskon,
          maksPotongan: v.maksPotongan,
          minimalBelanja: v.minimalBelanja,
          perluRedeem: v.perluRedeem,
          tanggalMulai: v.tanggalMulai,
          tanggalBerakhir: v.tanggalBerakhir,
          statusVoucher: v.statusVoucher,
          redeemCount: v._count?.redeems ?? 0,
          usedInOrdersCount: v._count?.orderVouchers ?? 0,
        },
        ...prev,
      ]);
      setNamaVoucher("");
      setKodeVoucher("");
      setMaksPotongan("");
      setShowForm(false);
      setNotice({ type: "success", text: data.message });
      router.refresh();
    } catch {
      setNotice({ type: "error", text: "Koneksi bermasalah." });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(v: AdminVoucherView) {
    const nextStatus = v.statusVoucher === "Aktif" ? "Nonaktif" : "Aktif";
    setTogglingId(v.idVoucher);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/voucher/${v.idVoucher}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusVoucher: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal memperbarui status voucher.",
        });
        return;
      }
      setVouchers((prev) =>
        prev.map((item) =>
          item.idVoucher === v.idVoucher
            ? { ...item, statusVoucher: nextStatus }
            : item
        )
      );
      setNotice({ type: "success", text: data.message });
      router.refresh();
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2A3C]">
            Kelola Voucher ({vouchers.length})
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Buat voucher bawaan web atau voucher promo redeem (diskon &amp;
            ongkir) untuk pelanggan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNotice(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#E0800E]"
        >
          {showForm ? (
            <>
              <X className="h-4 w-4" />
              Tutup Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Tambah Voucher
            </>
          )}
        </button>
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

      {showForm && (
        <form
          onSubmit={handleCreateVoucher}
          className="space-y-4 rounded-2xl border border-[#CBE0EA] bg-white p-6 shadow-sm"
        >
          <h2 className="text-base font-extrabold text-[#0B2A3C]">
            Tambah Voucher Baru
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Nama Voucher
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={namaVoucher}
                onChange={(e) => setNamaVoucher(e.target.value)}
                placeholder="Contoh: Promo Akhir Tahun"
                className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Kode Unik Voucher
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={kodeVoucher}
                onChange={(e) => setKodeVoucher(e.target.value.toUpperCase())}
                placeholder="Contoh: MANCING20"
                className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 font-mono text-sm uppercase"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Tipe Voucher
              </label>
              <select
                value={tipeVoucher}
                onChange={(e) =>
                  handleTipeChange(e.target.value as "DISKON" | "ONGKIR")
                }
                className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3 py-2 text-sm"
              >
                <option value="DISKON">Diskon (Potongan Produk)</option>
                <option value="ONGKIR">Ongkir (Potongan / Gratis Ongkir)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Jenis Potongan
              </label>
              <select
                value={jenisDiskon}
                onChange={(e) =>
                  handleJenisChange(
                    e.target.value as "PERSEN" | "NOMINAL" | "GRATIS_ONGKIR"
                  )
                }
                className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3 py-2 text-sm"
              >
                <option value="PERSEN">PERSEN (%)</option>
                <option value="NOMINAL">NOMINAL (Rp)</option>
                <option value="GRATIS_ONGKIR">GRATIS_ONGKIR</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Nilai Diskon (
                {jenisDiskon === "PERSEN"
                  ? "%"
                  : jenisDiskon === "GRATIS_ONGKIR"
                    ? "Otomatis 0"
                    : "Rp"}
                )
              </label>
              <input
                type="number"
                required={jenisDiskon !== "GRATIS_ONGKIR"}
                disabled={jenisDiskon === "GRATIS_ONGKIR"}
                min={jenisDiskon === "GRATIS_ONGKIR" ? 0 : 1}
                value={jenisDiskon === "GRATIS_ONGKIR" ? "0" : nilaiDiskon}
                onChange={(e) => setNilaiDiskon(e.target.value)}
                className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm disabled:bg-slate-100"
              />
            </div>

            {jenisDiskon === "PERSEN" && (
              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                  Maks. Potongan (Rp, Opsional)
                </label>
                <input
                  type="number"
                  min={1000}
                  value={maksPotongan}
                  onChange={(e) => setMaksPotongan(e.target.value)}
                  placeholder="Kosongkan jika tanpa batas"
                  className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Minimal Belanja (Rp)
              </label>
              <input
                type="number"
                required
                min={0}
                value={minimalBelanja}
                onChange={(e) => setMinimalBelanja(e.target.value)}
                className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Perlu Di-redeem?
              </label>
              <select
                value={perluRedeem}
                onChange={(e) =>
                  setPerluRedeem(e.target.value as "ya" | "tidak")
                }
                className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3 py-2 text-sm"
              >
                <option value="ya">Ya (Klaim dulu di Beranda)</option>
                <option value="tidak">
                  Tidak (Voucher Bawaan Web Otomatis)
                </option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Status
              </label>
              <select
                value={statusVoucher}
                onChange={(e) => setStatusVoucher(e.target.value)}
                className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3 py-2 text-sm"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Tanggal Mulai
              </label>
              <input
                type="date"
                required
                value={tanggalMulai}
                onChange={(e) => setTanggalMulai(e.target.value)}
                className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Tanggal Berakhir
              </label>
              <input
                type="date"
                required
                value={tanggalBerakhir}
                onChange={(e) => setTanggalBerakhir(e.target.value)}
                className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#CBDCE4] px-4 py-2 text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E6B7B] px-5 py-2 text-xs font-bold text-white hover:bg-[#0B5663]"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Simpan Voucher
            </button>
          </div>
        </form>
      )}

      {/* Voucher Table */}
      <div className="overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-[#F6FAFC] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Kode &amp; Nama</th>
                <th className="px-4 py-3.5">Tipe &amp; Sifat</th>
                <th className="px-4 py-3.5">Benefit</th>
                <th className="px-4 py-3.5">Min. Belanja</th>
                <th className="px-4 py-3.5">Periode</th>
                <th className="px-4 py-3.5 text-center">Dipakai</th>
                <th className="px-4 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vouchers.map((v) => (
                <tr key={v.idVoucher}>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 text-[#F7941D]" />
                      <span className="font-mono font-extrabold text-[#0B2A3C]">
                        {v.kodeVoucher}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {v.namaVoucher}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <div className="flex flex-col gap-1">
                      <span className="w-fit rounded bg-[#0B2A3C] px-2 py-0.5 text-[10px] font-bold text-white">
                        {v.tipeVoucher}
                      </span>
                      <span
                        className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          v.perluRedeem
                            ? "bg-amber-100 text-amber-800"
                            : "bg-teal-100 text-[#0E6B7B]"
                        }`}
                      >
                        {v.perluRedeem ? "Perlu Redeem" : "Bawaan Web"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-bold text-[#0E6B7B]">
                    {formatVoucherBenefit(
                      v.jenisDiskon,
                      v.nilaiDiskon,
                      v.maksPotongan,
                      v.tipeVoucher
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#0B2A3C]">
                    {formatRupiah(v.minimalBelanja)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {formatTanggalIndonesia(v.tanggalMulai)} –{" "}
                    {formatTanggalIndonesia(v.tanggalBerakhir)}
                  </td>
                  <td className="px-4 py-3.5 text-center text-xs font-bold text-[#0B2A3C]">
                    {v.perluRedeem
                      ? `${v.redeemCount}x redeem`
                      : `${v.usedInOrdersCount ?? 0}x order`}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      disabled={togglingId === v.idVoucher}
                      onClick={() => handleToggleStatus(v)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        v.statusVoucher === "Aktif"
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                          : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                      }`}
                    >
                      {v.statusVoucher}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
