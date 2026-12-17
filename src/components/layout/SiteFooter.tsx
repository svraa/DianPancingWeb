import Link from "next/link";
import { MapPin, Clock, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ReplayOnboardingButton } from "@/components/ReplayOnboardingButton";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#0B2A3C] text-slate-200">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            <BrandLogo size="md" />
            <div>
              <h2 className="text-lg font-extrabold text-white">
                Dian Pancing Solo
              </h2>
              <p className="text-xs text-[#9AD3DF]">Terpercaya Sejak 2015</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Toko perlengkapan pancing lengkap &amp; komunitas pemancing langsung
            dari Surakarta. Harga transparan tanpa perlu menunggu balasan chat.
          </p>
        </div>

        {/* Alamat & Jam Buka */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Toko Surakarta
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F7941D]" />
              <span>Jl. Slamet Riyadi No. 214, Surakarta, Jawa Tengah</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F7941D]" />
              <span>Buka setiap hari 08.00–20.00 WIB</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F7941D]" />
              <span>Layanan Pelanggan: (0271) 712-890</span>
            </li>
          </ul>
        </div>

        {/* Akses Cepat */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Akses Cepat
          </h3>
          <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm">
            <li>
              <Link href="/" className="text-slate-300 transition hover:text-[#F7941D]">
                Beranda
              </Link>
            </li>
            <li>
              <Link href="/produk" className="text-slate-300 transition hover:text-[#F7941D]">
                Katalog Alat Pancing
              </Link>
            </li>
            <li>
              <Link href="/rekomendasi" className="text-slate-300 transition hover:text-[#F7941D]">
                Rekomendasi AI Pemancing
              </Link>
            </li>
            <li>
              <Link href="/#voucher-spesial" className="text-slate-300 transition hover:text-[#F7941D]">
                Voucher Diskon &amp; Ongkir
              </Link>
            </li>
            <li>
              <Link href="/community" className="text-slate-300 transition hover:text-[#F7941D]">
                Community &amp; Chat Pemancing
              </Link>
            </li>
          </ul>
        </div>

        {/* Akun & Pembayaran */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Belanja Aman
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/pesanan" className="text-slate-300 transition hover:text-[#F7941D]">
                Lacak Status Pesanan
              </Link>
            </li>
            <li>
              <Link href="/affiliator" className="text-slate-300 transition hover:text-[#F7941D]">
                Program Affiliator
              </Link>
            </li>
            <li>
              <Link href="/daftar" className="text-slate-300 transition hover:text-[#F7941D]">
                Daftar Akun Baru
              </Link>
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-[#9AD3DF]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#F7941D]" />
            <span>Pembayaran Virtual Account &amp; Produk UMKM ber-HAKI</span>
          </div>
          <div className="mt-3">
            <ReplayOnboardingButton />
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#08202E]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <p>&copy; {new Date().getFullYear()} Dian Pancing Solo. Seluruh hak cipta dilindungi.</p>
          <p>Minor Project Information Systems — Binus University</p>
        </div>
      </div>
    </footer>
  );
}
