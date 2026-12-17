import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { InteractiveWaterBg } from "@/components/layout/InteractiveWaterBg";
import { OnboardingModal } from "@/components/OnboardingModal";
import { FishieyChatbot } from "@/components/chatbot/FishieyChatbot";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Dian Pancing Solo | Alat Pancing Lengkap & Community Pemancing",
  description:
    "Toko alat pancing terlengkap di Surakarta sejak 2015. Belanja joran, reel, umpan buatan, umpan racikan UMKM, dan bergabung dengan komunitas pemancing.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let user = null;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }

  const headerUser = user
    ? {
        idPelanggan: user.idPelanggan,
        namaLengkap: user.namaLengkap,
        email: user.email,
        role: user.role,
        isAffiliator: user.isAffiliator,
        cartCount: user.cartCount,
      }
    : null;

  return (
    <html lang="id" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="relative flex min-h-dvh flex-col overflow-x-clip bg-[#EFF6FA] text-[#0B2A3C]">
        <InteractiveWaterBg />
        <OnboardingModal />
        <SiteHeader user={headerUser} />
        <main className="min-w-0 flex-1 pb-24 animate-fade-up sm:pb-20">{children}</main>
        <SiteFooter />
        <FishieyChatbot />
      </body>
    </html>
  );
}
