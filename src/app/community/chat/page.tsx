import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CommunityDirectoryClient } from "@/components/community/CommunityDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daftar & Chat Community | Dian Pancing Solo",
};

export default async function CommunityChatDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ buat?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();

  const communities = await prisma.community.findMany({
    include: {
      formCreate: { select: { aturanCommunity: true } },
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

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/community"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6B7B] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Feed Community
      </Link>

      <CommunityDirectoryClient
        initialCommunities={mapped}
        isLoggedIn={Boolean(user)}
        defaultShowCreate={params.buat === "1"}
      />
    </div>
  );
}
