import Link from "next/link";
import type { Metadata } from "next";
import {
  User,
  Mail,
  Phone,
  Package,
  Ticket,
  Clock,
  CheckCircle2,
  ArrowRight,
  Award,
  MessageSquare,
  Heart,
  Image as ImageIcon,
} from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  formatRupiah,
  formatTanggalIndonesia,
  formatWaktuIndonesia,
  daysRemaining,
} from "@/lib/format";
import { formatVoucherBenefit } from "@/lib/shop";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil & Voucher Saya | Dian Pancing Solo",
};

export default async function ProfilPage() {
  const user = await requireAuth("/profil");

  const [myRedeems, myPosts, orderCount, pendingOrderCount] = await Promise.all([
    prisma.formRedeemVoucher.findMany({
      where: { idPelanggan: user.idPelanggan },
      include: { voucher: true },
      orderBy: { tanggalRedeem: "desc" },
    }),
    prisma.postinganCommunity.findMany({
      where: { idPelanggan: user.idPelanggan },
      include: { _count: { select: { replies: true } } },
      orderBy: [{ tanggalPost: "desc" }, { idPostingan: "desc" }],
    }),
    prisma.formOrder.count({
      where: { idPelanggan: user.idPelanggan },
    }),
    prisma.formOrder.count({
      where: {
        idPelanggan: user.idPelanggan,
        statusPesanan: "Menunggu Pembayaran",
      },
    }),
  ]);

  const [nowMs] = [daysRemaining(new Date())];
  void nowMs;

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Info Akun + Ringkasan Pesanan */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B2A3C] text-[#F7941D]">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-[#0B2A3C]">
                  {user.namaLengkap}
                </h1>
                <p className="text-xs text-slate-500">
                  ID Pelanggan: <span className="font-mono font-bold">{user.idPelanggan}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-[#EAF4F8] px-3 py-1 text-xs font-bold text-[#0E6B7B]">
                {user.role === "ADMIN" ? "Admin Toko" : "Pelanggan"}
              </span>
              {user.isAffiliator && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  Affiliator Aktif
                </span>
              )}
            </div>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-[#F6FAFC] p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Mail className="h-3.5 w-3.5 text-[#0E6B7B]" />
                Alamat Email
              </dt>
              <dd className="mt-1 font-bold text-[#0B2A3C]">{user.email}</dd>
            </div>
            <div className="rounded-xl bg-[#F6FAFC] p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Phone className="h-3.5 w-3.5 text-[#0E6B7B]" />
                Nomor Telepon
              </dt>
              <dd className="mt-1 font-bold text-[#0B2A3C]">
                {user.nomorTelepon}
              </dd>
            </div>
          </dl>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm lg:col-span-5">
          <div>
            <h2 className="text-base font-extrabold text-[#0B2A3C]">
              Aktivitas Belanja
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F6FAFC] p-4">
                <p className="text-xs text-slate-500">Total Pesanan</p>
                <p className="mt-1 text-2xl font-extrabold text-[#0B2A3C]">
                  {orderCount}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 p-4">
                <p className="text-xs text-amber-800">Menunggu Bayar</p>
                <p className="mt-1 text-2xl font-extrabold text-[#F7941D]">
                  {pendingOrderCount}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/pesanan"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E6B7B] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B5663]"
            >
              <Package className="h-4 w-4" />
              Riwayat Pesanan
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/keranjang"
              className="inline-flex items-center justify-center rounded-xl border border-[#CBDCE4] px-4 py-2.5 text-sm font-semibold text-[#0B2A3C] hover:bg-slate-50"
            >
              Keranjang
            </Link>
          </div>
        </section>
      </div>

      {/* Voucher Saya */}
      <section
        id="voucher-saya"
        className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF4E5] text-[#F7941D]">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0B2A3C]">
                Voucher Saya ({myRedeems.length})
              </h2>
              <p className="text-xs text-slate-500">
                Voucher hasil redeem yang tersimpan di akun Anda
              </p>
            </div>
          </div>

          <Link
            href="/#voucher-spesial"
            className="text-xs font-bold text-[#0E6B7B] hover:underline"
          >
            Lihat Promo di Beranda
          </Link>
        </div>

        {myRedeems.length === 0 ? (
          <div className="py-10 text-center">
            <Ticket className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-[#0B2A3C]">
              Belum ada voucher yang di-redeem.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Kunjungi halaman Beranda untuk me-redeem voucher diskon atau
              potongan ongkir.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myRedeems.map((r) => {
              const isUsed = r.statusPemakaian !== "Belum Dipakai";
              const isExpired =
                !isUsed &&
                (r.voucher.statusVoucher !== "Aktif" ||
                  daysRemaining(r.voucher.tanggalBerakhir) < 0);
              const sisaHari = daysRemaining(r.voucher.tanggalBerakhir);

              return (
                <div
                  key={r.idFormRedeem}
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${
                    isUsed || isExpired
                      ? "border-slate-200 bg-slate-50 opacity-75"
                      : "border-[#CBE0EA] bg-[#F8FCFE]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#0B2A3C] px-2.5 py-1 text-xs font-extrabold text-white">
                        {r.voucher.kodeVoucher}
                      </span>
                      {isUsed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {r.statusPemakaian}
                        </span>
                      ) : isExpired ? (
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                          Kedaluwarsa
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <Clock className="h-3 w-3" />
                          Siap Dipakai ({Math.max(0, sisaHari)} hari lagi)
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm font-extrabold text-[#0E6B7B]">
                      {formatVoucherBenefit(
                        r.voucher.jenisDiskon,
                        r.voucher.nilaiDiskon,
                        r.voucher.maksPotongan,
                        r.voucher.tipeVoucher
                      )}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#0B2A3C]">
                      {r.voucher.namaVoucher}
                    </p>
                  </div>

                  <div className="mt-4 space-y-1 border-t border-dashed border-slate-200 pt-3 text-[11px] text-slate-500">
                    <p>Min. belanja: {formatRupiah(r.voucher.minimalBelanja)}</p>
                    <p>Diredeem: {formatTanggalIndonesia(r.tanggalRedeem)}</p>
                    {r.tanggalPakai ? (
                      <p className="font-semibold text-slate-700">
                        Dipakai: {formatTanggalIndonesia(r.tanggalPakai)}
                      </p>
                    ) : (
                      <p>
                        Berlaku s.d.{" "}
                        {formatTanggalIndonesia(r.voucher.tanggalBerakhir)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Postingan Saya */}
      <section
        id="postingan-saya"
        className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4F8] text-[#0E6B7B]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#0B2A3C]">
                Postingan Saya ({myPosts.length})
              </h2>
              <p className="text-xs text-slate-500">
                Daftar postingan yang pernah Anda bagikan di Community
              </p>
            </div>
          </div>

          <Link
            href="/community"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E6B7B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B5663]"
          >
            Buat / Lihat Feed Community
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {myPosts.length === 0 ? (
          <div className="py-10 text-center">
            <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-[#0B2A3C]">
              Anda belum pernah membuat postingan di Community.
            </p>
            <Link
              href="/community"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#F7941D] px-4 py-2 text-xs font-bold text-white hover:bg-[#E0800E]"
            >
              Bagikan Cerita Pertama
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {myPosts.map((post) => (
              <Link
                key={post.idPostingan}
                href={`/community/posts/${post.idPostingan}`}
                className="flex flex-col justify-between rounded-2xl border border-[#DCEAF0] bg-[#F8FCFE] p-4 transition hover:border-[#0E6B7B]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>{formatWaktuIndonesia(post.tanggalPost)} WIB</span>
                    {post.foto && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4F8] px-2 py-0.5 font-semibold text-[#0E6B7B]">
                        <ImageIcon className="h-3 w-3" />
                        Foto
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 line-clamp-1 text-sm font-extrabold text-[#0B2A3C]">
                    {post.judul}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {post.konten}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-4 border-t border-slate-200/70 pt-3 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5 text-rose-500" />
                    {post.jumlahLikes} Suka
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5 text-[#0E6B7B]" />
                    {post._count.replies} Balasan
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Shortcut Affiliator */}
      <div className="grid gap-4">
        <Link
          href="/affiliator"
          className="flex items-center justify-between rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs transition hover:border-[#0E6B7B]"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#F7941D]">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0B2A3C]">
                {user.isAffiliator
                  ? "Dashboard Affiliator"
                  : "Daftar Program Affiliator"}
              </h3>
              <p className="text-xs text-slate-500">
                {user.isAffiliator && user.affiliator
                  ? `Komisi tercatat: ${formatRupiah(user.affiliator.totalKomisi)} • Kelola tautan afiliasi Anda`
                  : "Bagikan tautan produk dan catat komisi berjenjang 5%–10%."}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400" />
        </Link>
      </div>
    </div>
  );
}
