import type { Metadata } from "next";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasVerifiedProductPhoto } from "@/lib/product-image-server";
import { AffiliatorClient } from "@/components/affiliator/AffiliatorClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Program Affiliator | Dian Pancing Solo",
};

export default async function AffiliatorPage() {
  const user = await requireAuth("/affiliator");

  const [pendaftaran, products] = await Promise.all([
    prisma.formPendaftaranAffiliator.findFirst({
      where: { idPelanggan: user.idPelanggan },
      include: {
        affiliator: {
          include: {
            tautan: {
              include: {
                produk: {
                  select: {
                    idProduk: true,
                    namaProduk: true,
                    harga: true,
                    kategori: true,
                  },
                },
                conversions: {
                  orderBy: { createdAt: "desc" },
                },
              },
              orderBy: { createdAt: "desc" },
            },
          },
        },
      },
    }),
    prisma.produkAlatPancing.findMany({
      select: {
        idProduk: true,
        namaProduk: true,
        harga: true,
        kategori: true,
        gambar: true,
      },
      orderBy: { namaProduk: "asc" },
    }),
  ]);

  const verifiedProducts = products.filter((p) =>
    hasVerifiedProductPhoto(p.gambar)
  );

  const aff = pendaftaran?.affiliator ?? null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <AffiliatorClient
        isAffiliator={Boolean(aff)}
        affiliatorInfo={
          aff && pendaftaran
            ? {
                idAffiliator: aff.idAffiliator,
                totalKomisi: aff.totalKomisi,
                statusAffiliator: aff.statusAffiliator,
                namaBank: pendaftaran.namaBank,
                nomorRekening: pendaftaran.nomorRekening,
                tanggalDaftar: pendaftaran.tanggalDaftar.toISOString(),
              }
            : null
        }
        initialLinks={
          aff
            ? aff.tautan.map((t) => ({
                idTautanAfiliasi: t.idTautanAfiliasi,
                idProduk: t.idProduk,
                urlTautan: t.urlTautan,
                jumlahKlik: t.jumlahKlik,
                createdAt: t.createdAt.toISOString(),
                produk: t.produk,
                conversions: t.conversions.map((c) => ({
                  idAffiliateConversion: c.idAffiliateConversion,
                  idFormOrder: c.idFormOrder,
                  komisi: c.komisi,
                  statusKomisi: c.statusKomisi,
                  createdAt: c.createdAt.toISOString(),
                })),
              }))
            : []
        }
        productOptions={verifiedProducts.map(({ idProduk, namaProduk, harga, kategori }) => ({
          idProduk,
          namaProduk,
          harga,
          kategori,
        }))}
      />
    </div>
  );
}
