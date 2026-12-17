"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Link2,
  MousePointerClick,
  ShoppingBag,
  Wallet,
  Copy,
  Check,
  Plus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { formatRupiah, formatWaktuIndonesia } from "@/lib/format";
import {
  AFFILIATE_BUYER_DISCOUNT_PERCENT,
  AFFILIATE_COMMISSION_TIERS,
  getAffiliateTier,
} from "@/lib/affiliate-config";

export interface AffiliateLinkView {
  idTautanAfiliasi: string;
  idProduk: string;
  urlTautan: string;
  jumlahKlik: number;
  createdAt: string;
  produk: {
    idProduk: string;
    namaProduk: string;
    harga: number;
    kategori: string;
  };
  conversions: Array<{
    idAffiliateConversion: string;
    idFormOrder: string;
    komisi: number;
    statusKomisi: string;
    createdAt: string;
  }>;
}

export interface ProductOption {
  idProduk: string;
  namaProduk: string;
  harga: number;
  kategori: string;
}

export function AffiliatorClient({
  isAffiliator,
  affiliatorInfo,
  initialLinks,
  productOptions,
}: {
  isAffiliator: boolean;
  affiliatorInfo: {
    idAffiliator: string;
    totalKomisi: number;
    statusAffiliator: string;
    namaBank: string;
    nomorRekening: string;
    tanggalDaftar: string;
  } | null;
  initialLinks: AffiliateLinkView[];
  productOptions: ProductOption[];
}) {
  const router = useRouter();

  // Form daftar affiliator
  const [nomorKtp, setNomorKtp] = useState("");
  const [namaBank, setNamaBank] = useState("BCA");
  const [nomorRekening, setNomorRekening] = useState("");
  const [registering, setRegistering] = useState(false);

  // Dashboard state
  const [links, setLinks] = useState<AffiliateLinkView[]>(initialLinks);
  const [selectedProduk, setSelectedProduk] = useState(
    productOptions[0]?.idProduk ?? ""
  );
  const [creatingLink, setCreatingLink] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    setRegistering(true);
    try {
      const res = await fetch("/api/affiliator/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomorKtp, namaBank, nomorRekening }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal mendaftar sebagai affiliator.",
        });
        setRegistering(false);
        return;
      }
      router.refresh();
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi bermasalah saat mendaftar affiliator.",
      });
      setRegistering(false);
    }
  }

  async function handleCreateLink(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProduk) return;
    setNotice(null);
    setCreatingLink(true);
    try {
      const res = await fetch("/api/affiliator/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idProduk: selectedProduk }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal membuat tautan afiliasi.",
        });
        return;
      }

      const created = data.link as AffiliateLinkView;
      setLinks((prev) => {
        const exists = prev.some(
          (l) => l.idTautanAfiliasi === created.idTautanAfiliasi
        );
        if (exists) return prev;
        return [created, ...prev];
      });
      setNotice({
        type: "success",
        text: data.message || "Tautan afiliasi siap dibagikan!",
      });
      router.refresh();
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi bermasalah saat membuat tautan.",
      });
    } finally {
      setCreatingLink(false);
    }
  }

  async function copyShareUrl(idTautanAfiliasi: string, urlTautan: string) {
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/r/${urlTautan}`
        : `/r/${urlTautan}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedId(idTautanAfiliasi);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Abaikan error clipboard
    }
  }

  if (!isAffiliator || !affiliatorInfo) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl bg-[#0B2A3C] p-6 text-white shadow-sm sm:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F7941D] text-white">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#9AD3DF]">
                Program Kemitraan Pemancing
              </span>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Daftar Affiliator Dian Pancing Solo
              </h1>
              <p className="mt-1.5 text-sm text-slate-200">
                Bagikan tautan produk favorit ke komunitas atau media sosial.
                Pembeli dapat diskon {AFFILIATE_BUYER_DISCOUNT_PERCENT}% dan
                Anda memperoleh catatan komisi berjenjang hingga 10%!
              </p>
            </div>
          </div>
        </div>

        {/* Tier Info */}
        <div className="grid gap-3 sm:grid-cols-3">
          {AFFILIATE_COMMISSION_TIERS.map((tier) => (
            <div
              key={tier.tierName}
              className="rounded-2xl border border-[#D4E4EC] bg-white p-4 shadow-xs"
            >
              <span className="text-xs font-bold text-[#0E6B7B]">
                {tier.tierName}
              </span>
              <p className="mt-1 text-2xl font-extrabold text-[#0B2A3C]">
                {tier.percentLabel}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Komisi tercatat per transaksi berhasil
              </p>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleRegister}
          className="space-y-4 rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 className="text-lg font-extrabold text-[#0B2A3C]">
            Formulir Pendaftaran Affiliator
          </h2>
          <p className="text-xs text-slate-500">
            Status affiliator langsung aktif setelah pendaftaran (pencatatan
            komisi saja, tanpa fitur pencairan otomatis).
          </p>

          {notice && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{notice.text}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="nomorKtp"
              className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
            >
              Nomor KTP (16 digit)
            </label>
            <input
              id="nomorKtp"
              type="text"
              required
              pattern="[0-9]{16}"
              maxLength={16}
              value={nomorKtp}
              onChange={(e) => setNomorKtp(e.target.value)}
              placeholder="Contoh: 3372011205950001"
              className="w-full rounded-xl border border-[#CBDCE4] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="namaBank"
                className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
              >
                Nama Bank
              </label>
              <select
                id="namaBank"
                value={namaBank}
                onChange={(e) => setNamaBank(e.target.value)}
                className="w-full rounded-xl border border-[#CBDCE4] bg-white px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
              >
                <option value="BCA">BCA</option>
                <option value="BRI">BRI</option>
                <option value="Mandiri">Mandiri</option>
                <option value="BNI">BNI</option>
                <option value="BSI">BSI</option>
                <option value="CIMB Niaga">CIMB Niaga</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="nomorRekening"
                className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
              >
                Nomor Rekening
              </label>
              <input
                id="nomorRekening"
                type="text"
                required
                minLength={6}
                maxLength={20}
                value={nomorRekening}
                onChange={(e) => setNomorRekening(e.target.value)}
                placeholder="Contoh: 0153891204"
                className="w-full rounded-xl border border-[#CBDCE4] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={registering}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F7941D] px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#E0800E] disabled:opacity-60"
          >
            {registering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Award className="h-4 w-4" />
            )}
            {registering ? "Mendaftarkan..." : "Daftar & Aktifkan Affiliator"}
          </button>
        </form>
      </div>
    );
  }

  // Dashboard Affiliator
  const totalKlik = links.reduce((sum, l) => sum + l.jumlahKlik, 0);
  const allConversions = links.flatMap((l) =>
    l.conversions.map((c) => ({
      ...c,
      namaProduk: l.produk.namaProduk,
      urlTautan: l.urlTautan,
    }))
  );
  const totalPembelian = allConversions.length;
  const currentTier = getAffiliateTier(totalPembelian);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-[#0B2A3C] p-6 text-white shadow-sm md:flex-row md:items-center md:p-7">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-500/20 px-3 py-0.5 text-xs font-bold text-emerald-300">
              Status: {affiliatorInfo.statusAffiliator}
            </span>
            <span className="rounded-full bg-[#F7941D]/20 px-3 py-0.5 text-xs font-bold text-[#F7941D]">
              Tier {currentTier.tierName} — Komisi {currentTier.percentLabel}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Dashboard Affiliator ({affiliatorInfo.idAffiliator})
          </h1>
          <p className="mt-1 text-xs text-slate-200">
            Rekening terdaftar: {affiliatorInfo.namaBank} —{" "}
            {affiliatorInfo.nomorRekening} • Diskon pembeli lewat tautan:{" "}
            {AFFILIATE_BUYER_DISCOUNT_PERCENT}%
          </p>
        </div>

        <Link
          href="/profil"
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 md:w-auto"
        >
          Kembali ke Profil
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Komisi Tercatat</span>
            <Wallet className="h-5 w-5 text-[#F7941D]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0E6B7B]">
            {formatRupiah(affiliatorInfo.totalKomisi)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Pencatatan komisi otomatis saat VA dibayar
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total Klik Tautan</span>
            <MousePointerClick className="h-5 w-5 text-[#0E6B7B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B2A3C]">
            {totalKlik}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Akumulasi klik di seluruh tautan Anda
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Jumlah Pembelian</span>
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B2A3C]">
            {totalPembelian}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Transaksi sukses lewat tautan afiliasi
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Tautan Aktif</span>
            <Link2 className="h-5 w-5 text-[#0E6B7B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B2A3C]">
            {links.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Skema komisi: 5% (0–9), 7% (10–24), 10% (25+)
          </p>
        </div>
      </div>

      {/* Create Link Form */}
      <form
        onSubmit={handleCreateLink}
        className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs"
      >
        <h2 className="text-base font-extrabold text-[#0B2A3C]">
          Buat Tautan Afiliasi Baru
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Pilih produk dari katalog untuk membuat URL unik <code>/r/KODE</code>.
        </p>

        {notice && (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
              notice.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <select
            value={selectedProduk}
            onChange={(e) => setSelectedProduk(e.target.value)}
            aria-label="Pilih produk afiliasi"
            className="flex-1 rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm font-medium text-[#0B2A3C] focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
          >
            {productOptions.map((p) => (
              <option key={p.idProduk} value={p.idProduk}>
                [{p.kategori}] {p.namaProduk} — {formatRupiah(p.harga)}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={creatingLink || !selectedProduk}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F7941D] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#E0800E] disabled:opacity-60"
          >
            {creatingLink ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Buat Tautan
          </button>
        </div>
      </form>

      {/* Links List */}
      <section className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
        <h2 className="text-base font-extrabold text-[#0B2A3C]">
          Daftar Tautan Afiliasi Anda ({links.length})
        </h2>

        {links.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Belum ada tautan afiliasi. Pilih produk di atas untuk membuat tautan
            pertama Anda.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-bold uppercase text-slate-500">
                  <th className="py-3 pr-4">Produk</th>
                  <th className="py-3 pr-4">URL Tautan</th>
                  <th className="py-3 pr-4 text-right">Klik</th>
                  <th className="py-3 pr-4 text-right">Pembelian</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {links.map((link) => {
                  const isCopied = copiedId === link.idTautanAfiliasi;
                  return (
                    <tr key={link.idTautanAfiliasi}>
                      <td className="py-3.5 pr-4">
                        <p className="font-bold text-[#0B2A3C]">
                          {link.produk.namaProduk}
                        </p>
                        <p className="text-xs text-slate-500">
                          {link.produk.kategori} •{" "}
                          {formatRupiah(link.produk.harga)}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <code className="rounded-lg bg-[#EAF4F8] px-2.5 py-1 text-xs font-bold text-[#0E6B7B]">
                          /r/{link.urlTautan}
                        </code>
                      </td>
                      <td className="py-3.5 pr-4 text-right font-bold text-[#0B2A3C]">
                        {link.jumlahKlik}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-bold text-emerald-700">
                        {link.conversions.length}
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              copyShareUrl(
                                link.idTautanAfiliasi,
                                link.urlTautan
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[#0E6B7B] px-3 py-1.5 text-xs font-bold text-[#0E6B7B] hover:bg-[#EAF4F8]"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Disalin
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                Salin Link
                              </>
                            )}
                          </button>
                          <Link
                            href={`/r/${link.urlTautan}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#CBDCE4] px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            title="Buka tautan"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Conversion Log */}
      {allConversions.length > 0 && (
        <section className="rounded-2xl border border-[#D4E4EC] bg-white p-6 shadow-xs">
          <h2 className="text-base font-extrabold text-[#0B2A3C]">
            Riwayat Komisi Tercatat ({allConversions.length})
          </h2>
          <div className="mt-4 divide-y divide-slate-100 text-xs">
            {allConversions
              .sort(
                (a, b) =>
                  new Date(b.createdAt).getTime() -
                  new Date(a.createdAt).getTime()
              )
              .map((c) => (
                <div
                  key={c.idAffiliateConversion}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div>
                    <p className="font-bold text-[#0B2A3C]">
                      {c.namaProduk} — Order {c.idFormOrder}
                    </p>
                    <p className="text-slate-500">
                      {formatWaktuIndonesia(c.createdAt)} • Kode:{" "}
                      <code>{c.urlTautan}</code>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-[#0E6B7B]">
                      +{formatRupiah(c.komisi)}
                    </p>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      {c.statusKomisi}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
