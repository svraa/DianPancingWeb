import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

function slugifyPart(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  if (!user.affiliator) {
    return NextResponse.json(
      { error: "Akun Anda belum terdaftar sebagai affiliator." },
      { status: 403 }
    );
  }

  const links = await prisma.tautanAfiliasi.findMany({
    where: { idAffiliator: user.affiliator.idAffiliator },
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
  });

  return NextResponse.json({ links });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  if (!user.affiliator || user.affiliator.statusAffiliator !== "Aktif") {
    return NextResponse.json(
      { error: "Hanya affiliator aktif yang dapat membuat tautan afiliasi." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const idProduk = String(body?.idProduk ?? "").trim();

    if (!idProduk) {
      return NextResponse.json(
        { error: "Pilih produk terlebih dahulu." },
        { status: 400 }
      );
    }

    const produk = await prisma.produkAlatPancing.findUnique({
      where: { idProduk },
      select: { idProduk: true, namaProduk: true, harga: true, kategori: true },
    });

    if (!produk) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }

    // Jika tautan untuk produk ini sudah pernah dibuat oleh affiliator ini, kembalikan yang ada
    const existing = await prisma.tautanAfiliasi.findFirst({
      where: {
        idAffiliator: user.affiliator.idAffiliator,
        idProduk,
      },
      include: {
        produk: {
          select: {
            idProduk: true,
            namaProduk: true,
            harga: true,
            kategori: true,
          },
        },
        conversions: true,
      },
    });

    if (existing) {
      return NextResponse.json({
        message: "Tautan afiliasi untuk produk ini sudah tersedia.",
        link: existing,
      });
    }

    const userSlug = slugifyPart(user.namaLengkap.split(" ")[0] || "mitra");
    const prodSlug = slugifyPart(produk.namaProduk);

    const created = await prisma.$transaction(async (tx) => {
      const idTautanAfiliasi = await generateId(
        ID_PREFIX.TAUTAN_AFILIASI,
        tx
      );
      const urlTautan = `${userSlug}-${prodSlug}-${idTautanAfiliasi.toLowerCase()}`;

      return tx.tautanAfiliasi.create({
        data: {
          idTautanAfiliasi,
          idAffiliator: user.affiliator!.idAffiliator,
          idProduk,
          urlTautan,
          jumlahKlik: 0,
        },
        include: {
          produk: {
            select: {
              idProduk: true,
              namaProduk: true,
              harga: true,
              kategori: true,
            },
          },
          conversions: true,
        },
      });
    });

    return NextResponse.json(
      {
        message: `Tautan afiliasi untuk ${produk.namaProduk} berhasil dibuat!`,
        link: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/affiliator/links error:", error);
    return NextResponse.json(
      { error: "Gagal membuat tautan afiliasi." },
      { status: 500 }
    );
  }
}
