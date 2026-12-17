import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk memberikan ulasan." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const idFormOrder = String(body?.idFormOrder ?? "").trim();
    const idProduk = String(body?.idProduk ?? "").trim();
    const rating = Number(body?.rating ?? 0);
    const deskripsi = String(body?.deskripsi ?? "").trim();
    const foto =
      typeof body?.foto === "string" && body.foto.trim()
        ? body.foto.trim()
        : null;

    if (!idFormOrder || !idProduk) {
      return NextResponse.json(
        { error: "Data pesanan atau produk tidak lengkap." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating harus bernilai 1 sampai 5 bintang." },
        { status: 400 }
      );
    }

    if (deskripsi.length < 5) {
      return NextResponse.json(
        { error: "Deskripsi ulasan minimal 5 karakter." },
        { status: 400 }
      );
    }

    const order = await prisma.formOrder.findUnique({
      where: { idFormOrder },
      include: { details: true },
    });

    if (!order || order.idPelanggan !== user.idPelanggan) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (order.statusPesanan !== "Diterima") {
      return NextResponse.json(
        { error: "review hanya dapat diberikan setelah pesanan diterima" },
        { status: 400 }
      );
    }

    const hasProduct = order.details.some((d) => d.idProduk === idProduk);
    if (!hasProduct) {
      return NextResponse.json(
        { error: "Produk tersebut tidak ada di dalam pesanan ini." },
        { status: 400 }
      );
    }

    const existing = await prisma.formReviewProduk.findUnique({
      where: {
        idFormOrder_idProduk_idPelanggan: {
          idFormOrder,
          idProduk,
          idPelanggan: user.idPelanggan,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Anda sudah memberikan ulasan untuk produk ini pada pesanan tersebut." },
        { status: 409 }
      );
    }

    const review = await prisma.$transaction(async (tx) => {
      const idFormReview = await generateId(ID_PREFIX.REVIEW, tx);
      return tx.formReviewProduk.create({
        data: {
          idFormReview,
          idFormOrder,
          idProduk,
          idPelanggan: user.idPelanggan,
          rating,
          foto,
          deskripsi,
        },
        include: {
          pelanggan: { select: { namaLengkap: true } },
        },
      });
    });

    return NextResponse.json(
      {
        message: "Terima kasih! Ulasan produk berhasil disimpan.",
        review,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/review error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan ulasan produk." },
      { status: 500 }
    );
  }
}
