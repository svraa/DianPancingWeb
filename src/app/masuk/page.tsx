import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Masuk | Dian Pancing Solo",
  description:
    "Masuk ke akun pelanggan atau admin Dian Pancing Solo untuk berbelanja dan berdiskusi.",
};

export default function MasukPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-md sm:p-8">
        <div className="mb-4 flex flex-col items-center text-center">
          <BrandLogo size="lg" />
          <h1 className="mt-3 text-2xl font-extrabold text-[#0B2A3C]">
            Selamat Datang Kembali
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Masuk ke akun Dian Pancing Solo untuk lanjut belanja dan pantau
            pesanan.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
