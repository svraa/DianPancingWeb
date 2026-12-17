"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2 } from "lucide-react";

export function AddToCartButton({
  idProduk,
  stok,
  qty = 1,
  custom,
  compact = false,
}: {
  idProduk: string;
  stok: number;
  qty?: number;
  custom?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd() {
    if (stok <= 0 || loading) return;
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/keranjang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idProduk,
          qty,
          ...(custom !== undefined ? { custom } : {}),
        }),
      });

      if (res.status === 401) {
        router.push(`/masuk?next=${encodeURIComponent(`/produk/${idProduk}`)}`);
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menambahkan ke keranjang.");
        return;
      }

      setAdded(true);
      router.refresh();
      setTimeout(() => setAdded(false), 1800);
    } catch {
      setError("Koneksi bermasalah.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={compact ? "" : "space-y-2"}>
      <button
        type="button"
        onClick={handleAdd}
        disabled={stok <= 0 || loading}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold text-white transition disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 ${
          added
            ? "bg-emerald-600 hover:bg-emerald-700"
            : "bg-[#0E6B7B] hover:bg-[#0B5663]"
        } ${compact ? "px-3 py-2 text-xs" : "w-full px-5 py-3 text-sm"}`}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : added ? (
          <Check className="h-4 w-4" />
        ) : (
          <ShoppingCart className="h-4 w-4" />
        )}
        {stok <= 0
          ? "Stok Habis"
          : added
            ? "Ditambahkan!"
            : compact
              ? "+ Keranjang"
              : "Tambah ke Keranjang"}
      </button>

      {error && (
        <p className="text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
