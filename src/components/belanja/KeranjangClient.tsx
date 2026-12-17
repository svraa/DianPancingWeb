"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  AlertCircle,
  Loader2,
  Ticket,
  ChevronRight,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import {
  ONGKIR_FLAT,
  calculateVoucherDiscount,
  type SelectableVoucherItem,
} from "@/lib/shop";
import { ProductImage } from "@/components/produk/ProductImage";
import { VoucherSelectorPanel } from "@/components/voucher/VoucherSelectorPanel";
import {
  readStoredVoucherSelection,
  writeStoredVoucherSelection,
  type StoredVoucherSelection,
} from "@/lib/voucher-selection-store";

export interface CartItemView {
  idKeranjangItem: string;
  idProduk: string;
  qty: number;
  dipilih?: boolean;
  custom: string | null;
  produk: {
    idProduk: string;
    namaProduk: string;
    kategori: string;
    harga: number;
    stok: number;
    gambar: string;
  };
}

export function KeranjangClient({
  initialItems,
  selectableVouchers,
}: {
  initialItems: CartItemView[];
  selectableVouchers: SelectableVoucherItem[];
}) {
  const router = useRouter();
  const [items, setItems] = useState<CartItemView[]>(() =>
    initialItems.map((it) => ({
      ...it,
      dipilih: it.dipilih ?? true,
    }))
  );
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});
  const [bulkBusy, setBulkBusy] = useState(false);
  const [goingCheckout, setGoingCheckout] = useState(false);
  const [voucherModalOpen, setVoucherModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState<StoredVoucherSelection>({
    ongkirVoucherId: null,
    diskonVoucherId: null,
  });
  const [nowMs] = useState(() => Date.now());
  const selectAllRef = useRef<HTMLInputElement>(null);
  const pendingRequestsRef = useRef<Set<Promise<unknown>>>(new Set());

  useEffect(() => {
    const t = setTimeout(() => {
      setSelection(readStoredVoucherSelection());
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const selectedItems = items.filter((item) => item.dipilih !== false);
  const allSelected =
    items.length > 0 && selectedItems.length === items.length;
  const someSelected = selectedItems.length > 0 && !allSelected;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  const subtotal = selectedItems.reduce(
    (sum, item) => sum + item.produk.harga * item.qty,
    0
  );
  const selectedTotalQty = selectedItems.reduce(
    (sum, item) => sum + item.qty,
    0
  );
  const ongkir = selectedItems.length > 0 ? ONGKIR_FLAT : 0;

  const selectedOngkirVoucher =
    selectableVouchers.find(
      (v) =>
        v.tipeVoucher === "ONGKIR" && v.idVoucher === selection.ongkirVoucherId
    ) ?? null;

  const selectedDiskonVoucher =
    selectableVouchers.find(
      (v) =>
        v.tipeVoucher === "DISKON" && v.idVoucher === selection.diskonVoucherId
    ) ?? null;

  const ongkirCalc = selectedOngkirVoucher
    ? calculateVoucherDiscount({
        subtotalProduk: subtotal,
        ongkir,
        tipeVoucher: selectedOngkirVoucher.tipeVoucher,
        jenisDiskon: selectedOngkirVoucher.jenisDiskon,
        nilaiDiskon: selectedOngkirVoucher.nilaiDiskon,
        maksPotongan: selectedOngkirVoucher.maksPotongan,
        minimalBelanja: selectedOngkirVoucher.minimalBelanja,
        statusVoucher: selectedOngkirVoucher.statusVoucher,
        tanggalMulai: selectedOngkirVoucher.tanggalMulai,
        tanggalBerakhir: selectedOngkirVoucher.tanggalBerakhir,
        nowMs,
      })
    : { eligible: false, discountAmount: 0 };

  const diskonCalc = selectedDiskonVoucher
    ? calculateVoucherDiscount({
        subtotalProduk: subtotal,
        ongkir,
        tipeVoucher: selectedDiskonVoucher.tipeVoucher,
        jenisDiskon: selectedDiskonVoucher.jenisDiskon,
        nilaiDiskon: selectedDiskonVoucher.nilaiDiskon,
        maksPotongan: selectedDiskonVoucher.maksPotongan,
        minimalBelanja: selectedDiskonVoucher.minimalBelanja,
        statusVoucher: selectedDiskonVoucher.statusVoucher,
        tanggalMulai: selectedDiskonVoucher.tanggalMulai,
        tanggalBerakhir: selectedDiskonVoucher.tanggalBerakhir,
        nowMs,
      })
    : { eligible: false, discountAmount: 0 };

  const diskonVoucher = diskonCalc.eligible ? diskonCalc.discountAmount : 0;
  const potonganOngkir = ongkirCalc.eligible ? ongkirCalc.discountAmount : 0;
  const totalEstimasi = Math.max(
    0,
    subtotal + ongkir - diskonVoucher - potonganOngkir
  );

  function updateVoucherSelection(next: StoredVoucherSelection) {
    setSelection(next);
    writeStoredVoucherSelection(next);
  }

  function removeVoucher(type: "ONGKIR" | "DISKON") {
    if (type === "ONGKIR") {
      updateVoucherSelection({ ...selection, ongkirVoucherId: null });
    } else {
      updateVoucherSelection({ ...selection, diskonVoucherId: null });
    }
  }

  function trackPending<T>(promise: Promise<T>): Promise<T> {
    pendingRequestsRef.current.add(promise);
    return promise.finally(() => {
      pendingRequestsRef.current.delete(promise);
    });
  }

  function setItemBusy(id: string, busy: boolean) {
    setBusyIds((prev) => {
      if (busy) return { ...prev, [id]: true };
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }

  async function updateQty(item: CartItemView, nextQty: number) {
    if (nextQty < 1 || nextQty > item.produk.stok || busyIds[item.idKeranjangItem] || bulkBusy) {
      return;
    }
    setError(null);
    setItemBusy(item.idKeranjangItem, true);
    try {
      const res = await trackPending(
        fetch(`/api/keranjang/${item.idKeranjangItem}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qty: nextQty }),
        })
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui jumlah.");
        return;
      }
      setItems((prev) =>
        prev.map((it) =>
          it.idKeranjangItem === item.idKeranjangItem
            ? { ...it, qty: nextQty }
            : it
        )
      );
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat memperbarui keranjang.");
    } finally {
      setItemBusy(item.idKeranjangItem, false);
    }
  }

  async function toggleSelectItem(item: CartItemView) {
    if (busyIds[item.idKeranjangItem] || bulkBusy) return;
    const prevChecked = item.dipilih !== false;
    const nextChecked = !prevChecked;

    setError(null);
    setItems((prev) =>
      prev.map((it) =>
        it.idKeranjangItem === item.idKeranjangItem
          ? { ...it, dipilih: nextChecked }
          : it
      )
    );

    setItemBusy(item.idKeranjangItem, true);
    try {
      const res = await trackPending(
        fetch(`/api/keranjang/${item.idKeranjangItem}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dipilih: nextChecked }),
        })
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setItems((prev) =>
          prev.map((it) =>
            it.idKeranjangItem === item.idKeranjangItem
              ? { ...it, dipilih: prevChecked }
              : it
          )
        );
        setError(data.error || "Gagal menyimpan pilihan produk.");
      }
    } catch {
      setItems((prev) =>
        prev.map((it) =>
          it.idKeranjangItem === item.idKeranjangItem
            ? { ...it, dipilih: prevChecked }
            : it
        )
      );
      setError("Koneksi bermasalah saat memperbarui pilihan produk.");
    } finally {
      setItemBusy(item.idKeranjangItem, false);
    }
  }

  async function toggleSelectAll() {
    if (bulkBusy || items.length === 0) return;
    const nextAll = !allSelected;
    const previousMap = new Map(
      items.map((it) => [it.idKeranjangItem, it.dipilih !== false])
    );

    setError(null);
    setItems((prev) => prev.map((it) => ({ ...it, dipilih: nextAll })));

    setBulkBusy(true);
    try {
      const res = await trackPending(
        fetch("/api/keranjang", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ selectAll: nextAll }),
        })
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setItems((prev) =>
          prev.map((it) => ({
            ...it,
            dipilih: previousMap.get(it.idKeranjangItem) ?? true,
          }))
        );
        setError(data.error || "Gagal memperbarui pilihan semua produk.");
      }
    } catch {
      setItems((prev) =>
        prev.map((it) => ({
          ...it,
          dipilih: previousMap.get(it.idKeranjangItem) ?? true,
        }))
      );
      setError("Koneksi bermasalah saat memperbarui pilihan semua produk.");
    } finally {
      setBulkBusy(false);
    }
  }

  async function handleProceedToCheckout() {
    if (selectedItems.length === 0) {
      setError(
        "Pilih minimal 1 produk di keranjang untuk melanjutkan ke checkout."
      );
      return;
    }
    setError(null);
    setGoingCheckout(true);
    try {
      if (pendingRequestsRef.current.size > 0) {
        await Promise.allSettled(Array.from(pendingRequestsRef.current));
      }
      router.push("/checkout");
    } finally {
      setGoingCheckout(false);
    }
  }

  async function removeItem(idKeranjangItem: string) {
    if (busyIds[idKeranjangItem] || bulkBusy) return;
    setError(null);
    setItemBusy(idKeranjangItem, true);
    try {
      const res = await trackPending(
        fetch(`/api/keranjang/${idKeranjangItem}`, {
          method: "DELETE",
        })
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal menghapus item.");
        return;
      }
      setItems((prev) =>
        prev.filter((it) => it.idKeranjangItem !== idKeranjangItem)
      );
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat menghapus item.");
    } finally {
      setItemBusy(idKeranjangItem, false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#D4E4EC] bg-white p-10 text-center shadow-sm">
        <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-4 text-xl font-extrabold text-[#0B2A3C]">
          Keranjang Belanja Masih Kosong
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          Yuk jelajahi katalog joran, reel, umpan racikan UMKM Solo, dan
          aksesoris pancing pilihan!
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/produk"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0800E]"
          >
            Mulai Belanja
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Item List + Pilih Voucher */}
      <div className="min-w-0 space-y-4 lg:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4E4EC] bg-white px-4 py-3.5 shadow-xs sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 select-none">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allSelected}
                disabled={bulkBusy || items.length === 0}
                onChange={toggleSelectAll}
                className="h-5 w-5 shrink-0 cursor-pointer rounded border-2 border-[#0E6B7B] accent-[#0E6B7B] disabled:cursor-not-allowed"
              />
              <span className="text-sm font-extrabold text-[#0B2A3C] sm:text-base">
                Pilih Semua ({selectedItems.length}/{items.length} produk)
              </span>
            </label>
          </div>
          <p className="text-xs text-slate-500">
            Centang produk yang ingin di-checkout. Produk lain tetap aman tersimpan.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-3">
          {items.map((item) => {
            const isBusy = Boolean(busyIds[item.idKeranjangItem]) || bulkBusy;
            const isChecked = item.dipilih !== false;
            return (
              <div
                key={item.idKeranjangItem}
                data-testid={`cart-item-${item.idKeranjangItem}`}
                className={`flex flex-col gap-4 rounded-2xl border p-4 shadow-xs transition sm:flex-row sm:items-center sm:justify-between ${
                  isChecked
                    ? "border-[#0E6B7B]/45 bg-white"
                    : "border-slate-200 bg-slate-50/75 opacity-85"
                }`}
              >
                <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-3.5">
                  <label
                    className="flex min-h-[44px] min-w-[32px] shrink-0 cursor-pointer items-center justify-center"
                    aria-label={`Pilih ${item.produk.namaProduk}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={isBusy}
                      onChange={() => toggleSelectItem(item)}
                      className="h-5 w-5 cursor-pointer rounded border-2 border-[#0E6B7B] accent-[#0E6B7B] disabled:cursor-not-allowed"
                    />
                  </label>
                  <Link
                    href={`/produk/${item.idProduk}`}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2EFF4] bg-[#EAF4F8] sm:w-24"
                  >
                    <ProductImage
                      namaProduk={item.produk.namaProduk}
                      kategori={item.produk.kategori}
                      gambar={item.produk.gambar}
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#0E6B7B]">
                        {item.produk.kategori}
                      </span>
                      {!isChecked && (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          Disimpan di keranjang
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/produk/${item.idProduk}`}
                      className="block text-sm font-bold text-[#0B2A3C] hover:text-[#0E6B7B] sm:text-base"
                    >
                      {item.produk.namaProduk}
                    </Link>
                    <p className="mt-1 text-sm font-extrabold text-[#0E6B7B]">
                      {formatRupiah(item.produk.harga)}
                    </p>
                    {item.custom && (
                      <p className="mt-1 rounded-lg bg-[#F4FAFC] px-2.5 py-1 text-xs text-slate-600">
                        Catatan: <span className="font-medium">{item.custom}</span>
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-slate-500">
                      Stok tersedia: {item.produk.stok} unit
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="inline-flex items-center rounded-xl border border-[#CBDCE4] bg-white">
                    <button
                      type="button"
                      disabled={item.qty <= 1 || isBusy}
                      onClick={() => updateQty(item, item.qty - 1)}
                      className="flex h-11 w-11 items-center justify-center text-[#0B2A3C] hover:bg-slate-100 disabled:opacity-40 sm:h-9 sm:w-9"
                      aria-label="Kurangi qty"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold text-[#0B2A3C]">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      disabled={item.qty >= item.produk.stok || isBusy}
                      onClick={() => updateQty(item, item.qty + 1)}
                      className="flex h-11 w-11 items-center justify-center text-[#0B2A3C] hover:bg-slate-100 disabled:opacity-40 sm:h-9 sm:w-9"
                      aria-label="Tambah qty"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">Subtotal</p>
                    <p className="text-sm font-extrabold text-[#0B2A3C]">
                      {formatRupiah(item.produk.harga * item.qty)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => removeItem(item.idKeranjangItem)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 text-red-600 transition hover:bg-red-50 disabled:opacity-50 sm:h-9 sm:w-9"
                    aria-label={`Hapus ${item.produk.namaProduk}`}
                  >
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sticky Summary */}
      <aside className="min-w-0 lg:col-span-4">
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-extrabold text-[#0B2A3C]">
            Ringkasan Belanja
          </h2>

          <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-600">
                Subtotal ({selectedItems.length} produk • {selectedTotalQty} pcs)
              </dt>
              <dd className="font-bold text-[#0B2A3C]">
                {formatRupiah(subtotal)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-600">Ongkos Kirim Flat</dt>
              <dd className="font-semibold text-[#0B2A3C]">
                {formatRupiah(ongkir)}
              </dd>
            </div>
            {diskonVoucher > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>
                  Diskon voucher ({selectedDiskonVoucher?.kodeVoucher})
                </dt>
                <dd className="font-bold">-{formatRupiah(diskonVoucher)}</dd>
              </div>
            )}
            {potonganOngkir > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>
                  Potongan ongkir ({selectedOngkirVoucher?.kodeVoucher})
                </dt>
                <dd className="font-bold">-{formatRupiah(potonganOngkir)}</dd>
              </div>
            )}
          </dl>

          {/* Baris Ringkas Pakai Voucher + Daftar Voucher Terpasang */}
          <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4">
            <button
              type="button"
              onClick={() => setVoucherModalOpen(true)}
              className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[#0E6B7B]/30 bg-[#F4FAFC] px-3.5 py-2.5 text-left transition hover:border-[#0E6B7B] hover:bg-[#EAF4F8]"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-[#0B2A3C]">
                <Ticket className="h-4 w-4 shrink-0 text-[#F7941D]" />
                Pakai Voucher
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0E6B7B]">
                {(selectedOngkirVoucher ? 1 : 0) + (selectedDiskonVoucher ? 1 : 0) > 0
                  ? `${(selectedOngkirVoucher ? 1 : 0) + (selectedDiskonVoucher ? 1 : 0)} terpasang`
                  : "Pilih promo"}
                <ChevronRight className="h-4 w-4" />
              </span>
            </button>

            {(selectedOngkirVoucher || selectedDiskonVoucher) && (
              <div className="space-y-1.5">
                {selectedOngkirVoucher && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-[#0B2A3C]">
                        {selectedOngkirVoucher.kodeVoucher}
                      </p>
                      <p
                        className={
                          ongkirCalc.eligible
                            ? "font-semibold text-emerald-700"
                            : "font-semibold text-amber-700"
                        }
                      >
                        {ongkirCalc.eligible
                          ? `Potongan ongkir -${formatRupiah(potonganOngkir)}`
                          : ongkirCalc.reason || "Belum memenuhi minimal"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeVoucher("ONGKIR")}
                      aria-label={`Lepas voucher ${selectedOngkirVoucher.kodeVoucher}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-50"
                    >
                      <X className="h-3 w-3" />
                      Lepas
                    </button>
                  </div>
                )}

                {selectedDiskonVoucher && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-[#0B2A3C]">
                        {selectedDiskonVoucher.kodeVoucher}
                      </p>
                      <p
                        className={
                          diskonCalc.eligible
                            ? "font-semibold text-emerald-700"
                            : "font-semibold text-amber-700"
                        }
                      >
                        {diskonCalc.eligible
                          ? `Diskon -${formatRupiah(diskonVoucher)}`
                          : diskonCalc.reason || "Belum memenuhi minimal"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeVoucher("DISKON")}
                      aria-label={`Lepas voucher ${selectedDiskonVoucher.kodeVoucher}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-50"
                    >
                      <X className="h-3 w-3" />
                      Lepas
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">
              Total
            </span>
            <span className="text-xl font-extrabold text-[#0E6B7B]">
              {formatRupiah(totalEstimasi)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Pilihan produk &amp; voucher Anda otomatis tersimpan ke halaman Checkout.
          </p>

          {selectedItems.length === 0 && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Pilih minimal 1 produk terlebih dahulu untuk melanjutkan ke checkout.
              </span>
            </div>
          )}

          <button
            type="button"
            disabled={goingCheckout || selectedItems.length === 0}
            onClick={handleProceedToCheckout}
            aria-disabled={selectedItems.length === 0}
            className={`mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold shadow-sm transition disabled:opacity-70 ${
              selectedItems.length === 0
                ? "cursor-not-allowed bg-slate-300 text-slate-600"
                : "bg-[#F7941D] text-white hover:bg-[#E0800E]"
            }`}
          >
            {goingCheckout && <Loader2 className="h-4 w-4 animate-spin" />}
            Lanjut ke Checkout ({selectedItems.length})
            <ArrowRight className="h-4 w-4" />
          </button>

          <Link
            href="/produk"
            className="mt-2.5 block text-center text-xs font-semibold text-[#0E6B7B] hover:underline"
          >
            + Tambah Produk Lain
          </Link>
        </div>
      </aside>

      {/* Modal / Drawer Pilih Voucher */}
      {voucherModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0B2A3C]/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Modal Pilih Voucher"
        >
          <div className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-[#D4E4EC] bg-white shadow-2xl sm:rounded-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-[#0B2A3C] px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <Ticket className="h-5 w-5 text-[#F7941D]" />
                <span className="text-base font-extrabold">
                  Voucher Belanja Kamu
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVoucherModalOpen(false)}
                aria-label="Tutup modal voucher"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6">
              <VoucherSelectorPanel
                embedded
                vouchers={selectableVouchers}
                subtotalProduk={subtotal}
                ongkir={ongkir}
                selection={selection}
                onChange={updateVoucherSelection}
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-[#F8FCFE] px-5 py-3.5">
              <div className="text-xs text-slate-600">
                Total hemat:{" "}
                <strong className="text-emerald-700">
                  {formatRupiah(diskonVoucher + potonganOngkir)}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => setVoucherModalOpen(false)}
                className="min-h-[40px] rounded-xl bg-[#0E6B7B] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#0B5663]"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
