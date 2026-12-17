"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Minus,
  Plus,
  ShoppingCart,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";

export function ProductDetailPurchase({
  idProduk,
  namaProduk,
  stok,
}: {
  idProduk: string;
  namaProduk: string;
  stok: number;
}) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleAddToCart(e: React.FormEvent) {
    e.preventDefault();
    if (stok <= 0 || loading) return;

    setFeedback(null);
    setLoading(true);
    try {
      const res = await fetch("/api/keranjang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idProduk,
          qty,
          custom: custom.trim(),
        }),
      });

      if (res.status === 401) {
        router.push(`/masuk?next=${encodeURIComponent(`/produk/${idProduk}`)}`);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Gagal menambahkan produk ke keranjang.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: `${qty}x ${namaProduk} berhasil dimasukkan ke keranjang.`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi bermasalah. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleAddToCart} className="space-y-4">
      <div>
        <label
          htmlFor="qty-input"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
        >
          Jumlah Pembelian
        </label>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-[#CBDCE4] bg-white">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1 || stok <= 0}
              className="flex h-10 w-10 items-center justify-center text-[#0B2A3C] transition hover:bg-slate-100 disabled:opacity-40"
              aria-label="Kurangi jumlah"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="qty-input"
              type="number"
              min={1}
              max={Math.max(1, stok)}
              value={qty}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                if (!Number.isNaN(v)) {
                  setQty(Math.min(Math.max(1, v), Math.max(1, stok)));
                }
              }}
              className="w-14 border-x border-[#CBDCE4] py-2 text-center text-sm font-bold text-[#0B2A3C] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(Math.max(1, stok), q + 1))}
              disabled={qty >= stok || stok <= 0}
              className="flex h-10 w-10 items-center justify-center text-[#0B2A3C] transition hover:bg-slate-100 disabled:opacity-40"
              aria-label="Tambah jumlah"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-slate-500">
            Maksimal {stok} unit tersedia
          </span>
        </div>
      </div>

      <div>
        <label
          htmlFor="custom-note"
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
        >
          Catatan Kustom Opsional
        </label>
        <input
          id="custom-note"
          type="text"
          maxLength={200}
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Contoh: Pasang spool kanan, ukuran PE 1.5, atau request kemasan"
          className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:outline-none focus:ring-2 focus:ring-[#0E6B7B]/20"
        />
        <p className="mt-1 text-[11px] text-slate-500">
          Catatan ini akan tersimpan langsung pada detail pesanan Anda.
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "success" ? (
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="submit"
          disabled={stok <= 0 || loading}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E6B7B] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B5663] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShoppingCart className="h-4 w-4" />
          )}
          {stok <= 0
            ? "Stok Habis"
            : loading
              ? "Menambahkan..."
              : "Tambah ke Keranjang"}
        </button>

        <button
          type="button"
          onClick={() => router.push("/keranjang")}
          className="rounded-xl border border-[#0E6B7B] bg-white px-5 py-3.5 text-sm font-bold text-[#0E6B7B] transition hover:bg-[#EAF4F8]"
        >
          Lihat Keranjang
        </button>
      </div>
    </form>
  );
}
