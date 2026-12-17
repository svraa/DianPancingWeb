const GENERIC_PLACEHOLDERS = new Set([
  "",
  "/images/produk-joran.svg",
  "/images/produk-reel.svg",
  "/images/produk-umpan-buatan.svg",
  "/images/produk-umpan-umkm.svg",
  "/images/produk-aksesoris.svg",
]);

export function resolveProductImage(params: {
  namaProduk: string;
  kategori: string;
  deskripsiProduk?: string | null;
  gambar?: string | null;
}): string {
  const raw = params.gambar?.trim() ?? "";

  // Prioritaskan gambar khusus / URL Vercel Blob yang sudah tersimpan
  if (raw && !GENERIC_PLACEHOLDERS.has(raw)) {
    return raw;
  }

  const text = `${params.namaProduk} ${params.kategori} ${
    params.deskripsiProduk ?? ""
  }`.toLowerCase();

  // Cocokkan spesifikasi produk terlebih dahulu
  if (/(senar|braided|pe\s*x?\d+|monofilament|fluorocarbon|leader)/.test(text)) {
    return "/images/products/senar-pe.svg";
  }
  if (/(tas\s|tackle\s*45l|ransel|backpack)/.test(text)) {
    return "/images/products/tas-tackle.svg";
  }
  if (/(kotak|tackle\s*box|organizer|sekat)/.test(text)) {
    return "/images/products/kotak-umpan.svg";
  }
  if (/(tang|split\s*ring|hook\s*remover|gunting)/.test(text)) {
    return "/images/products/tang-pancing.svg";
  }
  if (/(popper|topwater)/.test(text)) {
    return "/images/products/popper-laut.svg";
  }
  if (/(soft\s*lure|udang|worm|silikon)/.test(text)) {
    return "/images/products/soft-lure.svg";
  }
  if (/(metal\s*jig|jigging|\bjig\b)/.test(text)) {
    return "/images/products/metal-jig.svg";
  }
  if (/(essen|oplosan|tetes|konsentrat)/.test(text)) {
    return "/images/products/essen-oplosan.svg";
  }
  if (/(tegek|ruas\s*pendek)/.test(text)) {
    return "/images/products/joran-tegek.svg";
  }

  // Fallback berdasarkan kategori produk
  switch (params.kategori) {
    case "Joran":
      return "/images/produk-joran.svg";
    case "Reel":
      return "/images/produk-reel.svg";
    case "Umpan Buatan":
      return "/images/produk-umpan-buatan.svg";
    case "Umpan Racikan UMKM":
      return "/images/produk-umpan-umkm.svg";
    case "Aksesoris":
      return "/images/produk-aksesoris.svg";
    default:
      return "/images/produk-joran.svg";
  }
}
