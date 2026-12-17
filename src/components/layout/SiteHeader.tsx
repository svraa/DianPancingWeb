"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  MessageCircle,
  ShoppingCart,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  ShieldCheck,
  Award,
  Package,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export interface HeaderUser {
  idPelanggan: string;
  namaLengkap: string;
  email: string;
  role: "PELANGGAN" | "ADMIN";
  isAffiliator: boolean;
  cartCount: number;
}

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Produk" },
  { href: "/rekomendasi", label: "Rekomendasi AI" },
  { href: "/community", label: "Community" },
  { href: "/pesanan", label: "Pesanan" },
];

export function SiteHeader({ user }: { user: HeaderUser | null }) {
  const pathname = usePathname();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileOpen(false);
    if (q) {
      router.push(`/produk?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/produk");
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setProfileOpen(false);
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const cartCount = user?.cartCount ?? 0;
  const cartBadgeLabel = cartCount > 99 ? "99+" : String(cartCount);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0B2A3C] text-white shadow-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
        {/* Logo & Brand */}
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-xl pr-1 transition hover:opacity-90 sm:gap-2.5"
        >
          <BrandLogo size="md" />
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-extrabold tracking-tight text-white sm:text-lg">
              Dian Pancing Solo
            </span>
            <span className="hidden truncate text-[11px] font-medium text-[#9AD3DF] sm:block">
              Terpercaya Sejak 2015
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Menu Utama">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#0E6B7B] text-white shadow-sm"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Search Bar Desktop */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-md flex-1 items-center md:flex"
          role="search"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari joran, reel, umpan, senar PE..."
              className="w-full rounded-xl border border-white/15 bg-white/10 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-300 focus:border-[#F7941D] focus:bg-white focus:text-[#0B2A3C] focus:placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Chat Community Icon */}
          <Link
            href="/community/chat"
            title="Chat Community Pemancing"
            aria-label="Chat Community Pemancing"
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition ${
              isActive("/community/chat")
                ? "bg-[#0E6B7B] text-white"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <MessageCircle className="h-5 w-5" />
          </Link>

          {/* Keranjang Icon + Badge */}
          <Link
            href="/keranjang"
            title={`Keranjang Belanja (${cartCount} item)`}
            aria-label={`Keranjang Belanja (${cartCount} item)`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition ${
              isActive("/keranjang")
                ? "bg-[#0E6B7B] text-white"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <ShoppingCart className="h-5 w-5 shrink-0" />
            <span
              data-testid="cart-badge"
              className="pointer-events-none absolute -right-1.5 -top-1.5 z-10 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F7941D] px-1 text-[9.5px] font-extrabold leading-none tracking-tight text-white shadow-sm ring-2 ring-[#0B2A3C]"
            >
              {cartBadgeLabel}
            </span>
          </Link>

          {/* Profil / Masuk Icon (Mobile < sm) */}
          <Link
            href={user ? "/profil" : "/masuk"}
            title={user ? "Profil Saya" : "Masuk"}
            aria-label={user ? "Profil Saya" : "Masuk ke Akun"}
            className={`flex h-11 w-11 items-center justify-center rounded-xl transition sm:hidden ${
              isActive("/profil") || isActive("/masuk")
                ? "bg-[#0E6B7B] text-white"
                : "bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <User className="h-5 w-5" />
          </Link>

          {/* Auth Buttons or Profile Menu (Desktop) */}
          <div className="hidden items-center gap-2 sm:flex">
            {!user ? (
              <>
                <Link
                  href="/masuk"
                  className="rounded-xl border border-white/25 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  className="rounded-xl bg-[#F7941D] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#E0800E]"
                >
                  Daftar
                </Link>
              </>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#0B5663]"
                  aria-expanded={profileOpen}
                >
                  <User className="h-4 w-4" />
                  <span className="max-w-[130px] truncate">
                    {user.namaLengkap.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-4 w-4 opacity-80" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#D4E4EC] bg-white p-2 text-[#0B2A3C] shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="truncate text-sm font-bold">
                        {user.namaLengkap}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-[#EAF4F8] px-2 py-0.5 text-[10px] font-semibold text-[#0E6B7B]">
                          {user.role === "ADMIN" ? "Admin Toko" : "Pelanggan"}
                        </span>
                        {user.isAffiliator && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            Affiliator
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/profil"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F2F8FB]"
                      >
                        <User className="h-4 w-4 text-[#0E6B7B]" />
                        Profil Akun
                      </Link>
                      <Link
                        href="/pesanan"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F2F8FB]"
                      >
                        <Package className="h-4 w-4 text-[#0E6B7B]" />
                        Pesanan Saya
                      </Link>
                      <Link
                        href="/affiliator"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#F2F8FB]"
                      >
                        <Award className="h-4 w-4 text-[#F7941D]" />
                        {user.isAffiliator ? "Dashboard Affiliator" : "Daftar Affiliator"}
                      </Link>
                      {user.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#0E6B7B] hover:bg-[#F2F8FB]"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Panel Admin
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                      >
                        <LogOut className="h-4 w-4" />
                        {loggingOut ? "Keluar..." : "Keluar"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white lg:hidden"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar (dedicated row on < md) */}
      <div className="border-t border-white/10 bg-[#082231] px-3 py-2 md:hidden">
        <form onSubmit={handleSearch} role="search">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari joran, reel, umpan, senar PE..."
              className="h-11 w-full rounded-xl border border-white/15 bg-white/10 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-300 focus:border-[#F7941D] focus:bg-white focus:text-[#0B2A3C] focus:outline-none"
            />
          </div>
        </form>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#082231] px-4 py-4 lg:hidden">

          <nav className="grid gap-1" aria-label="Menu Mobile">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    active
                      ? "bg-[#0E6B7B] text-white"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-white/10 pt-3">
            {!user ? (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/masuk"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-white/25 py-2 text-center text-sm font-semibold text-white"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#F7941D] py-2 text-center text-sm font-semibold text-white"
                >
                  Daftar
                </Link>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="px-2 py-1 text-xs text-[#9AD3DF]">
                  Masuk sebagai <strong className="text-white">{user.namaLengkap}</strong>
                </div>
                <Link
                  href="/profil"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  Profil Akun
                </Link>
                <Link
                  href="/affiliator"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3.5 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  Program Affiliator
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3.5 py-2 text-sm font-semibold text-[#F7941D] hover:bg-white/10"
                  >
                    Panel Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="w-full rounded-xl px-3.5 py-2 text-left text-sm font-semibold text-red-300 hover:bg-red-500/20"
                >
                  {loggingOut ? "Keluar..." : "Keluar"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
