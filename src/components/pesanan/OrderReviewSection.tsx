"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageSquarePlus,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { ProductImage } from "@/components/produk/ProductImage";

export interface OrderItemForReview {
  idProduk: string;
  qty: number;
  subtotal: number;
  custom: string | null;
  produk: {
    idProduk: string;
    namaProduk: string;
    kategori: string;
    deskripsiProduk?: string;
    gambar: string;
  };
  existingReview: {
    idFormReview: string;
    rating: number;
    foto: string | null;
    deskripsi: string;
  } | null;
}

export function OrderReviewSection({
  idFormOrder,
  statusPesanan,
  items,
}: {
  idFormOrder: string;
  statusPesanan: string;
  items: OrderItemForReview[];
}) {
  const router = useRouter();
  const [openProductId, setOpenProductId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [deskripsi, setDeskripsi] = useState("");
  const [fotoUrl, setFotoUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isDelivered = statusPesanan === "Diterima";

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah foto ulasan.");
        return;
      }
      setFotoUrl(data.url);
    } catch {
      setError("Gagal mengunggah foto ulasan.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmitReview(e: React.FormEvent, idProduk: string) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idFormOrder,
          idProduk,
          rating,
          deskripsi,
          foto: fotoUrl || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim ulasan.");
        setSubmitting(false);
        return;
      }

      setSuccess(data.message || "Ulasan berhasil disimpan!");
      setOpenProductId(null);
      setDeskripsi("");
      setFotoUrl("");
      setRating(5);
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat mengirim ulasan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      {!isDelivered && (
        <div className="rounded-xl border border-slate-200 bg-[#F8FCFE] px-4 py-3 text-xs text-slate-600">
          Tombol <strong>Add Review</strong> akan tersedia setelah pesanan
          berstatus <strong>Diterima</strong>.
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => {
          const isOpen = openProductId === item.idProduk;

          return (
            <div
              key={item.idProduk}
              className="rounded-2xl border border-[#DCEAF0] bg-white p-4"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3.5">
                  <Link
                    href={`/produk/${item.idProduk}`}
                    className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2EFF4] bg-[#EAF4F8]"
                  >
                    <ProductImage
                      namaProduk={item.produk.namaProduk}
                      kategori={item.produk.kategori}
                      deskripsiProduk={item.produk.deskripsiProduk}
                      gambar={item.produk.gambar}
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>
                  <div>
                    <Link
                      href={`/produk/${item.idProduk}`}
                      className="text-sm font-bold text-[#0B2A3C] hover:text-[#0E6B7B]"
                    >
                      {item.produk.namaProduk}
                    </Link>
                    <p className="text-xs text-slate-500">
                      Qty: {item.qty} • Subtotal: {formatRupiah(item.subtotal)}
                    </p>
                    {item.custom && (
                      <p className="mt-0.5 text-xs text-slate-600">
                        Catatan kustom: <strong>{item.custom}</strong>
                      </p>
                    )}
                  </div>
                </div>

                {item.existingReview ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800">
                    <div className="flex items-center gap-1 font-bold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Sudah Diulas ({item.existingReview.rating}/5)
                    </div>
                  </div>
                ) : isDelivered ? (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setSuccess(null);
                      setOpenProductId(isOpen ? null : item.idProduk);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7941D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#E0800E]"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    {isOpen ? "Tutup Form" : "Add Review"}
                  </button>
                ) : null}
              </div>

              {item.existingReview && (
                <div className="mt-3 rounded-xl bg-[#F6FAFC] p-3 text-xs text-slate-700">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= item.existingReview!.rating
                            ? "fill-[#F7941D] text-[#F7941D]"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5">{item.existingReview.deskripsi}</p>
                </div>
              )}

              {isOpen && isDelivered && !item.existingReview && (
                <form
                  onSubmit={(e) => handleSubmitReview(e, item.idProduk)}
                  className="mt-4 space-y-3 border-t border-slate-100 pt-4"
                >
                  {error && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div>
                    <span className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                      Rating Produk (1–5 Bintang)
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="rounded-lg p-1 hover:bg-amber-50"
                          aria-label={`Pilih rating ${s} bintang`}
                        >
                          <Star
                            className={`h-6 w-6 ${
                              s <= rating
                                ? "fill-[#F7941D] text-[#F7941D]"
                                : "text-slate-300"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-xs font-semibold text-slate-600">
                        {rating} / 5
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`desc-${item.idProduk}`}
                      className="mb-1 block text-xs font-bold text-[#0B2A3C]"
                    >
                      Deskripsi Ulasan
                    </label>
                    <textarea
                      id={`desc-${item.idProduk}`}
                      rows={3}
                      required
                      minLength={5}
                      value={deskripsi}
                      onChange={(e) => setDeskripsi(e.target.value)}
                      placeholder="Ceritakan pengalaman memakai alat atau umpan ini di spot mancing Anda..."
                      className="w-full rounded-xl border border-[#CBDCE4] px-3 py-2 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#0B2A3C]">
                      Foto Produk (Opsional)
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2 text-xs font-semibold text-[#0B2A3C] hover:bg-slate-100">
                        {uploading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5 text-[#0E6B7B]" />
                        )}
                        {uploading ? "Mengunggah..." : "Pilih Gambar"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      {fotoUrl && (
                        <span className="text-xs font-medium text-emerald-700">
                          Foto siap dilampirkan
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenProductId(null)}
                      className="rounded-xl border border-[#CBDCE4] px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || uploading}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E6B7B] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B5663] disabled:opacity-60"
                    >
                      {submitting && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      Kirim Ulasan
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
