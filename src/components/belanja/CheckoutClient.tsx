"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ShoppingCart,
  Ticket,
  MapPin,
  Landmark,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Loader2,
  Minus,
  Plus,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import {
  ONGKIR_FLAT,
  calculateAffiliateBuyerDiscount,
  calculateVoucherDiscount,
  formatVoucherBenefit,
  type SelectableVoucherItem,
} from "@/lib/shop";
import { AFFILIATE_BUYER_DISCOUNT_PERCENT } from "@/lib/affiliate-config";
import { ProductImage } from "@/components/produk/ProductImage";
import { VoucherSelectorPanel } from "@/components/voucher/VoucherSelectorPanel";
import {
  clearStoredVoucherSelection,
  readStoredVoucherSelection,
  writeStoredVoucherSelection,
  type StoredVoucherSelection,
} from "@/lib/voucher-selection-store";
import type { CartItemView } from "@/components/belanja/KeranjangClient";

export function CheckoutClient({
  initialCart,
  hasUnselectedCartItems = false,
  selectableVouchers,
  customerName,
  customerPhone,
  affiliateMap = {},
}: {
  initialCart: CartItemView[];
  hasUnselectedCartItems?: boolean;
  selectableVouchers: SelectableVoucherItem[];
  customerName: string;
  customerPhone: string;
  affiliateMap?: Record<string, string>;
}) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [cart, setCart] = useState<CartItemView[]>(initialCart);
  const [selection, setSelection] = useState<StoredVoucherSelection>({
    ongkirVoucherId: null,
    diskonVoucherId: null,
  });
  const [alamat, setAlamat] = useState("");
  const [busyQtyId, setBusyQtyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nowMs] = useState(() => Date.now());

  useEffect(() => {
    const t = setTimeout(() => {
      setSelection(readStoredVoucherSelection());
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const subtotalProduk = cart.reduce(
    (sum, item) => sum + item.produk.harga * item.qty,
    0
  );
  const ongkir = cart.length > 0 ? ONGKIR_FLAT : 0;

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
        subtotalProduk,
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
        subtotalProduk,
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

  const affCalc = calculateAffiliateBuyerDiscount(
    cart.map((c) => ({
      idProduk: c.idProduk,
      harga: c.produk.harga,
      qty: c.qty,
    })),
    affiliateMap
  );

  const effectiveOngkir = Math.max(0, ongkir - potonganOngkir);
  const effectiveSubtotal = Math.max(
    0,
    subtotalProduk - diskonVoucher - affCalc.discountAmount
  );
  const totalBayar = Math.max(0, effectiveSubtotal + effectiveOngkir);

  function updateVoucherSelection(next: StoredVoucherSelection) {
    setSelection(next);
    writeStoredVoucherSelection(next);
  }

  async function updateCartQty(item: CartItemView, nextQty: number) {
    if (nextQty < 1 || nextQty > item.produk.stok || busyQtyId) return;
    setError(null);
    setBusyQtyId(item.idKeranjangItem);
    try {
      const res = await fetch(`/api/keranjang/${item.idKeranjangItem}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qty: nextQty }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengubah jumlah barang.");
        return;
      }
      const nextCart = cart.map((it) =>
        it.idKeranjangItem === item.idKeranjangItem
          ? { ...it, qty: nextQty }
          : it
      );
      setCart(nextCart);
      const nextSubtotal = nextCart.reduce(
        (s, i) => s + i.produk.harga * i.qty,
        0
      );
      const nextSel = { ...selection };
      let changed = false;
      if (selectedOngkirVoucher && nextSubtotal < selectedOngkirVoucher.minimalBelanja) {
        nextSel.ongkirVoucherId = null;
        changed = true;
      }
      if (selectedDiskonVoucher && nextSubtotal < selectedDiskonVoucher.minimalBelanja) {
        nextSel.diskonVoucherId = null;
        changed = true;
      }
      if (changed) updateVoucherSelection(nextSel);
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat memperbarui jumlah.");
    } finally {
      setBusyQtyId(null);
    }
  }

  function goToStep(target: 1 | 2 | 3) {
    setError(null);
    if (target === 3 && alamat.trim().length < 10) {
      setError("Alamat pengiriman wajib diisi lengkap (minimal 10 karakter).");
      return;
    }
    if (target === 3 && selectedOngkirVoucher && !ongkirCalc.eligible) {
      setError(
        `Voucher ongkir ${selectedOngkirVoucher.kodeVoucher}: ${ongkirCalc.reason}`
      );
      return;
    }
    if (target === 3 && selectedDiskonVoucher && !diskonCalc.eligible) {
      setError(
        `Voucher diskon ${selectedDiskonVoucher.kodeVoucher}: ${diskonCalc.reason}`
      );
      return;
    }
    setStep(target);
  }

  async function handleSubmitOrder() {
    if (alamat.trim().length < 10) {
      setStep(2);
      setError("Alamat pengiriman wajib diisi lengkap (minimal 10 karakter).");
      return;
    }

    const selectedVouchersPayload: Array<{
      idVoucher: string;
      idFormRedeem: string | null;
    }> = [];

    if (selectedOngkirVoucher && ongkirCalc.eligible) {
      selectedVouchersPayload.push({
        idVoucher: selectedOngkirVoucher.idVoucher,
        idFormRedeem: selectedOngkirVoucher.idFormRedeem,
      });
    }
    if (selectedDiskonVoucher && diskonCalc.eligible) {
      selectedVouchersPayload.push({
        idVoucher: selectedDiskonVoucher.idVoucher,
        idFormRedeem: selectedDiskonVoucher.idFormRedeem,
      });
    }

    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/pesanan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alamatPengiriman: alamat.trim(),
          selectedVouchers: selectedVouchersPayload,
          selectedCartItemIds: cart.map((item) => item.idKeranjangItem),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat pesanan.");
        setSubmitting(false);
        return;
      }

      clearStoredVoucherSelection();
      router.push(`/pesanan/${data.order.idFormOrder}/bayar`);
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat mengirim pesanan.");
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="rounded-2xl border border-[#D4E4EC] bg-white p-10 text-center shadow-sm">
        <ShoppingCart className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-4 text-xl font-extrabold text-[#0B2A3C]">
          {hasUnselectedCartItems
            ? "Belum Ada Produk yang Dipilih untuk Checkout"
            : "Tidak Ada Barang untuk Checkout"}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          {hasUnselectedCartItems
            ? "Centang minimal satu produk di halaman Keranjang Belanja sebelum melanjutkan ke checkout."
            : "Tambahkan produk pancing ke keranjang terlebih dahulu sebelum melakukan checkout."}
        </p>
        <Link
          href={hasUnselectedCartItems ? "/keranjang" : "/produk"}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-6 py-3 text-sm font-bold text-white hover:bg-[#E0800E]"
        >
          {hasUnselectedCartItems
            ? "Kembali ke Keranjang"
            : "Ke Katalog Produk"}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1 as const, label: "1. Keranjang", icon: ShoppingCart },
    { num: 2 as const, label: "2. Voucher & Alamat", icon: MapPin },
    { num: 3 as const, label: "3. Pembayaran VA", icon: Landmark },
  ];

  const activeAppliedList = [
    selectedOngkirVoucher && ongkirCalc.eligible
      ? { voucher: selectedOngkirVoucher, amount: potonganOngkir }
      : null,
    selectedDiskonVoucher && diskonCalc.eligible
      ? { voucher: selectedDiskonVoucher, amount: diskonVoucher }
      : null,
  ].filter(Boolean) as Array<{
    voucher: SelectableVoucherItem;
    amount: number;
  }>;

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#D4E4EC] bg-white p-3.5 shadow-xs sm:grid-cols-3 sm:gap-3 sm:p-4">
        {stepsMeta.map((s) => {
          const Icon = s.icon;
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num <= step) setStep(s.num);
              }}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
                active
                  ? "bg-[#0E6B7B] text-white shadow-xs"
                  : done
                    ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "bg-[#F4FAFC] text-slate-500"
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  active
                    ? "bg-white/20 text-white"
                    : done
                      ? "bg-emerald-600 text-white"
                      : "bg-white text-slate-400"
                }`}
              >
                {done ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span className="text-sm font-bold">{s.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Collapsible Ringkasan Pesanan on Mobile / Tablet (< 1024px) */}
      <div className="rounded-2xl border border-[#D4E4EC] bg-white shadow-xs lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((v) => !v)}
          className="flex min-h-[48px] w-full items-center justify-between gap-2 px-4 py-3 text-left"
          aria-expanded={mobileSummaryOpen}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
              Ringkasan Pesanan ({cart.length} produk)
            </p>
            <p className="text-base font-extrabold text-[#0B2A3C]">
              Total: {formatRupiah(totalBayar)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#EAF4F8] px-3 py-1.5 text-xs font-bold text-[#0E6B7B]">
            {mobileSummaryOpen ? "Tutup" : "Detail"}
            {mobileSummaryOpen ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {mobileSummaryOpen && (
          <div className="space-y-2 border-t border-slate-100 px-4 py-3 text-xs">
            {cart.map((item) => (
              <div key={item.idKeranjangItem} className="flex justify-between gap-2">
                <span className="text-slate-700">
                  {item.produk.namaProduk} x{item.qty}
                </span>
                <span className="shrink-0 font-bold text-[#0B2A3C]">
                  {formatRupiah(item.produk.harga * item.qty)}
                </span>
              </div>
            ))}
            <div className="space-y-1 border-t border-dashed border-slate-200 pt-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold">{formatRupiah(subtotalProduk)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Ongkos Kirim</span>
                <span className="font-semibold">{formatRupiah(ongkir)}</span>
              </div>
              {diskonVoucher > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Diskon voucher</span>
                  <span className="font-bold">-{formatRupiah(diskonVoucher)}</span>
                </div>
              )}
              {potonganOngkir > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Potongan ongkir</span>
                  <span className="font-bold">-{formatRupiah(potonganOngkir)}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main Grid + Sticky Right Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* STEP 1: KERANJANG */}
          {step === 1 && (
            <div className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-[#0B2A3C]">
                Langkah 1: Tinjau Keranjang Belanja
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Pastikan jumlah dan catatan kustom produk sudah sesuai.
              </p>

              <div className="mt-5 divide-y divide-slate-100">
                {cart.map((item) => {
                  const busy = busyQtyId === item.idKeranjangItem;
                  return (
                    <div
                      key={item.idKeranjangItem}
                      className="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2EFF4] bg-[#EAF4F8]">
                          <ProductImage
                            namaProduk={item.produk.namaProduk}
                            kategori={item.produk.kategori}
                            gambar={item.produk.gambar}
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#0B2A3C]">
                            {item.produk.namaProduk}
                          </p>
                          <p className="text-xs font-semibold text-[#0E6B7B]">
                            {formatRupiah(item.produk.harga)} / unit
                          </p>
                          {item.custom && (
                            <p className="mt-1 text-xs text-slate-600">
                              Catatan kustom:{" "}
                              <span className="font-medium">{item.custom}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="inline-flex items-center rounded-xl border border-[#CBDCE4]">
                          <button
                            type="button"
                            disabled={item.qty <= 1 || busy}
                            onClick={() => updateCartQty(item, item.qty - 1)}
                            className="flex h-8 w-8 items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                            aria-label="Kurangi jumlah"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-9 text-center text-sm font-bold">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            disabled={item.qty >= item.produk.stok || busy}
                            onClick={() => updateCartQty(item, item.qty + 1)}
                            className="flex h-8 w-8 items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                            aria-label="Tambah jumlah"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="min-w-[100px] text-right text-sm font-extrabold text-[#0B2A3C]">
                          {formatRupiah(item.produk.harga * item.qty)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex justify-between border-t border-slate-100 pt-5">
                <Link
                  href="/keranjang"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCE4] px-4 py-2.5 text-sm font-semibold text-[#0B2A3C] hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Ubah di Keranjang
                </Link>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B5663]"
                >
                  Lanjut: Voucher &amp; Alamat
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: VOUCHER + ALAMAT PENGIRIMAN */}
          {step === 2 && (
            <div className="space-y-6">
              <VoucherSelectorPanel
                vouchers={selectableVouchers}
                subtotalProduk={subtotalProduk}
                ongkir={ongkir}
                selection={selection}
                onChange={updateVoucherSelection}
              />

              {/* Shipping Address Section */}
              <div className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm">
                <h2 className="text-lg font-extrabold text-[#0B2A3C]">
                  Alamat Pengiriman
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Pengiriman langsung dari toko Dian Pancing Solo dengan tarif
                  ongkir flat {formatRupiah(ONGKIR_FLAT)}.
                </p>

                <div className="mt-4 grid gap-3 rounded-xl bg-[#F4FAFC] p-3.5 text-xs text-slate-600 sm:grid-cols-2">
                  <div>
                    <span className="text-slate-500">Penerima:</span>{" "}
                    <strong className="text-[#0B2A3C]">{customerName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Nomor Telepon:</span>{" "}
                    <strong className="text-[#0B2A3C]">{customerPhone}</strong>
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="alamat-pengiriman"
                    className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
                  >
                    Alamat Lengkap Tujuan
                  </label>
                  <textarea
                    id="alamat-pengiriman"
                    rows={3}
                    required
                    value={alamat}
                    onChange={(e) => setAlamat(e.target.value)}
                    placeholder="Contoh: Jl. Slamet Riyadi No. 120, Kel. Kemlayan, Kec. Serengan, Kota Surakarta, Jawa Tengah 57151"
                    className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:outline-none focus:ring-2 focus:ring-[#0E6B7B]/20"
                  />
                </div>

                <div className="mt-6 flex justify-between border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCE4] px-4 py-2.5 text-sm font-semibold text-[#0B2A3C] hover:bg-slate-50"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B5663]"
                  >
                    Lanjut: Pembayaran VA
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: VIRTUAL ACCOUNT PAYMENT CONFIRMATION */}
          {step === 3 && (
            <div className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-[#0B2A3C]">
                Langkah 3: Pembayaran Virtual Account
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Periksa kembali alamat pengiriman, voucher terpilih, dan total
                pembayaran sebelum membuat nomor Virtual Account.
              </p>

              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-[#DCEAF0] bg-[#F6FAFC] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
                    Tujuan Pengiriman
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#0B2A3C]">
                    {customerName} ({customerPhone})
                  </p>
                  <p className="mt-0.5 text-sm text-slate-700">{alamat}</p>
                </div>

                <div className="rounded-xl border border-[#DCEAF0] bg-[#F6FAFC] p-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B2A3C] text-[#F7941D]">
                      <Landmark className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0B2A3C]">
                        Virtual Account (Simulasi Pembayaran)
                      </p>
                      <p className="text-xs text-slate-600">
                        Nomor Virtual Account unik dibuat otomatis dengan batas
                        waktu pembayaran 24 jam.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#D4E4EC] bg-[#F8FCFE] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-[#0B2A3C]">
                      Voucher Dipakai ({activeAppliedList.length}/2)
                    </p>
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="text-xs font-bold text-[#0E6B7B] hover:underline"
                    >
                      Ubah Voucher
                    </button>
                  </div>

                  {activeAppliedList.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">
                      Tidak ada voucher yang dipakai pada pesanan ini.
                    </p>
                  ) : (
                    <div className="mt-2.5 space-y-2">
                      {activeAppliedList.map(({ voucher, amount }) => (
                        <div
                          key={voucher.idVoucher}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
                        >
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded bg-[#0B2A3C] px-2 py-0.5 text-[10px] font-bold text-white">
                              <Ticket className="h-2.5 w-2.5 text-[#F7941D]" />
                              {voucher.kodeVoucher}
                            </span>
                            <span className="font-semibold">
                              {voucher.namaVoucher} (
                              {formatVoucherBenefit(
                                voucher.jenisDiskon,
                                voucher.nilaiDiskon,
                                voucher.maksPotongan,
                                voucher.tipeVoucher
                              )}
                              )
                            </span>
                          </div>
                          <span className="font-extrabold">
                            -{formatRupiah(amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCE4] px-4 py-2.5 text-sm font-semibold text-[#0B2A3C] hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitOrder}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0800E] disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Landmark className="h-4 w-4" />
                  )}
                  {submitting
                    ? "Membuat Pesanan..."
                    : "Buat Pesanan & Bayar Virtual Account"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Right Summary on Desktop, Bottom Block on <1024px */}
        <aside className="min-w-0 lg:col-span-4">
          <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-extrabold text-[#0B2A3C]">
              Ringkasan Pesanan
            </h2>

            <div className="mt-4 max-h-56 space-y-2.5 overflow-y-auto border-b border-slate-100 pb-4 pr-1 text-xs">
              {cart.map((item) => (
                <div
                  key={item.idKeranjangItem}
                  className="flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-[#0B2A3C]">
                      {item.produk.namaProduk}{" "}
                      <span className="text-slate-500">x{item.qty}</span>
                    </p>
                    {item.custom && (
                      <p className="text-[11px] text-slate-500">
                        Kustom: {item.custom}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-bold text-[#0B2A3C]">
                    {formatRupiah(item.produk.harga * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Subtotal Produk</dt>
                <dd className="font-bold text-[#0B2A3C]">
                  {formatRupiah(subtotalProduk)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Ongkos Kirim</dt>
                <dd className="font-semibold text-[#0B2A3C]">
                  {formatRupiah(ongkir)}
                </dd>
              </div>
              <div className="flex justify-between text-emerald-700">
                <dt>
                  Diskon voucher
                  {selectedDiskonVoucher && diskonCalc.eligible
                    ? ` (${selectedDiskonVoucher.kodeVoucher})`
                    : ""}
                </dt>
                <dd className="font-bold">
                  {diskonVoucher > 0 ? `-${formatRupiah(diskonVoucher)}` : "Rp0"}
                </dd>
              </div>
              <div className="flex justify-between text-emerald-700">
                <dt>
                  Potongan ongkir
                  {selectedOngkirVoucher && ongkirCalc.eligible
                    ? ` (${selectedOngkirVoucher.kodeVoucher})`
                    : ""}
                </dt>
                <dd className="font-bold">
                  {potonganOngkir > 0
                    ? `-${formatRupiah(potonganOngkir)}`
                    : "Rp0"}
                </dd>
              </div>
              {affCalc.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>
                    Diskon Tautan Afiliasi ({AFFILIATE_BUYER_DISCOUNT_PERCENT}%)
                  </dt>
                  <dd className="font-bold">
                    -{formatRupiah(affCalc.discountAmount)}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-bold text-[#0B2A3C]">Total</span>
              <span className="text-2xl font-extrabold text-[#0E6B7B]">
                {formatRupiah(totalBayar)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
