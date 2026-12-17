import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const replies = await prisma.formReplyPostingan.findMany({
    where: { idPostingan: id },
    include: {
      pelanggan: { select: { idPelanggan: true, namaLengkap: true } },
    },
    orderBy: [{ tanggalReply: "asc" }, { idFormReply: "asc" }],
  });

  return NextResponse.json({
    replies: replies.map((r) => ({
      idFormReply: r.idFormReply,
      idPostingan: r.idPostingan,
      idPelanggan: r.idPelanggan,
      authorName: r.pelanggan.namaLengkap,
      isiReply: r.isiReply,
      tanggalReply: r.tanggalReply.toISOString(),
      diubahPada: r.diubahPada ? r.diubahPada.toISOString() : null,
    })),
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk membalas postingan." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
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

    const post = await prisma.postinganCommunity.findUnique({
      where: { idPostingan: id },
      select: { idPostingan: true },
    });

    if (!post) {
      return NextResponse.json(
        { error: "Postingan tidak ditemukan." },
        { status: 404 }
      );
    }

    const reply = await prisma.$transaction(async (tx) => {
      const idFormReply = await generateId(ID_PREFIX.REPLY, tx);
      return tx.formReplyPostingan.create({
        data: {
          idFormReply,
          idPostingan: id,
          idPelanggan: user.idPelanggan,
          isiReply,
        },
        include: {
          pelanggan: { select: { namaLengkap: true } },
        },
      });
    });

    return NextResponse.json(
      {
        message: "Balasan berhasil ditambahkan.",
        reply: {
          idFormReply: reply.idFormReply,
          idPostingan: reply.idPostingan,
          idPelanggan: reply.idPelanggan,
          authorName: reply.pelanggan.namaLengkap,
          isiReply: reply.isiReply,
          tanggalReply: reply.tanggalReply.toISOString(),
          diubahPada: null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/community/posts/[id]/replies error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim balasan." },
      { status: 500 }
    );
  }
}
