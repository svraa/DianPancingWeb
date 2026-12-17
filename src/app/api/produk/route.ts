import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hasVerifiedProductPhoto } from "@/lib/product-image-server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const kategori = searchParams.get("kategori")?.trim() || "";
    const q = searchParams.get("q")?.trim() || "";
    const sort = searchParams.get("sort")?.trim() || "terlaris";

    const products = await prisma.produkAlatPancing.findMany({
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
        detailKategori: true,
        reviews: { select: { rating: true } },
        detailOrders: { select: { qty: true } },
      },
    });

    const mapped = products
      .filter((p) => hasVerifiedProductPhoto(p.gambar))
      .map((p) => {
      const totalUlasan = p.reviews.length;
      const avgRating =
        totalUlasan > 0
          ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / totalUlasan
          : 0;
      const totalTerjual = p.detailOrders.reduce((sum, d) => sum + d.qty, 0);
      return {
        idProduk: p.idProduk,
        namaProduk: p.namaProduk,
        kategori: p.kategori,
        harga: p.harga,
        stok: p.stok,
        deskripsiProduk: p.deskripsiProduk,
        gambar: p.gambar,
        detailKategori: p.detailKategori,
        totalUlasan,
        avgRating,
        totalTerjual,
      };
    });

    if (sort === "termurah") {
      mapped.sort((a, b) => a.harga - b.harga);
    } else if (sort === "termahal") {
      mapped.sort((a, b) => b.harga - a.harga);
    } else if (sort === "terbaru") {
      mapped.sort((a, b) => b.idProduk.localeCompare(a.idProduk));
    } else {
      mapped.sort((a, b) => b.totalTerjual - a.totalTerjual || b.totalUlasan - a.totalUlasan);
    }

    return NextResponse.json({ products: mapped });
  } catch (error) {
    console.error("GET /api/produk error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar produk." },
      { status: 500 }
    );
  }
}
