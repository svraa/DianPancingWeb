"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Ticket,
  Sparkles,
  Store,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";

const ADMIN_MENU = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/produk", label: "Produk & Stok", icon: Package },
  { href: "/admin/pesanan", label: "Pesanan", icon: ClipboardList },
  { href: "/admin/voucher", label: "Voucher", icon: Ticket },
  { href: "/admin/laporan", label: "Laporan & Ringkasan AI", icon: Sparkles },
];

export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const navLinks = (
    <nav className="space-y-1.5" aria-label="Navigasi Admin">
      {ADMIN_MENU.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileNavOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
              active
                ? "bg-[#0E6B7B] text-white shadow-xs"
                : "text-slate-200 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                active ? "text-[#F7941D]" : "text-[#9AD3DF]"
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-[calc(100dvh-140px)] w-full flex-col lg:flex-row">
      {/* Mobile Admin Topbar */}
      <div className="flex items-center justify-between border-b border-[#D4E4EC] bg-[#0B2A3C] px-4 py-3 text-white lg:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#F7941D]" />
          <span className="truncate text-sm font-extrabold">
            Panel Admin Solo
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10"
          aria-label="Menu Admin"
          aria-expanded={mobileNavOpen}
        >
          {mobileNavOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Slide Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu Navigasi Admin">
          <div
            className="fixed inset-0 bg-[#0B2A3C]/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col justify-between overflow-y-auto bg-[#0B2A3C] p-5 text-white shadow-2xl">
            <div>
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F7941D] text-white">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">Panel Admin</p>
                    <p className="truncate text-[11px] text-[#9AD3DF]">
                      {adminName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Tutup Menu Admin"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {navLinks}
            </div>

            <div className="mt-6 border-t border-white/10 pt-4">
              <Link
                href="/"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                <Store className="h-4 w-4 text-[#F7941D]" />
                Kembali ke Toko
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-[260px] shrink-0 flex-col justify-between bg-[#0B2A3C] p-5 text-white lg:flex">
        <div>
          <div className="mb-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F7941D] text-white">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold">Panel Admin</p>
                <p className="truncate text-[11px] text-[#9AD3DF]">
                  {adminName}
                </p>
              </div>
            </div>
            <p className="mt-2 truncate text-[11px] text-slate-400">
              {adminEmail}
            </p>
          </div>

          {navLinks}
        </div>

        <div className="border-t border-white/10 pt-4">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-bold text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            <Store className="h-4 w-4 text-[#F7941D]" />
            Kembali ke Toko
          </Link>
        </div>
      </aside>

      {/* Main Admin Workspace (centered with reasonable max-width on ultrawide) */}
      <div className="min-w-0 flex-1 overflow-x-clip p-4 pb-20 sm:p-6 lg:p-8 lg:pb-10">
        <div className="mx-auto min-w-0 max-w-[1200px]">{children}</div>
      </div>
    </div>
  );
}
