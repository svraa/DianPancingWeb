"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Landmark,
  XCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";

export function OrderActionsClient({
  idFormOrder,
  statusPesanan,
  compact = false,
}: {
  idFormOrder: string;
  statusPesanan: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canPay = statusPesanan === "Menunggu Pembayaran";
  const canConfirmReceived = ["Dibayar", "Diproses", "Dikirim"].includes(
    statusPesanan
  );

  async function handleAction(action: "terima" | "batal") {
    setError(null);
    setLoadingAction(action);
    try {
      const res = await fetch(`/api/pesanan/${idFormOrder}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui pesanan.");
        return;
      }
      router.refresh();
    } catch {
      setError("Koneksi bermasalah.");
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {canPay && (
          <Link
            href={`/pesanan/${idFormOrder}/bayar`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7941D] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#E0800E]"
          >
            <Landmark className="h-3.5 w-3.5" />
            Bayar Sekarang
          </Link>
        )}

        {canConfirmReceived && (
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => handleAction("terima")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E6B7B] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#0B5663] disabled:opacity-60"
          >
            {loadingAction === "terima" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            Pesanan Diterima
          </button>
        )}

        {!compact && canPay && (
          <button
            type="button"
            disabled={loadingAction !== null}
            onClick={() => handleAction("batal")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
          >
            {loadingAction === "batal" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <XCircle className="h-3.5 w-3.5" />
            )}
            Batalkan Pesanan
          </button>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-red-600"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
