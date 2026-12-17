"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, LogIn, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  ExpressiveCuteyFish,
  type FishMood,
} from "@/components/auth/ExpressiveCuteyFish";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [mood, setMood] = useState<FishMood>("normal");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMood("error");
      setError(
        "Waduh, sepertinya ada yang salah. Format email belum valid, yuk periksa kembali!"
      );
      return;
    }

    if (password.length < 1) {
      setMood("error");
      setError(
        "Waduh, sepertinya ada yang salah. Kata sandi wajib diisi!"
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMood("error");
        setError(
          data.error
            ? `Waduh, sepertinya ada yang salah. ${data.error}`
            : "Waduh, sepertinya ada yang salah. Yuk, periksa kembali data kamu!"
        );
        setLoading(false);
        return;
      }

      setMood("success");
      setSuccessMsg(
        data.user?.role === "ADMIN"
          ? "Berhasil masuk sebagai Admin! Mengarahkan ke Panel Admin..."
          : "Berhasil masuk! Mengarahkan ke halaman utama..."
      );

      const destination =
        data.user?.role === "ADMIN"
          ? "/admin"
          : nextPath.startsWith("/") && !nextPath.startsWith("//")
            ? nextPath
            : "/";

      window.setTimeout(() => {
        router.push(destination);
        router.refresh();
      }, 450);
    } catch {
      setMood("error");
      setError("Koneksi bermasalah. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <ExpressiveCuteyFish mood={mood} />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm font-semibold text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
          >
            Alamat Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onFocus={() => {
              if (mood !== "success") setMood("typing");
            }}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
              setMood("typing");
            }}
            placeholder="contoh: budi@dianpancing.test"
            className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:outline-none focus:ring-2 focus:ring-[#0E6B7B]/20"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
          >
            Kata Sandi
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onFocus={() => {
                if (mood !== "success") setMood("typing");
              }}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
                setMood("typing");
              }}
              placeholder="Masukkan kata sandi"
              className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:outline-none focus:ring-2 focus:ring-[#0E6B7B]/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B2A3C]"
              aria-label={showPassword ? "Sembunyikan sandi" : "Lihat sandi"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0E6B7B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B5663] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" />
          {loading ? "Sedang Masuk..." : "Masuk ke Akun"}
        </button>

        <div className="rounded-xl border border-[#DCEAF0] bg-[#F4FAFC] p-3 text-xs text-slate-600">
          <p className="font-semibold text-[#0B2A3C]">Akun Demo Cepat:</p>
          <p className="mt-1">
            Pelanggan: <code>budi@dianpancing.test</code> /{" "}
            <code>Pelanggan123!</code>
          </p>
          <p>
            Admin: <code>admin@dianpancing.test</code> / <code>Admin123!</code>
          </p>
        </div>

        <p className="text-center text-sm text-slate-600">
          Belum punya akun?{" "}
          <Link
            href="/daftar"
            className="font-semibold text-[#0E6B7B] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </form>
    </div>
  );
}
