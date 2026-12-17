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
      { error: "Silakan masuk untuk menyukai postingan." },
      { status: 401 }
    );
  }

  try {
    const { id } = await context.params;

    const result = await prisma.$transaction(async (tx) => {
      const post = await tx.postinganCommunity.findUnique({
        where: { idPostingan: id },
        select: { idPostingan: true },
      });

      if (!post) {
        throw new Error("NOT_FOUND");
      }

      const existing = await tx.postLike.findUnique({
        where: {
          idPostingan_idPelanggan: {
            idPostingan: id,
            idPelanggan: user.idPelanggan,
          },
        },
      });

      let liked: boolean;
      if (existing) {
        await tx.postLike.delete({
          where: { idPostLike: existing.idPostLike },
        });
        liked = false;
      } else {
        const idPostLike = await generateId(ID_PREFIX.POST_LIKE, tx);
        await tx.postLike.create({
          data: {
            idPostLike,
            idPostingan: id,
            idPelanggan: user.idPelanggan,
          },
        });
        liked = true;
      }

      const jumlahLikes = await tx.postLike.count({
        where: { idPostingan: id },
      });

      await tx.postinganCommunity.update({
        where: { idPostingan: id },
        data: { jumlahLikes },
      });

      return { liked, jumlahLikes };
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Postingan tidak ditemukan." },
        { status: 404 }
      );
    }
    console.error("POST /api/community/posts/[id]/like error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui suka pada postingan." },
      { status: 500 }
    );
  }
}
