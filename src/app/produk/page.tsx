import Link from "next/link";
import type { Metadata } from "next";
import { Search, Star, AlertTriangle, SlidersHorizontal, PackageSearch } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/format";
import { KATEGORI_LIST } from "@/lib/shop";
import { ProductImage } from "@/components/produk/ProductImage";
import { AddToCartButton } from "@/components/produk/AddToCartButton";
import { hasVerifiedProductPhoto } from "@/lib/product-image-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Produk | Dian Pancing Solo",
  description:
    "Belanja joran, reel, umpan buatan, umpan racikan UMKM Solo, dan aksesoris pancing lengkap.",
};

export default async function ProdukCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const kategori = params.kategori?.trim() || "";
  const q = params.q?.trim() || "";
  const sort = params.sort?.trim() || "terlaris";

  const rawProducts = await prisma.produkAlatPancing.findMany({
    where: {
      ...(kategori ? { kategori } : {}),
      ...(q
        ? {
            OR: [
              { namaProduk: { contains: q, mode: "insensitive" } },
              { deskripsiProduk: { contains: q, mode: "insensitive" } },
              { kategori: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      reviews: { select: { rating: true } },
      detailOrders: { select: { qty: true } },
    },
  });

  const products = rawProducts
    .filter((p) => hasVerifiedProductPhoto(p.gambar))
    .map((p) => {
    const totalUlasan = p.reviews.length;
    const avgRating =
      totalUlasan > 0
        ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / totalUlasan
        : 0;
    const totalTerjual = p.detailOrders.reduce((sum, d) => sum + d.qty, 0);
    return { ...p, totalUlasan, avgRating, totalTerjual };
  });

  if (sort === "termurah") {
    products.sort((a, b) => a.harga - b.harga);
  } else if (sort === "termahal") {
    products.sort((a, b) => b.harga - a.harga);
  } else if (sort === "terbaru") {
    products.sort((a, b) => b.idProduk.localeCompare(a.idProduk));
  } else {
    products.sort((a, b) => b.totalTerjual - a.totalTerjual || b.totalUlasan - a.totalUlasan);
  }

  function buildFilterHref(next: {
    kategori?: string;
    q?: string;
    sort?: string;
  }) {
    const sp = new URLSearchParams();
    const nextKat = next.kategori !== undefined ? next.kategori : kategori;
    const nextQ = next.q !== undefined ? next.q : q;
    const nextSort = next.sort !== undefined ? next.sort : sort;
    if (nextKat) sp.set("kategori", nextKat);
    if (nextQ) sp.set("q", nextQ);
    if (nextSort && nextSort !== "terlaris") sp.set("sort", nextSort);
    const qs = sp.toString();
    return qs ? `/produk?${qs}` : "/produk";
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Katalog */}
      <div className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-[#0B2A3C] p-6 text-white shadow-sm md:flex-row md:items-center md:p-8">
        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9AD3DF]">
            Katalog Toko Solo
          </span>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            Perlengkapan Pancing Siap Kirim
          </h1>
          <p className="mt-1 text-sm text-slate-200">
            Pilih joran, reel, umpan buatan, dan racikan UMKM ber-HAKI dengan
            harga transparan.
          </p>
        </div>
      </div>

      {/* Filter Bar: Search + Sort + Category Chips */}
      <div className="mt-6 space-y-4 rounded-2xl border border-[#D4E4EC] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Form Search + Sort */}
          <form
            action="/produk"
            method="GET"
            className="flex flex-1 flex-col gap-3 sm:flex-row"
          >
            {kategori && (
              <input type="hidden" name="kategori" value={kategori} />
            )}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Cari nama produk, jenis alat, atau umpan..."
                className="w-full rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] py-2.5 pl-10 pr-4 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-500" />
              <select
                name="sort"
                defaultValue={sort}
                aria-label="Urutkan produk"
                className="rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm font-medium text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
              >
                <option value="terlaris">Terlaris</option>
                <option value="termurah">Harga: Termurah</option>
                <option value="termahal">Harga: Termahal</option>
                <option value="terbaru">Terbaru</option>
              </select>
              <button
                type="submit"
                className="rounded-xl bg-[#0E6B7B] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B5663]"
              >
                Terapkan
              </button>
            </div>
          </form>

          <p className="text-xs font-medium text-slate-500">
            Menampilkan <strong className="text-[#0B2A3C]">{products.length}</strong>{" "}
            produk
          </p>
        </div>

        {/* Category Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <Link
            href={buildFilterHref({ kategori: "" })}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              kategori === ""
                ? "bg-[#0E6B7B] text-white"
                : "border border-[#CBDCE4] bg-white text-[#0B2A3C] hover:border-[#0E6B7B] hover:text-[#0E6B7B]"
            }`}
          >
            Semua Kategori
          </Link>
          {KATEGORI_LIST.map((kat) => {
            const active = kategori === kat;
            return (
              <Link
                key={kat}
                href={buildFilterHref({ kategori: kat })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "bg-[#0E6B7B] text-white"
                    : "border border-[#CBDCE4] bg-white text-[#0B2A3C] hover:border-[#0E6B7B] hover:text-[#0E6B7B]"
                }`}
              >
                {kat}
              </Link>
            );
          })}
          {(kategori || q || sort !== "terlaris") && (
            <Link
              href="/produk"
              className="ml-auto text-xs font-semibold text-[#F7941D] hover:underline"
            >
              Reset Filter
            </Link>
          )}
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#D4E4EC] bg-white p-12 text-center shadow-xs">
          <PackageSearch className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-[#0B2A3C]">
            Produk Tidak Ditemukan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tidak ada produk yang cocok dengan filter atau kata kunci{" "}
            {q ? `"${q}"` : "pilihan Anda"}.
          </p>
          <Link
            href="/produk"
            className="mt-5 inline-flex items-center rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0B5663]"
          >
            Lihat Semua Produk
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((produk) => {
            const menipis = produk.stok > 0 && produk.stok <= 10;
            const habis = produk.stok <= 0;
            return (
                <article
                  key={produk.idProduk}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                <Link
                  href={`/produk/${produk.idProduk}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[#EAF4F8]"
                >
                    <ProductImage
                      namaProduk={produk.namaProduk}
                      kategori={produk.kategori}
                      deskripsiProduk={produk.deskripsiProduk}
                      gambar={produk.gambar}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  <span className="absolute left-3 top-3 rounded-full bg-[#0B2A3C]/85 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {produk.kategori}
                  </span>
                  {menipis && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                      <AlertTriangle className="h-3 w-3" />
                      Menipis ({produk.stok})
                    </span>
                  )}
                  {habis && (
                    <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                      Habis
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-4">
                  <Link
                    href={`/produk/${produk.idProduk}`}
                    className="line-clamp-2 text-base font-bold text-[#0B2A3C] hover:text-[#0E6B7B]"
                  >
                    {produk.namaProduk}
                  </Link>

                  <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
                    <Star className="h-3.5 w-3.5 fill-[#F7941D] text-[#F7941D]" />
                    {produk.totalUlasan > 0 ? (
                      <span>
                        <strong className="text-[#0B2A3C]">
                          {produk.avgRating.toFixed(1)}
                        </strong>{" "}
                        ({produk.totalUlasan} ulasan)
                      </span>
                    ) : (
                      <span>Belum ada ulasan</span>
                    )}
                  </div>

                  <p className="mt-3 text-lg font-extrabold text-[#0E6B7B]">
                    {formatRupiah(produk.harga)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Stok tersedia: {produk.stok} unit
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <Link
                      href={`/produk/${produk.idProduk}`}
                      className="rounded-xl border border-[#CBDCE4] px-3 py-2 text-xs font-bold text-[#0B2A3C] transition hover:border-[#0E6B7B] hover:text-[#0E6B7B]"
                    >
                      Detail
                    </Link>
                    <AddToCartButton
                      idProduk={produk.idProduk}
                      stok={produk.stok}
                      compact
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
