import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk bergabung ke community." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;

    const result = await prisma.$transaction(async (tx) => {
      const community = await tx.community.findUnique({
        where: { idCommunity: id },
      });

      if (!community) {
        throw new Error("NOT_FOUND");
      }

      const existing = await tx.communityMember.findUnique({
        where: {
          idCommunity_idPelanggan: {
            idCommunity: id,
            idPelanggan: user.idPelanggan,
          },
        },
      });

      if (existing) {
        return {
          alreadyJoined: true,
          jumlahAnggota: community.jumlahAnggota,
          namaCommunity: community.namaCommunity,
        };
      }

      const idCommunityMember = await generateId(
        ID_PREFIX.COMMUNITY_MEMBER,
        tx
      );
      await tx.communityMember.create({
        data: {
          idCommunityMember,
          idCommunity: id,
          idPelanggan: user.idPelanggan,
        },
      });

      const jumlahAnggota = await tx.communityMember.count({
        where: { idCommunity: id },
      });

      await tx.community.update({
        where: { idCommunity: id },
        data: { jumlahAnggota },
      });

      return {
        alreadyJoined: false,
        jumlahAnggota,
        namaCommunity: community.namaCommunity,
      };
    });

    return NextResponse.json({
      message: result.alreadyJoined
        ? `Anda sudah menjadi anggota ${result.namaCommunity}.`
        : `Berhasil bergabung ke ${result.namaCommunity}!`,
      joined: true,
      jumlahAnggota: result.jumlahAnggota,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Community tidak ditemukan." },
        { status: 404 }
      );
    }
    console.error("POST /api/community/groups/[id]/join error:", error);
    return NextResponse.json(
      { error: "Gagal bergabung ke community." },
      { status: 500 }
    );
  }
}
