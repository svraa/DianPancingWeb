"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  UserPlus,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  ExpressiveCuteyFish,
  type FishMood,
} from "@/components/auth/ExpressiveCuteyFish";

export function RegisterForm() {
  const router = useRouter();

  const [namaLengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [nomorTelepon, setNomorTelepon] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [mood, setMood] = useState<FishMood>("normal");
  const [loading, setLoading] = useState(false);

  function handleInputChange(setter: (v: string) => void, val: string) {
    setter(val);
    if (error) setError(null);
    if (mood !== "success") setMood("typing");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (namaLengkap.trim().length < 2) {
      setMood("error");
      setError(
        "Waduh, sepertinya ada yang salah. Nama lengkap minimal 2 karakter!"
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMood("error");
      setError(
        "Waduh, sepertinya ada yang salah. Format alamat email tidak valid!"
      );
      return;
    }

    const cleanPhone = nomorTelepon.trim().replace(/[\s-]/g, "");
    if (!/^(\+62|0)[0-9]{8,14}$/.test(cleanPhone)) {
      setMood("error");
      setError(
        "Waduh, sepertinya ada yang salah. Format nomor telepon Indonesia belum sesuai!"
      );
      return;
    }

    if (password.length < 8) {
      setMood("error");
      setError(
        "Waduh, sepertinya ada yang salah. Kata sandi minimal 8 karakter!"
      );
      return;
    }

    if (password !== konfirmasiPassword) {
      setMood("error");
      setError(
        "Waduh, sepertinya ada yang salah. Konfirmasi kata sandi tidak cocok!"
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaLengkap,
          email,
          nomorTelepon,
          password,
        }),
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
        data.message || "Pendaftaran berhasil! Mengarahkan ke beranda..."
      );
      window.setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 500);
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
            htmlFor="namaLengkap"
            className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
          >
            Nama Lengkap
          </label>
          <input
            id="namaLengkap"
            name="namaLengkap"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            value={namaLengkap}
            onFocus={() => {
              if (mood !== "success") setMood("typing");
            }}
            onChange={(e) => handleInputChange(setNamaLengkap, e.target.value)}
            placeholder="Nama sesuai KTP / panggilan"
            className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:outline-none focus:ring-2 focus:ring-[#0E6B7B]/20"
          />
        </div>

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
            onChange={(e) => handleInputChange(setEmail, e.target.value)}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:outline-none focus:ring-2 focus:ring-[#0E6B7B]/20"
          />
        </div>

        <div>
          <label
            htmlFor="nomorTelepon"
            className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
          >
            Nomor Telepon / WhatsApp
          </label>
          <input
            id="nomorTelepon"
            name="nomorTelepon"
            type="tel"
            required
            autoComplete="tel"
            value={nomorTelepon}
            onFocus={() => {
              if (mood !== "success") setMood("typing");
            }}
            onChange={(e) => handleInputChange(setNomorTelepon, e.target.value)}
            placeholder="081234567890"
            className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:outline-none focus:ring-2 focus:ring-[#0E6B7B]/20"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
          >
            Kata Sandi (minimal 8 karakter)
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onFocus={() => {
                if (mood !== "success") setMood("typing");
              }}
              onChange={(e) => handleInputChange(setPassword, e.target.value)}
              placeholder="Minimal 8 karakter"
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

        <div>
          <label
            htmlFor="konfirmasiPassword"
            className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
          >
            Konfirmasi Kata Sandi
          </label>
          <input
            id="konfirmasiPassword"
            name="konfirmasiPassword"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            autoComplete="new-password"
            value={konfirmasiPassword}
            onFocus={() => {
              if (mood !== "success") setMood("typing");
            }}
            onChange={(e) =>
              handleInputChange(setKonfirmasiPassword, e.target.value)
            }
            placeholder="Ulangi kata sandi"
            className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:outline-none focus:ring-2 focus:ring-[#0E6B7B]/20"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7941D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E0800E] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <UserPlus className="h-4 w-4" />
          {loading ? "Mendaftarkan Akun..." : "Daftar Sekarang"}
        </button>

        <p className="text-center text-sm text-slate-600">
          Sudah punya akun?{" "}
          <Link
            href="/masuk"
            className="font-semibold text-[#0E6B7B] hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </form>
    </div>
  );
}
