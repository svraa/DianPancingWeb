import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);
    const offset = Math.max(0, Number(searchParams.get("offset") ?? 0) || 0);
    const limit = Math.min(
      20,
      Math.max(1, Number(searchParams.get("limit") ?? 5) || 5)
    );

    const [totalCount, posts] = await Promise.all([
      prisma.postinganCommunity.count(),
      prisma.postinganCommunity.findMany({
        skip: offset,
        take: limit,
        include: {
          pelanggan: {
            select: { idPelanggan: true, namaLengkap: true },
          },
          _count: {
            select: { replies: true },
          },
          ...(user
            ? {
                likes: {
                  where: { idPelanggan: user.idPelanggan },
                  select: { idPostLike: true },
                },
              }
            : {}),
        },
        orderBy: [{ tanggalPost: "desc" }, { idPostingan: "desc" }],
      }),
    ]);

    const mapped = posts.map((p) => {
      const likesArr = "likes" in p && Array.isArray(p.likes) ? p.likes : [];
      return {
        idPostingan: p.idPostingan,
        idPelanggan: p.idPelanggan,
        judul: p.judul,
        konten: p.konten,
        foto: p.foto,
        tanggalPost: p.tanggalPost.toISOString(),
        diubahPada: p.diubahPada ? p.diubahPada.toISOString() : null,
        jumlahLikes: p.jumlahLikes,
        authorName: p.pelanggan.namaLengkap,
        replyCount: p._count.replies,
        likedByMe: likesArr.length > 0,
      };
    });

    return NextResponse.json({
      posts: mapped,
      totalCount,
      hasMore: offset + mapped.length < totalCount,
    });
  } catch (error) {
    console.error("GET /api/community/posts error:", error);
    return NextResponse.json(
      { error: "Gagal memuat feed postingan komunitas." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk membuat postingan." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const judul = String(body?.judul ?? "").trim();
    const konten = String(body?.konten ?? "").trim();
    const foto =
      typeof body?.foto === "string" && body.foto.trim()
        ? body.foto.trim()
        : null;

    if (judul.length < 3) {
      return NextResponse.json(
        { error: "Judul postingan minimal 3 karakter." },
        { status: 400 }
      );
    }

    if (konten.length < 5) {
      return NextResponse.json(
        { error: "Konten postingan minimal 5 karakter." },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const idPostingan = await generateId(ID_PREFIX.POSTINGAN, tx);
      return tx.postinganCommunity.create({
        data: {
          idPostingan,
          idPelanggan: user.idPelanggan,
          judul,
          konten,
          foto,
          jumlahLikes: 0,
        },
        include: {
          pelanggan: { select: { namaLengkap: true } },
        },
      });
    });

    return NextResponse.json(
      {
        message: "Postingan berhasil dipublikasikan!",
        post: {
          idPostingan: created.idPostingan,
          idPelanggan: created.idPelanggan,
          judul: created.judul,
          konten: created.konten,
          foto: created.foto,
          tanggalPost: created.tanggalPost.toISOString(),
          diubahPada: created.diubahPada ? created.diubahPada.toISOString() : null,
          jumlahLikes: created.jumlahLikes,
          authorName: created.pelanggan.namaLengkap,
          replyCount: 0,
          likedByMe: false,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/community/posts error:", error);
    return NextResponse.json(
      { error: "Gagal membuat postingan baru." },
      { status: 500 }
    );
  }
}
