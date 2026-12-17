import { AFFILIATE_BUYER_DISCOUNT_PERCENT } from "@/lib/affiliate-config";

export const ONGKIR_FLAT = 20000;

export const ORDER_STATUSES = [
  "Menunggu Pembayaran",
  "Dibayar",
  "Diproses",
  "Dikirim",
  "Diterima",
  "Dibatalkan",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const KATEGORI_LIST = [
  "Joran",
  "Reel",
  "Umpan Buatan",
  "Umpan Racikan UMKM",
  "Aksesoris",
] as const;

export function formatRupiahShort(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatVoucherBenefit(
  jenisDiskon: string,
  nilaiDiskon: number,
  maksPotongan?: number | null,
  tipeVoucher?: string | null
): string {
  if (jenisDiskon === "GRATIS_ONGKIR") {
    return "Gratis Ongkir";
  }

  const normalizedTipe =
    tipeVoucher || (jenisDiskon === "ONGKIR" ? "ONGKIR" : "DISKON");

  if (jenisDiskon === "PERSEN") {
    const maksLabel =
      maksPotongan && maksPotongan > 0
        ? ` (Maks. ${formatRupiahShort(maksPotongan)})`
        : "";
    return `${normalizedTipe === "ONGKIR" ? "Diskon Ongkir" : "Diskon"} ${nilaiDiskon}%${maksLabel}`;
  }

  const formatted = formatRupiahShort(nilaiDiskon);
  if (normalizedTipe === "ONGKIR" || jenisDiskon === "ONGKIR") {
    return `Potongan Ongkir ${formatted}`;
  }
  return `Potongan ${formatted}`;
}

export function calculateVoucherDiscount(params: {
  subtotalProduk: number;
  ongkir: number;
  tipeVoucher?: string;
  jenisDiskon: string;
  nilaiDiskon: number;
  maksPotongan?: number | null;
  minimalBelanja: number;
  statusVoucher?: string;
  tanggalMulai?: string | Date;
  tanggalBerakhir?: string | Date;
  nowMs?: number;
}): { eligible: boolean; discountAmount: number; reason?: string } {
  const {
    subtotalProduk,
    ongkir,
    tipeVoucher,
    jenisDiskon,
    nilaiDiskon,
    maksPotongan,
    minimalBelanja,
    statusVoucher,
    tanggalMulai,
    tanggalBerakhir,
    nowMs = Date.now(),
  } = params;

  if (statusVoucher && statusVoucher !== "Aktif") {
    return {
      eligible: false,
      discountAmount: 0,
      reason:
        statusVoucher === "Kedaluwarsa"
          ? "Voucher sudah kedaluwarsa."
          : "Voucher sedang nonaktif.",
    };
  }

  if (tanggalMulai) {
    const startMs = new Date(tanggalMulai).getTime();
    if (startMs > nowMs) {
      return {
        eligible: false,
        discountAmount: 0,
        reason: "Promo voucher belum dimulai.",
      };
    }
  }

  if (tanggalBerakhir) {
    const endMs = new Date(tanggalBerakhir).getTime();
    if (endMs < nowMs) {
      return {
        eligible: false,
        discountAmount: 0,
        reason: "Voucher sudah kedaluwarsa.",
      };
    }
  }

  if (subtotalProduk < minimalBelanja) {
    const kekurangan = minimalBelanja - subtotalProduk;
    return {
      eligible: false,
      discountAmount: 0,
      reason: `Belanja ${formatRupiahShort(kekurangan)} lagi`,
    };
  }

  const normalizedTipe =
    tipeVoucher ||
    (jenisDiskon === "GRATIS_ONGKIR" || jenisDiskon === "ONGKIR"
      ? "ONGKIR"
      : "DISKON");

  let discountAmount = 0;

  if (normalizedTipe === "ONGKIR" || jenisDiskon === "GRATIS_ONGKIR") {
    if (jenisDiskon === "GRATIS_ONGKIR") {
      discountAmount = Math.max(0, ongkir);
    } else if (jenisDiskon === "PERSEN") {
      const raw = Math.floor((ongkir * nilaiDiskon) / 100);
      const capped =
        maksPotongan && maksPotongan > 0 ? Math.min(raw, maksPotongan) : raw;
      discountAmount = Math.min(ongkir, capped);
    } else {
      discountAmount = Math.min(ongkir, Math.max(0, nilaiDiskon));
    }
  } else {
    if (jenisDiskon === "PERSEN") {
      const raw = Math.floor((subtotalProduk * nilaiDiskon) / 100);
      const capped =
        maksPotongan && maksPotongan > 0 ? Math.min(raw, maksPotongan) : raw;
      discountAmount = Math.min(subtotalProduk, capped);
    } else {
      discountAmount = Math.min(subtotalProduk, Math.max(0, nilaiDiskon));
    }
  }

  return {
    eligible: true,
    discountAmount,
  };
}

export interface SelectableVoucherItem {
  idVoucher: string;
  kodeVoucher: string;
  namaVoucher: string;
  tipeVoucher: "DISKON" | "ONGKIR";
  jenisDiskon: string;
  nilaiDiskon: number;
  maksPotongan: number | null;
  minimalBelanja: number;
  perluRedeem: boolean;
  idFormRedeem: string | null;
  tanggalMulai: string;
  tanggalBerakhir: string;
  statusVoucher: string;
}

export function calculateAffiliateBuyerDiscount(
  items: Array<{ idProduk: string; harga: number; qty: number }>,
  affiliateMap: Record<string, string>
): { discountAmount: number; matchedProductIds: string[] } {
  const matchedProductIds: string[] = [];
  let discountAmount = 0;

  for (const item of items) {
    if (affiliateMap[item.idProduk]) {
      matchedProductIds.push(item.idProduk);
      const itemSubtotal = item.harga * item.qty;
      discountAmount += Math.floor(
        (itemSubtotal * AFFILIATE_BUYER_DISCOUNT_PERCENT) / 100
      );
    }
  }

  return { discountAmount, matchedProductIds };
}

export function generateVirtualAccountNumber(): string {
  const randomDigits = Array.from({ length: 12 }, () =>
    Math.floor(Math.random() * 10)
  ).join("");
  return `8801${randomDigits}`;
}
