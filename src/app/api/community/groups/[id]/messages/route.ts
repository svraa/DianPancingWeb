import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

async function checkMembership(idCommunity: string, idPelanggan: string) {
  const member = await prisma.communityMember.findUnique({
    where: {
      idCommunity_idPelanggan: { idCommunity, idPelanggan },
    },
  });
  return Boolean(member);
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk mengakses chat community." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const community = await prisma.community.findUnique({
    where: { idCommunity: id },
    select: { idCommunity: true, jumlahAnggota: true },
  });

  if (!community) {
    return NextResponse.json(
      { error: "Community tidak ditemukan." },
      { status: 404 }
    );
  }

  const isMember = await checkMembership(id, user.idPelanggan);
  if (!isMember) {
    return NextResponse.json(
      {
        error:
          "Anda harus bergabung ke community ini terlebih dahulu untuk melihat chat.",
      },
      { status: 403 }
    );
  }

  const messages = await prisma.messageCommunity.findMany({
    where: { idCommunity: id },
    include: {
      pelanggan: { select: { idPelanggan: true, namaLengkap: true } },
    },
    orderBy: [{ waktuKirim: "asc" }, { idMessage: "asc" }],
    take: 150,
  });

  return NextResponse.json({
    jumlahAnggota: community.jumlahAnggota,
    messages: messages.map((m) => ({
      idMessage: m.idMessage,
      idCommunity: m.idCommunity,
      idPelanggan: m.idPelanggan,
      senderName: m.pelanggan.namaLengkap,
      isiMessage: m.isiMessage,
      gambar: m.gambar,
      waktuKirim: m.waktuKirim.toISOString(),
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
      { error: "Silakan masuk untuk mengirim pesan chat." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;
    const community = await prisma.community.findUnique({
      where: { idCommunity: id },
      select: { idCommunity: true },
    });

    if (!community) {
      return NextResponse.json(
        { error: "Community tidak ditemukan." },
        { status: 404 }
      );
    }

    const isMember = await checkMembership(id, user.idPelanggan);
    if (!isMember) {
      return NextResponse.json(
        {
          error:
            "Anda harus bergabung ke community ini terlebih dahulu untuk mengirim pesan.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const isiMessage = String(body?.isiMessage ?? "").trim();
    const gambar =
      typeof body?.gambar === "string" && body.gambar.trim()
        ? body.gambar.trim()
        : null;

    if (!isiMessage && !gambar) {
      return NextResponse.json(
        { error: "Tulis pesan teks atau lampirkan gambar terlebih dahulu." },
        { status: 400 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const idMessage = await generateId(ID_PREFIX.MESSAGE, tx);
      return tx.messageCommunity.create({
        data: {
          idMessage,
          idCommunity: id,
          idPelanggan: user.idPelanggan,
          isiMessage: isiMessage || "(Mengirim gambar)",
          gambar,
        },
        include: {
          pelanggan: { select: { namaLengkap: true } },
        },
      });
    });

    return NextResponse.json(
      {
        message: {
          idMessage: created.idMessage,
          idCommunity: created.idCommunity,
          idPelanggan: created.idPelanggan,
          senderName: created.pelanggan.namaLengkap,
          isiMessage: created.isiMessage,
          gambar: created.gambar,
          waktuKirim: created.waktuKirim.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/community/groups/[id]/messages error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pesan chat." },
      { status: 500 }
    );
  }
}
