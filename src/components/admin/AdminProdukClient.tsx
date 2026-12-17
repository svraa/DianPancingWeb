"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Edit3,
  PackagePlus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Upload,
  Sparkles,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { KATEGORI_LIST } from "@/lib/shop";
import { ProductImage } from "@/components/produk/ProductImage";

export interface AdminProductView {
  idProduk: string;
  namaProduk: string;
  kategori: string;
  harga: number;
  stok: number;
  deskripsiProduk: string;
  gambar: string;
  detailKategori: {
    idKategori: string;
    namaKategori: string;
    deskripsiKategori: string;
    jenisAlat: string | null;
    jenisUmpan: string | null;
    statusKategori: string;
  } | null;
}

export function AdminProdukClient({
  initialProducts,
}: {
  initialProducts: AdminProductView[];
}) {
  const router = useRouter();
  const [products, setProducts] = useState<AdminProductView[]>(initialProducts);
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [stockTarget, setStockTarget] = useState<AdminProductView | null>(null);
  const [tambahStok, setTambahStok] = useState(10);

  // Form fields
  const [namaProduk, setNamaProduk] = useState("");
  const [kategori, setKategori] = useState<string>(KATEGORI_LIST[0]);
  const [harga, setHarga] = useState("150000");
  const [stok, setStok] = useState("15");
  const [deskripsiProduk, setDeskripsiProduk] = useState("");
  const [gambar, setGambar] = useState("");
  const [jenisAlat, setJenisAlat] = useState("");
  const [jenisUmpan, setJenisUmpan] = useState("");
  const [statusKategori, setStatusKategori] = useState("Aktif");

  const [uploading, setUploading] = useState(false);
  const [suggestingImg, setSuggestingImg] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function openCreateModal() {
    setNotice(null);
    setModalMode("create");
    setEditingId(null);
    setNamaProduk("");
    setKategori(KATEGORI_LIST[0]);
    setHarga("150000");
    setStok("15");
    setDeskripsiProduk("");
    setGambar("");
    setJenisAlat("");
    setJenisUmpan("");
    setStatusKategori("Aktif");
  }

  function openEditModal(p: AdminProductView) {
    setNotice(null);
    setModalMode("edit");
    setEditingId(p.idProduk);
    setNamaProduk(p.namaProduk);
    setKategori(p.kategori);
    setHarga(String(p.harga));
    setStok(String(p.stok));
    setDeskripsiProduk(p.deskripsiProduk);
    setGambar(p.gambar);
    setJenisAlat(p.detailKategori?.jenisAlat ?? "");
    setJenisUmpan(p.detailKategori?.jenisUmpan ?? "");
    setStatusKategori(p.detailKategori?.statusKategori ?? "Aktif");
  }

  async function handleUploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal mengunggah gambar.",
        });
        return;
      }
      setGambar(data.url);
    } catch {
      setNotice({ type: "error", text: "Gagal mengunggah gambar." });
    } finally {
      setUploading(false);
    }
  }

  async function handleSuggestImage() {
    setSuggestingImg(true);
    try {
      const res = await fetch("/api/admin/produk/suggest-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ namaProduk, kategori, deskripsiProduk }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setGambar(data.url);
      }
    } finally {
      setSuggestingImg(false);
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setSaving(true);

    const payload = {
      namaProduk,
      kategori,
      harga: Number(harga),
      stok: Number(stok),
      deskripsiProduk,
      gambar,
      jenisAlat,
      jenisUmpan,
      statusKategori,
    };

    try {
      const url =
        modalMode === "edit" && editingId
          ? `/api/admin/produk/${editingId}`
          : "/api/admin/produk";
      const method = modalMode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal menyimpan produk.",
        });
        return;
      }

      const saved = data.product as AdminProductView;
      if (modalMode === "edit") {
        setProducts((prev) =>
          prev.map((item) =>
            item.idProduk === saved.idProduk ? saved : item
          )
        );
      } else {
        setProducts((prev) => [...prev, saved]);
      }
      setModalMode(null);
      setNotice({ type: "success", text: data.message });
      router.refresh();
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi bermasalah saat menyimpan produk.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickAddStock(e: React.FormEvent) {
    e.preventDefault();
    if (!stockTarget) return;
    setNotice(null);
    setSaving(true);

    try {
      const res = await fetch(`/api/admin/produk/${stockTarget.idProduk}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tambahStok }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal menambah stok.",
        });
        return;
      }

      const updated = data.product as AdminProductView;
      setProducts((prev) =>
        prev.map((item) =>
          item.idProduk === updated.idProduk ? updated : item
        )
      );
      setStockTarget(null);
      setNotice({ type: "success", text: data.message });
      router.refresh();
    } catch {
      setNotice({ type: "error", text: "Gagal menambah stok." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2A3C]">
            Kelola Produk &amp; Stok ({products.length})
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Tambah produk baru, ubah detail kategori, atau tambahkan stok unit
            yang menipis.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#E0800E]"
        >
          <Plus className="h-4 w-4" />
          Tambah Produk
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

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-[#F6FAFC] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Produk</th>
                <th className="px-4 py-3.5">Kategori &amp; Detail</th>
                <th className="px-4 py-3.5 text-right">Harga</th>
                <th className="px-4 py-3.5 text-right">Stok</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.idProduk} className="hover:bg-[#F9FCFD]">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E2EFF4] bg-[#EAF4F8]">
                        <ProductImage
                          namaProduk={p.namaProduk}
                          kategori={p.kategori}
                          deskripsiProduk={p.deskripsiProduk}
                          gambar={p.gambar}
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-[#0B2A3C]">
                          {p.namaProduk}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {p.idProduk}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <span className="inline-block rounded-full bg-[#EAF4F8] px-2.5 py-0.5 font-bold text-[#0E6B7B]">
                      {p.kategori}
                    </span>
                    <p className="mt-1 text-slate-500">
                      {p.detailKategori?.jenisAlat ||
                        p.detailKategori?.jenisUmpan ||
                        "-"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold text-[#0B2A3C]">
                    {formatRupiah(p.harga)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <span
                      className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${
                        p.stok === 0
                          ? "bg-red-100 text-red-700"
                          : p.stok <= 10
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {p.stok} unit
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setNotice(null);
                          setStockTarget(p);
                          setTambahStok(10);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#EAF4F8] px-2.5 py-1.5 text-xs font-bold text-[#0E6B7B] hover:bg-[#D5EAF2]"
                      >
                        <PackagePlus className="h-3.5 w-3.5" />
                        + Stok
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#CBDCE4] px-2.5 py-1.5 text-xs font-bold text-[#0B2A3C] hover:bg-slate-50"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2A3C]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-extrabold text-[#0B2A3C]">
                {modalMode === "create"
                  ? "Tambah Produk Baru"
                  : `Edit Produk (${editingId})`}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-[#0B2A3C]"
                aria-label="Tutup modal produk"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                    Nama Produk
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={namaProduk}
                    onChange={(e) => setNamaProduk(e.target.value)}
                    className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                    Kategori
                  </label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value)}
                    className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3 py-2 text-sm"
                  >
                    {KATEGORI_LIST.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={harga}
                    onChange={(e) => setHarga(e.target.value)}
                    className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                    Stok
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stok}
                    onChange={(e) => setStok(e.target.value)}
                    className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                    Jenis Alat (Opsional)
                  </label>
                  <input
                    type="text"
                    value={jenisAlat}
                    onChange={(e) => setJenisAlat(e.target.value)}
                    placeholder="Contoh: Reel Spinning 2500"
                    className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                    Jenis Umpan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={jenisUmpan}
                    onChange={(e) => setJenisUmpan(e.target.value)}
                    placeholder="Contoh: Minnow Floating 7cm"
                    className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                    Status Kategori
                  </label>
                  <select
                    value={statusKategori}
                    onChange={(e) => setStatusKategori(e.target.value)}
                    className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3 py-2 text-sm"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                    Gambar Produk
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={gambar}
                      onChange={(e) => setGambar(e.target.value)}
                      placeholder="Kosongkan untuk otomatis sesuai produk"
                      className="min-w-[140px] flex-1 rounded-xl border border-[#CBDCE4] px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={suggestingImg}
                      onClick={handleSuggestImage}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#F7941D] px-2.5 py-2 text-xs font-bold text-[#F7941D] hover:bg-amber-50"
                      title="Otomatis pilih gambar sesuai nama & kategori"
                    >
                      {suggestingImg ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      Auto
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#0E6B7B] px-3 py-2 text-xs font-bold text-[#0E6B7B] hover:bg-[#EAF4F8]">
                      {uploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Unggah
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadImage}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                  Deskripsi Produk
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={deskripsiProduk}
                  onChange={(e) => setDeskripsiProduk(e.target.value)}
                  className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-xl border border-[#CBDCE4] px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2 text-sm font-bold text-white hover:bg-[#0B5663] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Stok Cepat */}
      {stockTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2A3C]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleQuickAddStock}
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#0B2A3C]">
                Tambah Stok: {stockTarget.namaProduk}
              </h2>
              <button
                type="button"
                onClick={() => setStockTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Stok saat ini: <strong>{stockTarget.stok} unit</strong>
            </p>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                Jumlah Tambahan Stok
              </label>
              <input
                type="number"
                required
                min={1}
                value={tambahStok}
                onChange={(e) => setTambahStok(Number(e.target.value))}
                className="w-full rounded-xl border border-[#CBDCE4] px-3.5 py-2.5 text-sm font-bold"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStockTarget(null)}
                className="rounded-xl border border-[#CBDCE4] px-4 py-2 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E6B7B] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B5663]"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Tambah Stok
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
