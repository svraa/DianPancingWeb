import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Star,
  AlertTriangle,
  Tag,
  CheckCircle2,
  MessageSquareText,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatRupiah, formatTanggalIndonesia } from "@/lib/format";
import { ProductImage } from "@/components/produk/ProductImage";
import { ProductDetailPurchase } from "@/components/produk/ProductDetailPurchase";
import { hasVerifiedProductPhoto } from "@/lib/product-image-server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const produk = await prisma.produkAlatPancing.findUnique({
    where: { idProduk: id },
    select: { namaProduk: true, deskripsiProduk: true },
  });

  if (!produk) {
    return { title: "Produk Tidak Ditemukan | Dian Pancing Solo" };
  }

  return {
    title: `${produk.namaProduk} | Dian Pancing Solo`,
    description: produk.deskripsiProduk,
  };
}

export default async function ProdukDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const produk = await prisma.produkAlatPancing.findUnique({
    where: { idProduk: id },
    include: {
      detailKategori: true,
      reviews: {
        include: {
          pelanggan: { select: { namaLengkap: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!produk || !hasVerifiedProductPhoto(produk.gambar)) {
    notFound();
  }

  const totalUlasan = produk.reviews.length;
  const avgRating =
    totalUlasan > 0
      ? produk.reviews.reduce((sum, r) => sum + r.rating, 0) / totalUlasan
      : 0;
  const menipis = produk.stok > 0 && produk.stok <= 10;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/produk"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7B] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog Produk
      </Link>

      {/* Main Product Detail Card */}
      <div className="mt-5 grid gap-8 rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-sm sm:p-8 lg:grid-cols-12">
        {/* Image (tampilan lebih besar pada detail produk) */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E2EFF4] bg-[#EAF4F8] shadow-inner">
            <ProductImage
              namaProduk={produk.namaProduk}
              kategori={produk.kategori}
              deskripsiProduk={produk.deskripsiProduk}
              gambar={produk.gambar}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition duration-500 hover:scale-105"
            />
            <span className="absolute left-4 top-4 rounded-full bg-[#0B2A3C]/90 px-3 py-1 text-xs font-bold text-white">
              {produk.kategori}
            </span>
            {menipis && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white shadow">
                <AlertTriangle className="h-3.5 w-3.5" />
                Menipis ({produk.stok})
              </span>
            )}
          </div>
        </div>

        {/* Info & Purchase Form */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#0E6B7B]">
              Kode: {produk.idProduk}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-[#F7941D] text-[#F7941D]" />
              {totalUlasan > 0 ? (
                <>
                  <strong className="text-[#0B2A3C]">
                    {avgRating.toFixed(1)}
                  </strong>{" "}
                  ({totalUlasan} ulasan)
                </>
              ) : (
                "Belum ada ulasan"
              )}
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-extrabold text-[#0B2A3C] sm:text-3xl">
            {produk.namaProduk}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <p className="text-3xl font-extrabold text-[#0E6B7B]">
              {formatRupiah(produk.harga)}
            </p>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                produk.stok <= 0
                  ? "bg-red-100 text-red-700"
                  : menipis
                    ? "bg-amber-100 text-amber-800"
                    : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {produk.stok <= 0
                ? "Stok Habis"
                : `Stok Tersedia: ${produk.stok} unit`}
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-700">
            {produk.deskripsiProduk}
          </p>

          {/* Detail Kategori 1:1 */}
          {produk.detailKategori && (
            <div className="mt-5 rounded-2xl border border-[#DCEAF0] bg-[#F5FAFC] p-4">
              <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
                <Tag className="h-3.5 w-3.5" />
                Detail Spesifikasi &amp; Kategori
              </h2>
              <dl className="mt-2.5 grid gap-2 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Kategori</dt>
                  <dd className="font-semibold text-[#0B2A3C]">
                    {produk.detailKategori.namaKategori}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Status Kategori</dt>
                  <dd className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {produk.detailKategori.statusKategori}
                  </dd>
                </div>
                {produk.detailKategori.jenisAlat && (
                  <div>
                    <dt className="text-slate-500">Jenis Alat</dt>
                    <dd className="font-semibold text-[#0B2A3C]">
                      {produk.detailKategori.jenisAlat}
                    </dd>
                  </div>
                )}
                {produk.detailKategori.jenisUmpan && (
                  <div>
                    <dt className="text-slate-500">Jenis Umpan</dt>
                    <dd className="font-semibold text-[#0B2A3C]">
                      {produk.detailKategori.jenisUmpan}
                    </dd>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <dt className="text-slate-500">Keterangan Kategori</dt>
                  <dd className="font-medium text-slate-700">
                    {produk.detailKategori.deskripsiKategori}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-5">
            <ProductDetailPurchase
              idProduk={produk.idProduk}
              namaProduk={produk.namaProduk}
              stok={produk.stok}
            />
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section
        aria-labelledby="ulasan-heading"
        className="mt-8 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F8] text-[#0E6B7B]">
              <MessageSquareText className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="ulasan-heading"
                className="text-lg font-extrabold text-[#0B2A3C]"
              >
                Ulasan Pelanggan ({totalUlasan})
              </h2>
              <p className="text-xs text-slate-500">
                Ulasan terverifikasi dari pembeli yang telah menerima pesanan
              </p>
            </div>
          </div>

          {totalUlasan > 0 && (
            <div className="flex items-center gap-2 rounded-xl bg-[#FFF8EE] px-4 py-2">
              <Star className="h-5 w-5 fill-[#F7941D] text-[#F7941D]" />
              <span className="text-lg font-extrabold text-[#0B2A3C]">
                {avgRating.toFixed(1)}
              </span>
              <span className="text-xs text-slate-500">/ 5.0</span>
            </div>
          )}
        </div>

        {produk.reviews.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Belum ada ulasan untuk produk ini. Jadilah yang pertama mengulas
            setelah pesanan diterima!
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {produk.reviews.map((rev) => (
              <article
                key={rev.idFormReview}
                className="rounded-2xl border border-[#E2EFF4] bg-[#F8FCFE] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#0B2A3C]">
                      {rev.pelanggan.namaLengkap}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatTanggalIndonesia(rev.createdAt)} • Pesanan{" "}
                      {rev.idFormOrder}
                    </p>
                  </div>
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`Rating ${rev.rating} dari 5`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= rev.rating
                            ? "fill-[#F7941D] text-[#F7941D]"
                            : "text-slate-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  {rev.deskripsi}
                </p>

                {rev.foto && (
                  <div className="relative mt-3 h-32 w-48 overflow-hidden rounded-xl border border-[#D4E4EC] bg-white">
                    <Image
                      src={rev.foto}
                      alt={`Foto ulasan ${produk.namaProduk}`}
                      fill
                      sizes="192px"
                      className="object-cover"
                    />
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
