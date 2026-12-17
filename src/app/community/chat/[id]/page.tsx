import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CommunityChatRoomClient } from "@/components/community/CommunityChatRoomClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ruang Chat Community | Dian Pancing Solo",
};

export default async function CommunityChatRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireAuth(`/community/chat/${id}`);

  const community = await prisma.community.findUnique({
    where: { idCommunity: id },
    include: {
      formCreate: { select: { aturanCommunity: true } },
      members: {
        where: { idPelanggan: user.idPelanggan },
        select: { idCommunityMember: true },
      },
    },
  });

  if (!community) {
    notFound();
  }

  const joined = community.members.length > 0;
  const messages = joined
    ? await prisma.messageCommunity.findMany({
        where: { idCommunity: id },
        include: {
          pelanggan: { select: { namaLengkap: true } },
        },
        orderBy: [{ waktuKirim: "asc" }, { idMessage: "asc" }],
        take: 150,
      })
    : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/community/chat"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7B] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Community
      </Link>

      <CommunityChatRoomClient
        idCommunity={community.idCommunity}
        namaCommunity={community.namaCommunity}
        deskripsi={community.deskripsi}
        aturanCommunity={community.formCreate.aturanCommunity}
        initialJumlahAnggota={community.jumlahAnggota}
        initialJoined={joined}
        initialMessages={messages.map((m) => ({
          idMessage: m.idMessage,
          idCommunity: m.idCommunity,
          idPelanggan: m.idPelanggan,
          senderName: m.pelanggan.namaLengkap,
          isiMessage: m.isiMessage,
          gambar: m.gambar,
          waktuKirim: m.waktuKirim.toISOString(),
        }))}
        currentUserId={user.idPelanggan}
      />
    </div>
  );
}
