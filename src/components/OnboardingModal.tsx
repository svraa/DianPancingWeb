"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Users, X, Sparkles } from "lucide-react";

const STORAGE_KEY = "dps_onboarded_v1";

export function OnboardingModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const seen = window.localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        const timer = window.setTimeout(() => setOpen(true), 350);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Abaikan jika storage diblokir
    }

    function handleReplay() {
      setOpen(true);
    }
    window.addEventListener("dps:open-onboarding", handleReplay);
    return () =>
      window.removeEventListener("dps:open-onboarding", handleReplay);
  }, []);

  useEffect(() => {
    function handleReplay() {
      setOpen(true);
    }
    window.addEventListener("dps:open-onboarding", handleReplay);
    return () =>
      window.removeEventListener("dps:open-onboarding", handleReplay);
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#0B2A3C]/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="animate-fade-up relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/20 bg-white shadow-2xl sm:rounded-3xl">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Lewati sambutan"
          className="absolute right-3 top-3 z-30 inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[#0B2A3C]/70 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0B2A3C]"
        >
          Lewati
          <X className="h-3.5 w-3.5" />
        </button>

        {/* Aquatic Stage with Jumping CuteyFish + Water Splash */}
        <div className="relative flex h-56 flex-col items-center justify-end overflow-hidden bg-gradient-to-b from-[#0B2A3C] via-[#0E5668] to-[#0E6B7B] px-6 pt-8">
          {/* Bubbles */}
          <span className="animate-bubble absolute left-12 bottom-8 h-3 w-3 rounded-full bg-white/30" />
          <span
            className="animate-bubble absolute right-14 bottom-10 h-2.5 w-2.5 rounded-full bg-white/25"
            style={{ animationDelay: "1.2s" }}
          />

          {/* Jumping Fish */}
          <div className="animate-fish-jump relative z-10 h-32 w-48">
            <Image
              src="/images/cutey-fish.png"
              alt="Maskot CuteyFish Dian Pancing Solo"
              fill
              sizes="192px"
              className="object-contain drop-shadow-lg"
              priority
            />
          </div>

          {/* Water Splash Droplets */}
          <svg
            viewBox="0 0 240 50"
            className="animate-splash-burst pointer-events-none absolute bottom-5 z-20 h-12 w-56"
            aria-hidden="true"
          >
            <circle cx="52" cy="24" r="5" fill="#BEEAF4" />
            <circle cx="72" cy="14" r="3.5" fill="#FFFFFF" />
            <circle cx="168" cy="16" r="4" fill="#FFFFFF" />
            <circle cx="188" cy="26" r="5.5" fill="#BEEAF4" />
            <path
              d="M62 38 Q95 16 120 34 Q145 16 178 38"
              stroke="#E0F7FA"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>

          {/* Animated Water Surface */}
          <svg
            viewBox="0 0 600 60"
            preserveAspectRatio="none"
            className="animate-wave-slow relative z-20 h-10 w-[112%]"
            aria-hidden="true"
          >
            <path
              d="M0,25 C120,48 240,2 360,25 C480,48 540,10 600,25 L600,60 L0,60 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>

        {/* Welcome Text & CTAs */}
        <div className="px-6 pb-7 pt-3 text-center sm:px-8">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4F8] px-3 py-1 text-[11px] font-bold text-[#0E6B7B]">
            <Sparkles className="h-3.5 w-3.5 text-[#F7941D]" />
            Terpercaya Sejak 2015 • Surakarta
          </span>

          <h2
            id="onboarding-title"
            className="mt-3 text-2xl font-extrabold text-[#0B2A3C]"
          >
            Selamat Datang di Dian Pancing Solo!
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Temukan perlengkapan memancing terbaik dan bergabung dengan komunitas
            pemancing di sini.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href="/produk"
              onClick={dismiss}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F7941D] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0800E]"
            >
              <ShoppingBag className="h-4 w-4" />
              Mulai Belanja
            </Link>
            <Link
              href="/community"
              onClick={dismiss}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B5663]"
            >
              <Users className="h-4 w-4" />
              Jelajahi Community
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
