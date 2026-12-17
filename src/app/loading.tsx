import { MascotFish } from "@/components/MascotFish";

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[55vh] w-full max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      <div className="rounded-2xl border border-[#D4E4EC] bg-white px-8 py-8 shadow-sm">
        <div className="mx-auto flex w-fit animate-bounce items-center justify-center">
          <MascotFish className="h-24 w-28" mood="swimming" />
        </div>
        <h2 className="mt-3 text-lg font-bold text-[#0B2A3C]">
          Menyiapkan Perlengkapan Pancing...
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Mohon tunggu sebentar, data sedang dimuat dari Dian Pancing Solo.
        </p>
        <div className="mt-4 h-1.5 w-48 overflow-hidden rounded-full bg-[#DCEAF0] mx-auto">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#0E6B7B]" />
        </div>
      </div>
    </div>
  );
}
