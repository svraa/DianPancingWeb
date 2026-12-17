import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateId, ID_PREFIX } from "@/lib/id-generator";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const communities = await prisma.community.findMany({
      include: {
        formCreate: {
          select: { aturanCommunity: true },
        },
        ...(user
          ? {
              members: {
                where: { idPelanggan: user.idPelanggan },
                select: { idCommunityMember: true },
              },
            }
          : {}),
      },
      orderBy: { idCommunity: "asc" },
    });

    const mapped = communities.map((c) => {
      const membersArr =
        "members" in c && Array.isArray(c.members) ? c.members : [];
      return {
        idCommunity: c.idCommunity,
        namaCommunity: c.namaCommunity,
        deskripsi: c.deskripsi,
        aturanCommunity: c.formCreate.aturanCommunity,
        jumlahAnggota: c.jumlahAnggota,
        joined: membersArr.length > 0,
      };
    });

    return NextResponse.json({ communities: mapped });
  } catch (error) {
    console.error("GET /api/community/groups error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar community." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk untuk membuat community baru." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const namaCommunity = String(body?.namaCommunity ?? "").trim();
    const deskripsiCommunity = String(body?.deskripsiCommunity ?? "").trim();
    const aturanCommunity = String(body?.aturanCommunity ?? "").trim();

    if (namaCommunity.length < 3) {
      return NextResponse.json(
        { error: "Nama community minimal 3 karakter." },
        { status: 400 }
      );
    }

    if (deskripsiCommunity.length < 10) {
      return NextResponse.json(
        { error: "Deskripsi community minimal 10 karakter." },
        { status: 400 }
      );
    }

    if (aturanCommunity.length < 5) {
      return NextResponse.json(
        { error: "Aturan community minimal 5 karakter." },
        { status: 400 }
      );
    }

    const existing = await prisma.community.findFirst({
      where: {
        namaCommunity: { equals: namaCommunity, mode: "insensitive" },
      },
      select: { idCommunity: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Nama community sudah digunakan. Silakan pilih nama lain." },
        { status: 409 }
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const idFormCreateCommunity = await generateId(
        ID_PREFIX.CREATE_COMMUNITY,
        tx
      );
      const idCommunity = await generateId(ID_PREFIX.COMMUNITY, tx);
      const idCommunityMember = await generateId(
        ID_PREFIX.COMMUNITY_MEMBER,
        tx
      );

      await tx.formCreateCommunity.create({
        data: {
          idFormCreateCommunity,
          idPelanggan: user.idPelanggan,
          namaCommunity,
          deskripsiCommunity,
          aturanCommunity,
          statusPengajuan: "Disetujui",
        },
      });

      const community = await tx.community.create({
        data: {
          idCommunity,
          namaCommunity,
          deskripsi: deskripsiCommunity,
          jumlahAnggota: 1,
          idFormCreateCommunity,
        },
      });

      await tx.communityMember.create({
        data: {
          idCommunityMember,
          idCommunity: community.idCommunity,
          idPelanggan: user.idPelanggan,
        },
      });

      return community;
    });

    return NextResponse.json(
      {
        message: `Community "${created.namaCommunity}" berhasil dibuat dan Anda otomatis bergabung!`,
        community: {
          idCommunity: created.idCommunity,
          namaCommunity: created.namaCommunity,
          deskripsi: created.deskripsi,
          aturanCommunity,
          jumlahAnggota: created.jumlahAnggota,
          joined: true,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/community/groups error:", error);
    return NextResponse.json(
      { error: "Gagal membuat community baru." },
      { status: 500 }
    );
  }
}
