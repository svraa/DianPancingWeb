import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";
import { generateRecommendationsWithAI } from "@/lib/rekomendasi-ai";
import { REKOMENDASI_QUESTIONS } from "@/lib/rekomendasi-config";
import { hasVerifiedProductPhoto } from "@/lib/product-image-server";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();

    const lokasiMancing = String(body?.lokasiMancing ?? "").trim();
    const targetIkan = String(body?.targetIkan ?? "").trim();
    const teknikMancing = String(body?.teknikMancing ?? "").trim();
    const pengalaman = String(body?.pengalaman ?? "").trim();
    const anggaran = String(body?.anggaran ?? "").trim();
    const domisili = String(body?.domisili ?? "").trim();
    const catatanTambahan = String(body?.catatanTambahan ?? "").trim();

    const requiredMap: Record<string, string> = {
      lokasiMancing,
      targetIkan,
      teknikMancing,
      pengalaman,
      anggaran,
    };

    for (const q of REKOMENDASI_QUESTIONS) {
      if (!requiredMap[q.id]) {
        return NextResponse.json(
          { error: `Silakan pilih jawaban untuk: "${q.title}"` },
          { status: 400 }
        );
      }
    }

    const catalogRows = await prisma.produkAlatPancing.findMany({
      include: {
        detailKategori: {
          select: { jenisAlat: true, jenisUmpan: true },
        },
        reviews: {
          select: { rating: true },
        },
      },
      orderBy: { idProduk: "asc" },
    });

    const catalog = catalogRows
      .filter((p) => p.stok > 0 && hasVerifiedProductPhoto(p.gambar))
      .map((p) => {
        const totalUlasan = p.reviews.length;
        const avgRating =
          totalUlasan > 0
            ? Number(
                (
                  p.reviews.reduce((sum, r) => sum + r.rating, 0) / totalUlasan
                ).toFixed(1)
              )
            : 0;
        return {
          idProduk: p.idProduk,
          namaProduk: p.namaProduk,
          kategori: p.kategori,
          harga: p.harga,
          stok: p.stok,
          deskripsiProduk: p.deskripsiProduk,
          gambar: p.gambar,
          avgRating,
          totalUlasan,
          detailKategori: p.detailKategori,
        };
      });

    const answers = {
      lokasiMancing,
      targetIkan,
      teknikMancing,
      pengalaman,
      anggaran,
      domisili,
      catatanTambahan,
    };

    const result = await generateRecommendationsWithAI(answers, catalog);

    let idPersonalisasi: string | null = null;
    if (user) {
      const rekomendasiAlatStr = result.alat
        .map((a) => `${a.product.namaProduk} (${a.idProduk})`)
        .join(", ");
      const rekomendasiUmpanStr = result.umpan
        .map((u) => `${u.product.namaProduk} (${u.idProduk})`)
        .join(", ");

      const saved = await prisma.$transaction(async (tx) => {
        const newId = await generateId(ID_PREFIX.PERSONALISASI, tx);
        return tx.personalisasiRekomendasi.create({
          data: {
            idPersonalisasi: newId,
            idPelanggan: user.idPelanggan,
            lokasiMancing,
            teknikMancing,
            rekomendasiAlat: rekomendasiAlatStr || "-",
            rekomendasiUmpan: rekomendasiUmpanStr || "-",
            jawaban: {
              ...answers,
              source: result.source,
              ringkasan: result.ringkasan,
              alatIds: result.alat.map((a) => a.idProduk),
              umpanIds: result.umpan.map((u) => u.idProduk),
              spotIds: result.lokasiRekomendasi.map((s) => s.id),
            },
          },
        });
      });
      idPersonalisasi = saved.idPersonalisasi;
    }

    return NextResponse.json({
      ...result,
      saved: Boolean(idPersonalisasi),
      idPersonalisasi,
    });
  } catch (error) {
    console.error("POST /api/rekomendasi error:", error);
    return NextResponse.json(
      { error: "Gagal menghasilkan rekomendasi perlengkapan pancing." },
      { status: 500 }
    );
  }
}
