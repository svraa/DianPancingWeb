import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Sparkles,
  Star,
  MessageSquare,
  Heart,
  ShieldCheck,
  Award,
  CreditCard,
  ShoppingBag,
  MapPin,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatRupiah, formatTanggalIndonesia } from "@/lib/format";
import { ProductImage } from "@/components/produk/ProductImage";
import { MascotFish } from "@/components/MascotFish";
import { HomeVoucherSection } from "@/components/voucher/HomeVoucherSection";
import { hasVerifiedProductPhoto } from "@/lib/product-image-server";

export const dynamic = "force-dynamic";

const KATEGORI_CHIPS = [
  { label: "Semua Produk", slug: "" },
  { label: "Joran", slug: "Joran" },
  { label: "Reel", slug: "Reel" },
  { label: "Umpan Buatan", slug: "Umpan Buatan" },
  { label: "Umpan Racikan UMKM", slug: "Umpan Racikan UMKM" },
  { label: "Aksesoris", slug: "Aksesoris" },
];

const LANGKAH_PESAN = [
  {
    nomor: "1",
    judul: "Pilih Produk",
    deskripsi: "Cari joran, reel, atau umpan sesuai kebutuhan & cek stok real-time.",
  },
  {
    nomor: "2",
    judul: "Isi Order & Alamat",
    deskripsi: "Tentukan jumlah pesanan, catatan khusus, dan alamat pengiriman.",
  },
  {
    nomor: "3",
    judul: "Pilih Voucher Diskon",
    deskripsi: "Pakai kode DISKON10 atau ONGKIRSOLO agar belanja makin hemat.",
  },
  {
    nomor: "4",
    judul: "Bayar Virtual Account",
    deskripsi: "Submit pesanan dan selesaikan pembayaran VA instan tanpa antre chat.",
  },
];

export default async function HomePage() {
  const now = new Date();
  const user = await getCurrentUser();

  const [allProducts, activeVouchers, userRedeems, latestPosts] =
    await Promise.all([
      prisma.produkAlatPancing.findMany({
        include: {
          reviews: {
            select: { rating: true },
          },
          detailOrders: {
            select: { qty: true },
          },
        },
        orderBy: { idProduk: "asc" },
      }),
      prisma.voucher.findMany({
        where: {
          statusVoucher: "Aktif",
          perluRedeem: true,
          tanggalBerakhir: { gte: now },
        },
        orderBy: { tanggalBerakhir: "asc" },
        take: 4,
      }),
      user
        ? prisma.formRedeemVoucher.findMany({
            where: { idPelanggan: user.idPelanggan },
            select: { idVoucher: true },
          })
        : Promise.resolve([]),
      prisma.postinganCommunity.findMany({
        include: {
          pelanggan: {
            select: { namaLengkap: true },
          },
          _count: {
            select: { replies: true },
          },
        },
        orderBy: { tanggalPost: "desc" },
        take: 3,
      }),
    ]);

  const redeemedSet = new Set(userRedeems.map((r) => r.idVoucher));
  const homeVouchers = activeVouchers.map((v) => ({
    idVoucher: v.idVoucher,
    kodeVoucher: v.kodeVoucher,
    namaVoucher: v.namaVoucher,
    tipeVoucher: v.tipeVoucher,
    jenisDiskon: v.jenisDiskon,
    nilaiDiskon: v.nilaiDiskon,
    maksPotongan: v.maksPotongan,
    minimalBelanja: v.minimalBelanja,
    tanggalBerakhir: v.tanggalBerakhir.toISOString(),
    statusVoucher: v.statusVoucher,
    isExpired:
      v.statusVoucher !== "Aktif" || v.tanggalBerakhir.getTime() < now.getTime(),
    alreadyRedeemed: redeemedSet.has(v.idVoucher),
  }));

  const verifiedProducts = allProducts.filter((p) =>
    hasVerifiedProductPhoto(p.gambar)
  );

  // Urutkan produk terlaris berdasarkan total terjual lalu jumlah ulasan
  const bestSellingProducts = [...verifiedProducts]
    .map((p) => {
      const totalTerjual = p.detailOrders.reduce((sum, d) => sum + d.qty, 0);
      const totalUlasan = p.reviews.length;
      const avgRating =
        totalUlasan > 0
          ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / totalUlasan
          : 0;
      return {
        ...p,
        totalTerjual,
        totalUlasan,
        avgRating,
      };
    })
    .sort((a, b) => {
      if (b.totalTerjual !== a.totalTerjual) {
        return b.totalTerjual - a.totalTerjual;
      }
      return b.totalUlasan - a.totalUlasan;
    })
    .slice(0, 8);

  return (
    <div className="pb-6">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#0B2A3C] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, #0E6B7B 0%, transparent 50%), radial-gradient(circle at 15% 85%, #F7941D 0%, transparent 40%)",
          }}
        />
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:px-8">
          <div className="min-w-0 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#9AD3DF]">
              <MapPin className="h-3.5 w-3.5 text-[#F7941D]" />
              Jl. Slamet Riyadi No. 214, Surakarta • Terpercaya Sejak 2015
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Alat Pancing Lengkap,{" "}
              <span className="text-[#F7941D]">Langsung dari Solo</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Harga lebih hemat, belanja langsung tanpa chat WhatsApp
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/produk"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#F7941D] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#F7941D]/25 transition hover:bg-[#E0800E] sm:w-auto"
              >
                <ShoppingBag className="h-4 w-4" />
                Belanja Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/rekomendasi"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20 sm:w-auto"
              >
                <Sparkles className="h-4 w-4 text-[#F7941D]" />
                Coba Rekomendasi AI
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#B8DCE6]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F7941D]" />
                {verifiedProducts.length} Produk Siap Kirim
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F7941D]" />
                Stok &amp; Harga Transparan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#F7941D]" />
                Komunitas Pemancing Aktif
              </span>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#0E6B7B]/60 to-[#08202E]/90 p-6 shadow-2xl backdrop-blur">
              <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:gap-5">
                <div className="flex h-32 w-36 shrink-0 items-center justify-center rounded-2xl bg-white/10 p-3">
                  <MascotFish className="h-28 w-32" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-[#F7941D] px-3 py-0.5 text-[11px] font-bold text-white">
                    SPESIALIS PANCING SOLO
                  </span>
                  <h2 className="mt-2 text-lg font-bold text-white">
                    Katalog Real-Time + Forum Pemancing
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                    Dari joran tegek, reel spinning, umpan buatan, hingga racikan
                    UMKM Surakarta ber-HAKI. Semua siap checkout dengan Virtual
                    Account.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-12 px-4 pt-10 sm:px-6 lg:px-8">
        {/* 2. KARTU PESAN MUDAH 4 LANGKAH */}
        <section aria-labelledby="langkah-pesan-heading">
          <div className="overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
              <div className="min-w-0 flex-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
                  Belanja Praktis
                </span>
                <h2
                  id="langkah-pesan-heading"
                  className="mt-1 text-xl font-extrabold text-[#0B2A3C] sm:text-2xl"
                >
                  Pesan Mudah 4 Langkah
                </h2>
              </div>
              <p className="shrink-0 text-xs text-slate-500">
                Langsung checkout tanpa menunggu admin membalas pesan
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {LANGKAH_PESAN.map((step) => (
                <div
                  key={step.nomor}
                  className="flex min-w-0 items-start gap-3.5 rounded-2xl border border-[#E2EFF4] bg-[#F6FAFC] p-4 transition hover:border-[#0E6B7B]/40"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0E6B7B] text-sm font-extrabold text-white">
                    {step.nomor}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#0B2A3C]">
                      {step.judul}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {step.deskripsi}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. KATEGORI PILIHAN (CHIP) */}
        <section aria-labelledby="kategori-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="kategori-heading"
              className="text-xl font-extrabold text-[#0B2A3C] sm:text-2xl"
            >
              Kategori Pilihan
            </h2>
            <Link
              href="/produk"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E6B7B] hover:underline"
            >
              Lihat Semua Produk
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {KATEGORI_CHIPS.map((cat, idx) => {
              const href = cat.slug
                ? `/produk?kategori=${encodeURIComponent(cat.slug)}`
                : "/produk";
              return (
                <Link
                  key={cat.label}
                  href={href}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    idx === 0
                      ? "bg-[#0E6B7B] text-white shadow-sm hover:bg-[#0B5663]"
                      : "border border-[#CBDCE4] bg-white text-[#0B2A3C] hover:border-[#0E6B7B] hover:bg-[#EAF4F8] hover:text-[#0E6B7B]"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. BANNER REKOMENDASI AI */}
        <section aria-label="Rekomendasi AI">
          <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#0E6B7B] to-[#0B2A3C] p-6 text-white shadow-md sm:p-8">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-start sm:gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F7941D] text-white shadow">
                <Sparkles className="h-6 w-6" />
              </div>

              <div className="flex w-full min-w-0 flex-1 flex-col items-start gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
                <div className="min-w-0 flex-1">
                  <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#9AD3DF]">
                    Asisten Pemancing Pintar
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold leading-snug sm:text-2xl">
                    Bingung pilih alat? Dapatkan Rekomendasi AI
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-200">
                    Jawab lokasi spot, target ikan, dan gaya mancing Anda untuk
                    mendapatkan rekomendasi joran, reel, dan umpan yang pas.
                  </p>
                </div>

                <Link
                  href="/rekomendasi"
                  className="inline-flex min-h-[44px] w-auto shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F7941D] px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-[#E0800E]"
                >
                  Coba Rekomendasi
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 5. VOUCHER SPESIAL UNTUK KAMU (REDEEM LANGSUNG) */}
        <HomeVoucherSection
          initialVouchers={homeVouchers}
          isLoggedIn={Boolean(user)}
        />

        {/* 6. PRODUK TERLARIS (DARI DATABASE) */}
        <section aria-labelledby="produk-terlaris-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
                Pilihan Pemancing Solo
              </span>
              <h2
                id="produk-terlaris-heading"
                className="mt-1 text-xl font-extrabold text-[#0B2A3C] sm:text-2xl"
              >
                Produk Terlaris
              </h2>
            </div>
            <Link
              href="/produk"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E6B7B] hover:underline"
            >
              Jelajahi Katalog Lengkap
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {bestSellingProducts.map((produk) => {
              const lowStock = produk.stok <= 10;
              return (
                <article
                  key={produk.idProduk}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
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
                    {lowStock && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                        <AlertTriangle className="h-3 w-3" />
                        Stok: {produk.stok}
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

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {produk.deskripsiProduk}
                    </p>

                    <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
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
                      {produk.totalTerjual > 0 && (
                        <span className="text-slate-400">
                          • {produk.totalTerjual} terjual
                        </span>
                      )}
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div>
                        <p className="text-lg font-extrabold text-[#0E6B7B]">
                          {formatRupiah(produk.harga)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Stok tersedia: {produk.stok}
                        </p>
                      </div>
                      <Link
                        href={`/produk/${produk.idProduk}`}
                        className="rounded-xl bg-[#0E6B7B] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0B5663]"
                      >
                        Detail
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 7. DARI COMMUNITY (CUPLIKAN POSTINGAN DARI DATABASE) */}
        <section aria-labelledby="community-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0E6B7B]">
                Berbagi Pengalaman &amp; Spot
              </span>
              <h2
                id="community-heading"
                className="mt-1 text-xl font-extrabold text-[#0B2A3C] sm:text-2xl"
              >
                Dari Community
              </h2>
            </div>
            <Link
              href="/community"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0E6B7B] hover:underline"
            >
              Masuk ke Community
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {latestPosts.map((post) => (
              <article
                key={post.idPostingan}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white shadow-sm"
              >
                {post.foto && (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EAF4F8]">
                    <Image
                      src={post.foto}
                      alt={post.judul}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-[#0E6B7B]">
                      {post.pelanggan.namaLengkap}
                    </span>
                    <span>{formatTanggalIndonesia(post.tanggalPost)}</span>
                  </div>

                  <h3 className="mt-2 line-clamp-2 text-base font-bold text-[#0B2A3C]">
                    {post.judul}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {post.konten}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3.5 w-3.5 text-[#F7941D]" />
                        {post.jumlahLikes} Suka
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5 text-[#0E6B7B]" />
                        {post._count.replies} Balasan
                      </span>
                    </div>
                    <Link
                      href="/community"
                      className="font-semibold text-[#0E6B7B] hover:underline"
                    >
                      Baca Diskusi
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 8. TIGA BADGE KEPERCAYAAN */}
        <section aria-label="Keunggulan Dian Pancing Solo">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-4 rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-sm">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4F8] text-[#0E6B7B]">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0B2A3C]">
                  11 Tahun Berpengalaman
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Melayani pemancing Surakarta &amp; seluruh Indonesia sejak
                  tahun 2015.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-sm">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#F7941D]">
                <CreditCard className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0B2A3C]">
                  Pembayaran Aman via Virtual Account
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Nomor Virtual Account otomatis untuk setiap pesanan dengan
                  status terpantau rapi.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-sm">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0B2A3C]">
                  Produk UMKM ber-HAKI
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Mendukung umpan racikan asli pengrajin UMKM Solo yang
                  terdaftar resmi.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
