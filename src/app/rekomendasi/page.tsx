import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { RekomendasiClient } from "@/components/rekomendasi/RekomendasiClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rekomendasi AI Alat Pancing | Dian Pancing Solo",
  description:
    "Kuesioner pintar untuk merekomendasikan joran, reel, senar, dan umpan dari katalog Dian Pancing Solo.",
};

export default async function RekomendasiPage() {
  const user = await getCurrentUser();

  const history = user
    ? await prisma.personalisasiRekomendasi.findMany({
        where: { idPelanggan: user.idPelanggan },
        orderBy: { createdAt: "desc" },
        take: 6,
      })
    : [];

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl bg-[#0B2A3C] p-6 text-white shadow-sm sm:p-8">
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7941D] text-white">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9AD3DF]">
              Asisten Pemancing Pintar
            </span>
            <h1 className="mt-0.5 text-2xl font-extrabold sm:text-3xl">
              Rekomendasi Alat &amp; Umpan Pancing AI
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-200">
              Isi kuesioner singkat di bawah ini. Kami akan mencocokkan lokasi,
              target ikan, teknik, pengalaman, dan anggaran Anda dengan produk
              asli di katalog Dian Pancing Solo.
            </p>
          </div>
        </div>
      </div>

      <RekomendasiClient
        isLoggedIn={Boolean(user)}
        initialHistory={history.map((h) => ({
          idPersonalisasi: h.idPersonalisasi,
          lokasiMancing: h.lokasiMancing,
          teknikMancing: h.teknikMancing,
          rekomendasiAlat: h.rekomendasiAlat,
          rekomendasiUmpan: h.rekomendasiUmpan,
          createdAt: h.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
