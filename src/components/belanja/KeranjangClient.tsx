"use client";

import { useState, useEffect } from "react";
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
  const [items, setItems] = useState<CartItemView[]>(initialItems);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState<StoredVoucherSelection>({
    ongkirVoucherId: null,
    diskonVoucherId: null,
  });
  const [nowMs] = useState(() => Date.now());

  useEffect(() => {
    const t = setTimeout(() => {
      setSelection(readStoredVoucherSelection());
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const subtotal = items.reduce(
    (sum, item) => sum + item.produk.harga * item.qty,
    0
  );
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const ongkir = items.length > 0 ? ONGKIR_FLAT : 0;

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

  function reconcileSelectionWithSubtotal(nextSubtotal: number) {
    const nextSel = { ...selection };
    let changed = false;
    if (nextSel.ongkirVoucherId) {
      const ov = selectableVouchers.find(
        (v) => v.idVoucher === nextSel.ongkirVoucherId
      );
      if (!ov || nextSubtotal < ov.minimalBelanja) {
        nextSel.ongkirVoucherId = null;
        changed = true;
      }
    }
    if (nextSel.diskonVoucherId) {
      const dv = selectableVouchers.find(
        (v) => v.idVoucher === nextSel.diskonVoucherId
      );
      if (!dv || nextSubtotal < dv.minimalBelanja) {
        nextSel.diskonVoucherId = null;
        changed = true;
      }
    }
    if (changed) {
      updateVoucherSelection(nextSel);
    }
  }

  async function updateQty(item: CartItemView, nextQty: number) {
    if (nextQty < 1 || nextQty > item.produk.stok || busyId) return;
    setError(null);
    setBusyId(item.idKeranjangItem);
    try {
      const res = await fetch(`/api/keranjang/${item.idKeranjangItem}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qty: nextQty }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui jumlah.");
        return;
      }
      const nextItems = items.map((it) =>
        it.idKeranjangItem === item.idKeranjangItem
          ? { ...it, qty: nextQty }
          : it
      );
      setItems(nextItems);
      const nextSubtotal = nextItems.reduce(
        (sum, it) => sum + it.produk.harga * it.qty,
        0
      );
      reconcileSelectionWithSubtotal(nextSubtotal);
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat memperbarui keranjang.");
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(idKeranjangItem: string) {
    if (busyId) return;
    setError(null);
    setBusyId(idKeranjangItem);
    try {
      const res = await fetch(`/api/keranjang/${idKeranjangItem}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menghapus item.");
        return;
      }
      const nextItems = items.filter(
        (it) => it.idKeranjangItem !== idKeranjangItem
      );
      setItems(nextItems);
      const nextSubtotal = nextItems.reduce(
        (sum, it) => sum + it.produk.harga * it.qty,
        0
      );
      reconcileSelectionWithSubtotal(nextSubtotal);
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat menghapus item.");
    } finally {
      setBusyId(null);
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
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D4E4EC] bg-white px-5 py-4 shadow-xs">
          <div>
            <h2 className="text-base font-bold text-[#0B2A3C]">
              Daftar Produk di Keranjang ({totalQty} item)
            </h2>
            <p className="text-xs text-slate-500">
              Sesuaikan jumlah barang dan pilih hingga 2 voucher (1 ongkir + 1
              diskon) sebelum checkout
            </p>
          </div>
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
            const isBusy = busyId === item.idKeranjangItem;
            return (
              <div
                key={item.idKeranjangItem}
                className="flex flex-col gap-4 rounded-2xl border border-[#D4E4EC] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <Link
                    href={`/produk/${item.idProduk}`}
                    className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E2EFF4] bg-[#EAF4F8]"
                  >
                    <ProductImage
                      namaProduk={item.produk.namaProduk}
                      kategori={item.produk.kategori}
                      gambar={item.produk.gambar}
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>
                  <div>
                    <span className="text-[11px] font-semibold text-[#0E6B7B]">
                      {item.produk.kategori}
                    </span>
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

        {/* Panel Pilih Voucher */}
        <VoucherSelectorPanel
          vouchers={selectableVouchers}
          subtotalProduk={subtotal}
          ongkir={ongkir}
          selection={selection}
          onChange={updateVoucherSelection}
        />
      </div>

      {/* Sticky Summary */}
      <aside className="min-w-0 lg:col-span-4">
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-extrabold text-[#0B2A3C]">
            Ringkasan Belanja
          </h2>

          <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Subtotal Produk ({totalQty} pcs)</dt>
              <dd className="font-bold text-[#0B2A3C]">
                {formatRupiah(subtotal)}
              </dd>
            </div>
            <div className="flex justify-between">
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

          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-600">
              Total
            </span>
            <span className="text-xl font-extrabold text-[#0E6B7B]">
              {formatRupiah(totalEstimasi)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Pilihan voucher Anda otomatis tersimpan ke halaman Checkout.
          </p>

          <Link
            href="/checkout"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7941D] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0800E]"
          >
            Lanjut ke Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/produk"
            className="mt-2.5 block text-center text-xs font-semibold text-[#0E6B7B] hover:underline"
          >
            + Tambah Produk Lain
          </Link>
        </div>
      </aside>
    </div>
  );
}
