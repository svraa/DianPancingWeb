import type { Metadata } from "next";
import { ShoppingCart } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSelectableVouchersForUser } from "@/lib/voucher-server";
import { KeranjangClient } from "@/components/belanja/KeranjangClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Keranjang Belanja | Dian Pancing Solo",
};

export default async function KeranjangPage() {
  const user = await requireAuth("/keranjang");

  const [items, selectableVouchers] = await Promise.all([
    prisma.keranjangItem.findMany({
      where: { idPelanggan: user.idPelanggan },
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
    getSelectableVouchersForUser(user.idPelanggan),
  ]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B2A3C] text-[#F7941D]">
          <ShoppingCart className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2A3C]">
            Keranjang Belanja
          </h1>
          <p className="text-xs text-slate-600">
            Kelola perlengkapan pancing pilihan Anda sebelum melanjutkan ke checkout
          </p>
        </div>
      </div>

      <KeranjangClient
        initialItems={items}
        selectableVouchers={selectableVouchers}
      />
    </div>
  );
}
