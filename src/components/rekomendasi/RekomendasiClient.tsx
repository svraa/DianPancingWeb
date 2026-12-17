"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Wrench,
  Fish,
  MapPin,
  Star,
  Compass,
  Info,
  ClipboardList,
} from "lucide-react";
import { formatRupiah, formatWaktuIndonesia } from "@/lib/format";
import {
  REKOMENDASI_QUESTIONS,
  type RekomendasiQuestion,
} from "@/lib/rekomendasi-config";
import type { RecommendedLocationResult } from "@/lib/fishing-spots-data";
import { ProductImage } from "@/components/produk/ProductImage";
import { AddToCartButton } from "@/components/produk/AddToCartButton";
import { BeginnerFishingGuide } from "@/components/rekomendasi/BeginnerFishingGuide";

const FishingSpotMap = dynamic(
  () => import("@/components/rekomendasi/FishingSpotMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center rounded-2xl border border-[#CBDCE4] bg-[#EAF4F8] text-xs font-semibold text-[#0E6B7B] sm:h-[380px]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Memuat peta lokasi OpenStreetMap...
      </div>
    ),
  }
);

interface RecommendedProductCard {
  idProduk: string;
  kelompokRekomendasi: "Joran" | "Reel" | "Senar" | "Umpan" | "Aksesoris";
  alasan: string;
  kesesuaianTeknik: string;
  product: {
    idProduk: string;
    namaProduk: string;
    kategori: string;
    harga: number;
    stok: number;
    gambar: string;
    deskripsiProduk?: string;
    avgRating?: number;
    totalUlasan?: number;
  };
}

interface RecommendationResponse {
  source: "ai" | "rule-based";
  ringkasan: string;
  lokasiRekomendasi: RecommendedLocationResult[];
  areaNote: string;
  hasExactAreaMatch: boolean;
  alat: RecommendedProductCard[];
  umpan: RecommendedProductCard[];
  saved: boolean;
  idPersonalisasi: string | null;
}

export interface SavedRecommendationHistory {
  idPersonalisasi: string;
  lokasiMancing: string;
  teknikMancing: string;
  rekomendasiAlat: string;
  rekomendasiUmpan: string;
  createdAt: string;
}

export function RekomendasiClient({
  isLoggedIn,
  initialHistory,
}: {
  isLoggedIn: boolean;
  initialHistory: SavedRecommendationHistory[];
}) {
  const [answers, setAnswers] = useState<
    Record<RekomendasiQuestion["id"], string>
  >({
    lokasiMancing: "",
    targetIkan: "",
    teknikMancing: "",
    pengalaman: "",
    anggaran: "",
  });
  const [domisili, setDomisili] = useState("Surakarta");
  const [catatanTambahan, setCatatanTambahan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [history, setHistory] =
    useState<SavedRecommendationHistory[]>(initialHistory);

  function setAnswer(id: RekomendasiQuestion["id"], value: string) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }

  const handleSelectSpot = useCallback((spotId: string) => {
    setSelectedSpotId(spotId);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    for (const q of REKOMENDASI_QUESTIONS) {
      if (!answers[q.id]) {
        setError(`Mohon pilih jawaban untuk "${q.title}".`);
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch("/api/rekomendasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...answers,
          domisili: domisili.trim(),
          catatanTambahan: catatanTambahan.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses rekomendasi.");
        return;
      }

      const typed = data as RecommendationResponse;
      setResult(typed);
      setSelectedSpotId(typed.lokasiRekomendasi?.[0]?.id ?? null);

      if (typed.saved && typed.idPersonalisasi) {
        setHistory((prev) => [
          {
            idPersonalisasi: typed.idPersonalisasi!,
            lokasiMancing: answers.lokasiMancing,
            teknikMancing: answers.teknikMancing,
            rekomendasiAlat: typed.alat
              .map((a) => `${a.product.namaProduk} (${a.idProduk})`)
              .join(", "),
            rekomendasiUmpan: typed.umpan
              .map((u) => `${u.product.namaProduk} (${u.idProduk})`)
              .join(", "),
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    } catch {
      setError("Koneksi bermasalah saat menghubungi server rekomendasi.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setSelectedSpotId(null);
    setError(null);
  }

  const allRecommendedItems: RecommendedProductCard[] = result
    ? [...result.alat, ...result.umpan]
    : [];

  const renderCards = (items: RecommendedProductCard[]) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const rating = item.product.avgRating ?? 0;
        const reviewCount = item.product.totalUlasan ?? 0;

        return (
          <article
            key={item.idProduk}
            className="flex flex-col overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
          >
            <Link
              href={`/produk/${item.idProduk}`}
              className="relative block aspect-[4/3] w-full overflow-hidden bg-[#EAF4F8]"
            >
              <ProductImage
                namaProduk={item.product.namaProduk}
                kategori={item.product.kategori}
                deskripsiProduk={item.product.deskripsiProduk}
                gambar={item.product.gambar}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-300 hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-[#0B2A3C]/90 px-2.5 py-1 text-[11px] font-bold text-white">
                {item.kelompokRekomendasi}
              </span>
              {item.product.stok <= 10 && item.product.stok > 0 && (
                <span className="absolute right-3 top-3 rounded-full bg-[#F7941D] px-2.5 py-1 text-[10px] font-bold text-white">
                  Stok Terbatas ({item.product.stok})
                </span>
              )}
            </Link>

            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>{item.product.kategori}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0B2A3C]">
                  <Star className="h-3.5 w-3.5 fill-[#F7941D] text-[#F7941D]" />
                  {reviewCount > 0 ? `${rating} (${reviewCount})` : "Baru"}
                </span>
              </div>

              <Link
                href={`/produk/${item.idProduk}`}
                className="mt-1 text-base font-bold text-[#0B2A3C] hover:text-[#0E6B7B]"
              >
                {item.product.namaProduk}
              </Link>
              <p className="mt-1 text-lg font-extrabold text-[#0E6B7B]">
                {formatRupiah(item.product.harga)}
              </p>

              <p className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-md bg-[#EAF4F8] px-2 py-0.5 text-[11px] font-bold text-[#0E6B7B]">
                <Compass className="h-3 w-3" />
                {item.kesesuaianTeknik}
              </p>

              <div className="mt-2.5 rounded-xl bg-[#F4FAFC] p-3 text-xs leading-relaxed text-slate-700">
                <strong className="text-[#0E6B7B]">Alasan: </strong>
                {item.alasan}
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <Link
                  href={`/produk/${item.idProduk}`}
                  className="rounded-xl border border-[#CBDCE4] px-3 py-2 text-xs font-bold text-[#0B2A3C] transition hover:border-[#0E6B7B] hover:text-[#0E6B7B]"
                >
                  Lihat Detail
                </Link>
                <AddToCartButton
                  idProduk={item.idProduk}
                  stok={item.product.stok}
                  compact
                />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Questionnaire Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="rounded-2xl border border-[#DCEAF0] bg-[#F8FCFE] p-4">
          <label
            htmlFor="domisili-input"
            className="mb-1 flex items-center gap-1.5 text-sm font-extrabold text-[#0B2A3C]"
          >
            <MapPin className="h-4 w-4 text-[#F7941D]" />
            Kota / Domisili Saat Ini (Opsional)
          </label>
          <p className="mb-2 text-xs text-slate-500">
            Digunakan untuk mencocokkan rekomendasi spot perairan publik terdekat
            yang terverifikasi di peta.
          </p>
          <input
            id="domisili-input"
            type="text"
            value={domisili}
            onChange={(e) => setDomisili(e.target.value)}
            placeholder="Contoh: Surakarta, Boyolali, Klaten, Semarang, Bekasi, Tangerang..."
            className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
          />
        </div>

        {REKOMENDASI_QUESTIONS.map((q) => (
          <fieldset key={q.id} className="space-y-3">
            <legend className="text-base font-extrabold text-[#0B2A3C]">
              {q.title}
            </legend>
            <p className="text-xs text-slate-500">{q.subtitle}</p>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {q.options.map((opt) => {
                const selected = answers[q.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setAnswer(q.id, opt.value)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? "border-[#0E6B7B] bg-[#EAF4F8] ring-2 ring-[#0E6B7B]/20"
                        : "border-[#D4E4EC] bg-[#F8FCFE] hover:border-[#0E6B7B]/50"
                    }`}
                  >
                    <p className="text-sm font-bold text-[#0B2A3C]">
                      {opt.label}
                    </p>
                    {opt.hint && (
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {opt.hint}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div>
          <label
            htmlFor="catatanTambahan"
            className="mb-1.5 block text-sm font-extrabold text-[#0B2A3C]"
          >
            6. Catatan Tambahan (Opsional)
          </label>
          <textarea
            id="catatanTambahan"
            rows={2}
            value={catatanTambahan}
            onChange={(e) => setCatatanTambahan(e.target.value)}
            placeholder="Contoh: Ingin joran yang ringkas dibawa motor, atau cari umpan racikan lokal Solo..."
            className="w-full rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <p className="text-xs text-slate-500">
            {isLoggedIn
              ? "Hasil rekomendasi otomatis tersimpan ke riwayat personalisasi akun Anda."
              : "Masuk ke akun jika ingin menyimpan riwayat rekomendasi."}
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#E0800E] disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {loading
              ? "Menganalisis Katalog & Lokasi..."
              : "Dapatkan Rekomendasi AI"}
          </button>
        </div>
      </form>

      {/* Loading State */}
      {loading && (
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-8 text-center shadow-sm">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#0E6B7B]" />
          <h2 className="mt-3 text-base font-extrabold text-[#0B2A3C]">
            Meracik Rekomendasi Perlengkapan &amp; Spot Memancing...
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Mencocokkan perairan, target ikan, pengalaman, dan katalog resmi
            Dian Pancing Solo.
          </p>
        </div>
      )}

      {/* Result Section following 7-step flow */}
      {!loading && result && (
        <section
          id="hasil-rekomendasi"
          aria-labelledby="hasil-rekomendasi-heading"
          className="scroll-mt-24 space-y-8 rounded-2xl border border-[#0E6B7B]/30 bg-white p-5 shadow-sm sm:p-8"
        >
          {/* 1. Ringkasan Profil Pemancing */}
          <div className="space-y-4 border-b border-slate-100 pb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4F8] px-3 py-1 text-xs font-bold text-[#0E6B7B]">
                    <Sparkles className="h-3.5 w-3.5 text-[#F7941D]" />
                    {result.source === "ai"
                      ? "Rekomendasi AI"
                      : "Rekomendasi Cerdas Katalog"}
                  </span>
                  {result.saved && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Tersimpan ({result.idPersonalisasi})
                    </span>
                  )}
                </div>
                <h2
                  id="hasil-rekomendasi-heading"
                  className="mt-2 text-xl font-extrabold text-[#0B2A3C]"
                >
                  1. Ringkasan Profil Pemancing
                </h2>
                <p className="mt-1 text-sm text-slate-600">{result.ringkasan}</p>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBDCE4] px-3.5 py-2 text-xs font-bold text-[#0B2A3C] hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ubah Jawaban
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: "Perairan", val: answers.lokasiMancing },
                { label: "Domisili", val: domisili.trim() || "Solo Raya" },
                { label: "Target Ikan", val: answers.targetIkan },
                { label: "Teknik", val: answers.teknikMancing },
                { label: "Pengalaman", val: answers.pengalaman },
                { label: "Anggaran", val: answers.anggaran },
              ].map((badge) => (
                <div
                  key={badge.label}
                  className="rounded-xl border border-[#E2EFF4] bg-[#F8FCFE] px-3 py-2"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {badge.label}
                  </p>
                  <p className="mt-0.5 text-xs font-extrabold text-[#0B2A3C]">
                    {badge.val}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {!result.saved && !isLoggedIn && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <span>
                Masuk ke akun Anda agar hasil personalisasi ini tersimpan di
                riwayat.
              </span>
              <Link
                href="/masuk?next=%2Frekomendasi"
                className="font-bold text-[#0E6B7B] underline"
              >
                Masuk Sekarang
              </Link>
            </div>
          )}

          {/* 2. Rekomendasi Lokasi Memancing */}
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2A3C]">
              <MapPin className="h-5 w-5 text-[#F7941D]" />
              2. Rekomendasi Lokasi Memancing Terverifikasi
            </h3>

            <div
              className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                result.hasExactAreaMatch
                  ? "border-[#CBE0EA] bg-[#F4FAFC] text-[#0B2A3C]"
                  : "border-amber-200 bg-amber-50 text-amber-950"
              }`}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0E6B7B]" />
              <span>{result.areaNote}</span>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {result.lokasiRekomendasi.map((spot, idx) => {
                const isSelected = selectedSpotId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleSelectSpot(spot.id)}
                    className={`flex flex-col rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-[#0E6B7B] bg-[#EAF4F8]/70 ring-2 ring-[#0E6B7B]/20"
                        : "border-[#D4E4EC] bg-[#F8FCFE] hover:border-[#0E6B7B]/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0B2A3C] text-xs font-extrabold text-white">
                        {idx + 1}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0E6B7B] ring-1 ring-[#D4E4EC]">
                        {spot.jenisPerairan}
                      </span>
                    </div>
                    <h4 className="mt-2.5 text-sm font-extrabold text-[#0B2A3C]">
                      {spot.nama}
                    </h4>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {spot.area}
                    </p>
                    <p className="mt-2 text-xs text-[#0B2A3C]">
                      <strong>Potensi Ikan:</strong>{" "}
                      {spot.potensiIkan.join(", ")}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {spot.alasan}
                    </p>
                    <p className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0E6B7B]">
                      {spot.kesesuaianPengalaman}
                    </p>
                    <p className="mt-1.5 text-[10px] text-slate-400">
                      {spot.catatanAkses}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Peta Lokasi Rekomendasi */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2A3C]">
                <Compass className="h-5 w-5 text-[#0E6B7B]" />
                3. Peta Lokasi Rekomendasi (OpenStreetMap)
              </h3>
              <span className="text-xs text-slate-500">
                Klik marker atau kartu lokasi di atas untuk melihat detail titik
              </span>
            </div>
            <FishingSpotMap
              spots={result.lokasiRekomendasi}
              selectedSpotId={selectedSpotId}
              onSelectSpot={handleSelectSpot}
            />
          </div>

          {/* 4. Rekomendasi Joran, Reel, Senar, Aksesoris & Umpan */}
          {allRecommendedItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBDCE4] bg-[#F8FCFE] p-8 text-center">
              <p className="text-base font-extrabold text-[#0B2A3C]">
                Belum ada produk berfoto yang cocok, lihat katalog lengkap
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Coba ubah kombinasi lokasi, teknik, atau anggaran, atau jelajahi
                seluruh koleksi perlengkapan di katalog kami.
              </p>
              <Link
                href="/produk"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B5663]"
              >
                Lihat Katalog Lengkap
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {result.alat.length > 0 && (
                <div className="space-y-3">
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2A3C]">
                    <Wrench className="h-5 w-5 text-[#0E6B7B]" />
                    4. Rekomendasi Joran, Reel, Senar &amp; Aksesoris (Katalog Asli)
                  </h3>
                  {renderCards(result.alat)}
                </div>
              )}

              {result.umpan.length > 0 && (
                <div className="space-y-3">
                  <h3 className="flex items-center gap-2 text-lg font-extrabold text-[#0B2A3C]">
                    <Fish className="h-5 w-5 text-[#F7941D]" />
                    Rekomendasi Umpan
                  </h3>
                  {renderCards(result.umpan)}
                </div>
              )}
            </div>
          )}

          {/* 5. Ringkasan Alasan Setiap Rekomendasi */}
          {allRecommendedItems.length > 0 && (
            <div className="rounded-2xl border border-[#DCEAF0] bg-[#F8FCFE] p-5">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B2A3C]">
                <ClipboardList className="h-4 w-4 text-[#0E6B7B]" />
                5. Ringkasan Alasan Setiap Item Pilihan
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
                {allRecommendedItems.map((item) => (
                  <li
                    key={`reason-${item.idProduk}`}
                    className="rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-[#E2EFF4]"
                  >
                    <strong className="text-[#0B2A3C]">
                      [{item.kelompokRekomendasi}] {item.product.namaProduk}:
                    </strong>{" "}
                    {item.alasan}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 6. Panduan Memancing Sesuai Tingkat Pengalaman */}
          <BeginnerFishingGuide pengalaman={answers.pengalaman} />

          {/* 7. Aksi Keranjang */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              Semua produk di atas dapat langsung Anda masukkan ke keranjang dari
              kartu masing-masing.
            </p>
            <Link
              href="/keranjang"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0B5663]"
            >
              Lanjut ke Keranjang
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {/* History */}
      {history.length > 0 && (
        <section className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-lg font-extrabold text-[#0B2A3C]">
            Riwayat Rekomendasi Anda
          </h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {history.slice(0, 4).map((h) => (
              <div
                key={h.idPersonalisasi}
                className="rounded-xl border border-[#E2EFF4] bg-[#F8FCFE] p-4 text-xs"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="font-mono font-bold text-[#0E6B7B]">
                    {h.idPersonalisasi}
                  </span>
                  <span>{formatWaktuIndonesia(h.createdAt)}</span>
                </div>
                <p className="mt-1.5 font-bold text-[#0B2A3C]">
                  {h.lokasiMancing} • {h.teknikMancing}
                </p>
                <p className="mt-1 text-slate-600">
                  <strong>Alat:</strong> {h.rekomendasiAlat}
                </p>
                <p className="mt-0.5 text-slate-600">
                  <strong>Umpan:</strong> {h.rekomendasiUmpan}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
