import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Daftar Akun | Dian Pancing Solo",
  description:
    "Buat akun baru Dian Pancing Solo untuk belanja alat pancing dan gabung komunitas.",
};

export default function DaftarPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-md sm:p-8">
        <div className="mb-4 flex flex-col items-center text-center">
          <BrandLogo size="lg" />
          <h1 className="mt-3 text-2xl font-extrabold text-[#0B2A3C]">
            Daftar Akun Baru
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Nikmati belanja alat pancing langsung dari Solo, voucher hemat, dan
            komunitas pemancing.
          </p>
        </div>

        <RegisterForm />
      </div>
    </div>
  );
}
