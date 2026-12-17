import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function AksesDitolakPage() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#0B2A3C]">
          Akses Ditolak
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Maaf, halaman yang Anda tuju hanya dapat diakses oleh akun dengan peran
          Admin Dian Pancing Solo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B5663]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
