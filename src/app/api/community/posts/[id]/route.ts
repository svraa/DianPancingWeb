import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk mengubah postingan." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const judul = String(body?.judul ?? "").trim();
    const konten = String(body?.konten ?? "").trim();
    const foto =
      body?.foto === null
        ? null
        : typeof body?.foto === "string"
          ? body.foto.trim() || null
          : undefined;

    if (judul.length < 3 || judul.length > 140) {
      return NextResponse.json(
        { error: "Judul postingan harus antara 3 hingga 140 karakter." },
        { status: 400 }
      );
    }

    if (konten.length < 5) {
      return NextResponse.json(
        { error: "Isi postingan minimal 5 karakter." },
        { status: 400 }
      );
    }

    const existing = await prisma.postinganCommunity.findUnique({
      where: { idPostingan: id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Postingan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.idPelanggan !== user.idPelanggan) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin untuk mengedit postingan ini." },
        { status: 403 }
      );
    }

    const updated = await prisma.postinganCommunity.update({
      where: { idPostingan: id },
      data: {
        judul,
        konten,
        ...(foto !== undefined ? { foto } : {}),
        diubahPada: new Date(),
      },
      include: {
        pelanggan: { select: { namaLengkap: true } },
        _count: { select: { replies: true } },
        likes: {
          where: { idPelanggan: user.idPelanggan },
          select: { idPostLike: true },
        },
      },
    });

    return NextResponse.json({
      message: "Postingan berhasil diperbarui.",
      post: {
        idPostingan: updated.idPostingan,
        idPelanggan: updated.idPelanggan,
        judul: updated.judul,
        konten: updated.konten,
        foto: updated.foto,
        tanggalPost: updated.tanggalPost.toISOString(),
        diubahPada: updated.diubahPada ? updated.diubahPada.toISOString() : null,
        jumlahLikes: updated.jumlahLikes,
        authorName: updated.pelanggan.namaLengkap,
        replyCount: updated._count.replies,
        likedByMe: updated.likes.length > 0,
      },
    });
  } catch (error) {
    console.error("PATCH /api/community/posts/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui postingan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk menghapus postingan." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const existing = await prisma.postinganCommunity.findUnique({
      where: { idPostingan: id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Postingan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.idPelanggan !== user.idPelanggan) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin untuk menghapus postingan ini." },
        { status: 403 }
      );
    }

    await prisma.postinganCommunity.delete({
      where: { idPostingan: id },
    });

    return NextResponse.json({
      message: "Postingan berhasil dihapus.",
      idPostingan: id,
    });
  } catch (error) {
    console.error("DELETE /api/community/posts/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus postingan." },
      { status: 500 }
    );
  }
}
