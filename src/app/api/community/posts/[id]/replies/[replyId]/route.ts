import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; replyId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk mengubah balasan." },
      { status: 401 }
    );
  }

  try {
    const { id, replyId } = await context.params;
    const body = await request.json();
    const isiReply = String(body?.isiReply ?? "").trim();

    if (!isiReply) {
      return NextResponse.json(
        { error: "Isi balasan tidak boleh kosong." },
        { status: 400 }
      );
    }

    if (isiReply.length > 500) {
      return NextResponse.json(
        { error: "Isi balasan maksimal 500 karakter." },
        { status: 400 }
      );
    }

    const existing = await prisma.formReplyPostingan.findUnique({
      where: { idFormReply: replyId },
    });

    if (!existing || existing.idPostingan !== id) {
      return NextResponse.json(
        { error: "Balasan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.idPelanggan !== user.idPelanggan) {
      return NextResponse.json(
        { error: "Anda hanya dapat mengedit balasan milik Anda sendiri." },
        { status: 403 }
      );
    }

    const updated = await prisma.formReplyPostingan.update({
      where: { idFormReply: replyId },
      data: {
        isiReply,
        diubahPada: new Date(),
      },
      include: {
        pelanggan: { select: { namaLengkap: true } },
      },
    });

    return NextResponse.json({
      message: "Balasan berhasil diperbarui.",
      reply: {
        idFormReply: updated.idFormReply,
        idPostingan: updated.idPostingan,
        idPelanggan: updated.idPelanggan,
        authorName: updated.pelanggan.namaLengkap,
        isiReply: updated.isiReply,
        tanggalReply: updated.tanggalReply.toISOString(),
        diubahPada: updated.diubahPada ? updated.diubahPada.toISOString() : null,
      },
    });
  } catch (error) {
    console.error(
      "PATCH /api/community/posts/[id]/replies/[replyId] error:",
      error
    );
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan balasan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; replyId: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk menghapus balasan." },
      { status: 401 }
    );
  }

  try {
    const { id, replyId } = await context.params;
    const existing = await prisma.formReplyPostingan.findUnique({
      where: { idFormReply: replyId },
    });

    if (!existing || existing.idPostingan !== id) {
      return NextResponse.json(
        { error: "Balasan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      existing.idPelanggan !== user.idPelanggan &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { error: "Anda hanya dapat menghapus balasan milik Anda sendiri." },
        { status: 403 }
      );
    }

    await prisma.formReplyPostingan.delete({
      where: { idFormReply: replyId },
    });

    const replyCount = await prisma.formReplyPostingan.count({
      where: { idPostingan: id },
    });

    return NextResponse.json({
      message: "Balasan berhasil dihapus.",
      deletedId: replyId,
      replyCount,
    });
  } catch (error) {
    console.error(
      "DELETE /api/community/posts/[id]/replies/[replyId] error:",
      error
    );
    return NextResponse.json(
      { error: "Gagal menghapus balasan." },
      { status: 500 }
    );
  }
}
