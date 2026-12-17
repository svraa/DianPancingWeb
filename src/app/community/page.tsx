import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CommunityFeedClient } from "@/components/community/CommunityFeedClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Community Pemancing | Dian Pancing Solo",
  description:
    "Feed diskusi pemancing, berbagi foto tangkapan, dan ruang chat komunitas regional.",
};

export default async function CommunityPage() {
  const user = await getCurrentUser();

  const [totalCount, posts, communities] = await Promise.all([
    prisma.postinganCommunity.count(),
    prisma.postinganCommunity.findMany({
      take: 5,
      include: {
        pelanggan: { select: { namaLengkap: true } },
        _count: { select: { replies: true } },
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
    prisma.community.findMany({
      include: user
        ? {
            members: {
              where: { idPelanggan: user.idPelanggan },
              select: { idCommunityMember: true },
            },
          }
        : undefined,
      orderBy: { idCommunity: "asc" },
    }),
  ]);

  const initialPosts = posts.map((p) => {
    const likesArr = "likes" in p && Array.isArray(p.likes) ? p.likes : [];
    return {
      idPostingan: p.idPostingan,
      idPelanggan: p.idPelanggan,
      judul: p.judul,
      konten: p.konten,
      foto: p.foto,
      tanggalPost: p.tanggalPost.toISOString(),
      jumlahLikes: p.jumlahLikes,
      authorName: p.pelanggan.namaLengkap,
      replyCount: p._count.replies,
      likedByMe: likesArr.length > 0,
    };
  });

  const communitySummaries = communities.map((c) => {
    const membersArr =
      "members" in c && Array.isArray(c.members) ? c.members : [];
    return {
      idCommunity: c.idCommunity,
      namaCommunity: c.namaCommunity,
      deskripsi: c.deskripsi,
      jumlahAnggota: c.jumlahAnggota,
      joined: membersArr.length > 0,
    };
  });

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <CommunityFeedClient
        initialPosts={initialPosts}
        initialHasMore={initialPosts.length < totalCount}
        isLoggedIn={Boolean(user)}
        userName={user?.namaLengkap ?? null}
        communities={communitySummaries}
      />
    </div>
  );
}
