import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ShieldCheck } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSelectableVouchersForUser } from "@/lib/voucher-server";
import {
  AFFILIATE_COOKIE_NAME,
  parseAffiliateCookie,
} from "@/lib/affiliate-config";
import { CheckoutClient } from "@/components/belanja/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout Pesanan | Dian Pancing Solo",
};

export default async function CheckoutPage() {
  const user = await requireAuth("/checkout");

  const [cartItems, totalCartCount, selectableVouchers] = await Promise.all([
    prisma.keranjangItem.findMany({
      where: { idPelanggan: user.idPelanggan, dipilih: true },
      include: {
        produk: {
          select: {
            idProduk: true,
            namaProduk: true,
            kategori: true,
            harga: true,
            stok: true,
            gambar: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.keranjangItem.count({
      where: { idPelanggan: user.idPelanggan },
    }),
    getSelectableVouchersForUser(user.idPelanggan),
  ]);

  const cookieStore = await cookies();
  const rawAffMap = parseAffiliateCookie(
    cookieStore.get(AFFILIATE_COOKIE_NAME)?.value
  );

  const validAffiliateMap: Record<string, string> = {};
  for (const item of cartItems) {
    const kode = rawAffMap[item.idProduk];
    if (!kode) continue;
    const tautan = await prisma.tautanAfiliasi.findUnique({
      where: { urlTautan: kode },
      include: {
        affiliator: {
          include: { pendaftaran: { select: { idPelanggan: true } } },
        },
      },
    });
    if (
      tautan &&
      tautan.idProduk === item.idProduk &&
      tautan.affiliator.statusAffiliator === "Aktif" &&
      tautan.affiliator.pendaftaran.idPelanggan !== user.idPelanggan
    ) {
      validAffiliateMap[item.idProduk] = kode;
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2A3C]">
            Checkout Pesanan
          </h1>
          <p className="text-xs text-slate-600">
            Selesaikan pesanan dalam 3 langkah mudah dengan Virtual Account
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          Pembayaran Aman Virtual Account
        </span>
      </div>

      <CheckoutClient
        initialCart={cartItems}
        hasUnselectedCartItems={cartItems.length === 0 && totalCartCount > 0}
        selectableVouchers={selectableVouchers}
        customerName={user.namaLengkap}
        customerPhone={user.nomorTelepon}
        affiliateMap={validAffiliateMap}
      />
    </div>
  );
}
