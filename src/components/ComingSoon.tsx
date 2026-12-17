import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { MascotFish } from "@/components/MascotFish";

export function ComingSoon({
  title,
  description,
  badge = "Segera hadir",
}: {
  title: string;
  description: string;
  badge?: string;
}) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-14 text-center">
      <div className="w-full rounded-2xl border border-[#D4E4EC] bg-white p-8 shadow-sm sm:p-10">
        <div className="mx-auto flex w-fit items-center justify-center rounded-2xl bg-[#EAF4F8] p-4">
          <MascotFish className="h-24 w-28" />
        </div>

        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-bold text-amber-800">
          <Clock className="h-3.5 w-3.5" />
          {badge}
        </span>

        <h1 className="mt-3 text-2xl font-extrabold text-[#0B2A3C] sm:text-3xl">
          {title}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          {description}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B5663]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
