import Link from "next/link";
import { Home, ShoppingBag } from "lucide-react";
import { MascotFish } from "@/components/MascotFish";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full rounded-2xl border border-[#D4E4EC] bg-white p-8 shadow-sm sm:p-10">
        <div className="mx-auto flex w-fit items-center justify-center rounded-2xl bg-[#EAF4F8] p-5">
          <MascotFish className="h-28 w-32" mood="confused" />
        </div>

        <p className="mt-5 text-sm font-extrabold uppercase tracking-widest text-[#F7941D]">
          Error 404
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#0B2A3C] sm:text-3xl">
          Waduh, Spot Halaman Tidak Ditemukan!
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-slate-600">
          Ikan bertopi kami sudah mencari ke seluruh muara, tapi halaman yang
          Anda tuju tidak tersedia atau sudah dipindahkan.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B5663]"
          >
            <Home className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/produk"
            className="inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E0800E]"
          >
            <ShoppingBag className="h-4 w-4" />
            Lihat Produk
          </Link>
        </div>
      </div>
    </div>
  );
}
