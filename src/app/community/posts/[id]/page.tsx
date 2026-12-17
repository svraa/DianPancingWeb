import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { PostDetailClient } from "@/components/community/PostDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await prisma.postinganCommunity.findUnique({
    where: { idPostingan: id },
    select: { judul: true },
  });
  return {
    title: post
      ? `${post.judul} | Community Dian Pancing Solo`
      : "Postingan Tidak Ditemukan",
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();

  const post = await prisma.postinganCommunity.findUnique({
    where: { idPostingan: id },
    include: {
      pelanggan: { select: { namaLengkap: true } },
      replies: {
        include: {
          pelanggan: { select: { namaLengkap: true } },
        },
        orderBy: [{ tanggalReply: "asc" }, { idFormReply: "asc" }],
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
  });

  if (!post) {
    notFound();
  }

  const likesArr = "likes" in post && Array.isArray(post.likes) ? post.likes : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/community"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7B] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Feed Community
      </Link>

      <PostDetailClient
        isLoggedIn={Boolean(user)}
        currentUserId={user?.idPelanggan ?? null}
        currentUserRole={user?.role ?? null}
        initialPost={{
          idPostingan: post.idPostingan,
          idPelanggan: post.idPelanggan,
          judul: post.judul,
          konten: post.konten,
          foto: post.foto,
          tanggalPost: post.tanggalPost.toISOString(),
          diubahPada: post.diubahPada ? post.diubahPada.toISOString() : null,
          jumlahLikes: post.jumlahLikes,
          authorName: post.pelanggan.namaLengkap,
          replyCount: post.replies.length,
          likedByMe: likesArr.length > 0,
        }}
        initialReplies={post.replies.map((r) => ({
          idFormReply: r.idFormReply,
          idPostingan: r.idPostingan,
          idPelanggan: r.idPelanggan,
          authorName: r.pelanggan.namaLengkap,
          isiReply: r.isiReply,
          tanggalReply: r.tanggalReply.toISOString(),
          diubahPada: r.diubahPada ? r.diubahPada.toISOString() : null,
        }))}
      />
    </div>
  );
}
