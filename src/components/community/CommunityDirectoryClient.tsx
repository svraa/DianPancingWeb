"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  MessageCircle,
  PlusCircle,
  CheckCircle2,
  Loader2,
  AlertCircle,
  X,
  Shield,
} from "lucide-react";

export interface CommunityGroupView {
  idCommunity: string;
  namaCommunity: string;
  deskripsi: string;
  aturanCommunity: string;
  jumlahAnggota: number;
  joined: boolean;
}

export function CommunityDirectoryClient({
  initialCommunities,
  isLoggedIn,
  defaultShowCreate = false,
}: {
  initialCommunities: CommunityGroupView[];
  isLoggedIn: boolean;
  defaultShowCreate?: boolean;
}) {
  const router = useRouter();
  const [communities, setCommunities] =
    useState<CommunityGroupView[]>(initialCommunities);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(defaultShowCreate);
  const [namaCommunity, setNamaCommunity] = useState("");
  const [deskripsiCommunity, setDeskripsiCommunity] = useState("");
  const [aturanCommunity, setAturanCommunity] = useState("");
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleJoin(idCommunity: string) {
    if (!isLoggedIn) {
      router.push("/masuk?next=%2Fcommunity%2Fchat");
      return;
    }

    setNotice(null);
    setJoiningId(idCommunity);
    try {
      const res = await fetch(`/api/community/groups/${idCommunity}/join`, {
        method: "POST",
      });
      if (res.status === 401) {
        router.push("/masuk?next=%2Fcommunity%2Fchat");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal bergabung ke community.",
        });
        return;
      }

      setCommunities((prev) =>
        prev.map((c) =>
          c.idCommunity === idCommunity
            ? {
                ...c,
                joined: true,
                jumlahAnggota: Number(data.jumlahAnggota ?? c.jumlahAnggota),
              }
            : c
        )
      );
      setNotice({
        type: "success",
        text: data.message || "Berhasil bergabung ke community!",
      });
      router.refresh();
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi bermasalah saat bergabung ke community.",
      });
    } finally {
      setJoiningId(null);
    }
  }

  async function handleCreateCommunity(e: React.FormEvent) {
    e.preventDefault();
    if (!isLoggedIn) {
      router.push("/masuk?next=%2Fcommunity%2Fchat%3Fbuat%3D1");
      return;
    }

    setNotice(null);
    setCreating(true);
    try {
      const res = await fetch("/api/community/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaCommunity,
          deskripsiCommunity,
          aturanCommunity,
        }),
      });

      if (res.status === 401) {
        router.push("/masuk?next=%2Fcommunity%2Fchat%3Fbuat%3D1");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setNotice({
          type: "error",
          text: data.error || "Gagal membuat community baru.",
        });
        return;
      }

      setCommunities((prev) => [...prev, data.community as CommunityGroupView]);
      setNamaCommunity("");
      setDeskripsiCommunity("");
      setAturanCommunity("");
      setShowCreate(false);
      setNotice({
        type: "success",
        text: data.message || "Community baru berhasil dibuat!",
      });
      router.refresh();
    } catch {
      setNotice({
        type: "error",
        text: "Koneksi bermasalah saat membuat community.",
      });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-[#0B2A3C] p-6 text-white shadow-sm md:flex-row md:items-center md:p-7">
        <div className="min-w-0 flex-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9AD3DF]">
            Grup Obrolan Pemancing
          </span>
          <h1 className="mt-1 text-2xl font-extrabold">
            Daftar &amp; Chat Community
          </h1>
          <p className="mt-1 text-xs text-slate-200 sm:text-sm">
            Gabung ke grup komunitas untuk berbagi info spot real-time, atau buat
            komunitas baru sesuai daerah maupun teknik mancing Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!isLoggedIn) {
              router.push("/masuk?next=%2Fcommunity%2Fchat%3Fbuat%3D1");
              return;
            }
            setShowCreate((v) => !v);
          }}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#F7941D] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0800E] md:w-auto"
        >
          {showCreate ? (
            <>
              <X className="h-4 w-4" />
              Tutup Form
            </>
          ) : (
            <>
              <PlusCircle className="h-4 w-4" />
              Buat Community Baru
            </>
          )}
        </button>
      </div>

      {notice && (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold ${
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

      {/* Form Buat Community Baru */}
      {showCreate && (
        <form
          onSubmit={handleCreateCommunity}
          className="space-y-4 rounded-2xl border border-[#CBE0EA] bg-white p-6 shadow-sm"
        >
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-lg font-extrabold text-[#0B2A3C]">
              Buat Community Baru
            </h2>
            <p className="text-xs text-slate-500">
              Community langsung aktif tanpa menunggu persetujuan dan Anda
              otomatis terdaftar sebagai anggota pertama.
            </p>
          </div>

          <div>
            <label
              htmlFor="namaCommunity"
              className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
            >
              Nama Community
            </label>
            <input
              id="namaCommunity"
              type="text"
              required
              minLength={3}
              maxLength={80}
              value={namaCommunity}
              onChange={(e) => setNamaCommunity(e.target.value)}
              placeholder="Contoh: Pancing Solo Raya"
              className="w-full rounded-xl border border-[#CBDCE4] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="deskripsiCommunity"
              className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
            >
              Deskripsi Community
            </label>
            <textarea
              id="deskripsiCommunity"
              rows={2}
              required
              minLength={10}
              value={deskripsiCommunity}
              onChange={(e) => setDeskripsiCommunity(e.target.value)}
              placeholder="Jelaskan fokus spot, target ikan, atau wilayah komunitas ini..."
              className="w-full rounded-xl border border-[#CBDCE4] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="aturanCommunity"
              className="mb-1.5 block text-sm font-semibold text-[#0B2A3C]"
            >
              Aturan Community
            </label>
            <textarea
              id="aturanCommunity"
              rows={2}
              required
              minLength={5}
              value={aturanCommunity}
              onChange={(e) => setAturanCommunity(e.target.value)}
              placeholder="Contoh: Jaga sopan santun, dilarang spam, dan jaga kebersihan spot mancing."
              className="w-full rounded-xl border border-[#CBDCE4] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl border border-[#CBDCE4] px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0E6B7B] px-5 py-2 text-sm font-bold text-white hover:bg-[#0B5663] disabled:opacity-60"
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              {creating ? "Membuat..." : "Buat & Gabung"}
            </button>
          </div>
        </form>
      )}

      {/* Community Cards Grid */}
      {communities.length === 0 ? (
        <div className="rounded-2xl border border-[#D4E4EC] bg-white p-10 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-bold text-[#0B2A3C]">
            Belum ada community tersedia.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {communities.map((com) => {
            const busy = joiningId === com.idCommunity;
            return (
              <article
                key={com.idCommunity}
                className="flex flex-col justify-between rounded-2xl border border-[#D4E4EC] bg-white p-5 shadow-xs transition hover:border-[#0E6B7B]/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-[#0B2A3C]">
                      {com.namaCommunity}
                    </h2>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        com.joined
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {com.joined ? "Sudah Join" : "Belum Join"}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {com.deskripsi}
                  </p>

                  <div className="mt-3 rounded-xl bg-[#F6FAFC] p-3 text-[11px] text-slate-600">
                    <p className="flex items-center gap-1 font-bold text-[#0E6B7B]">
                      <Shield className="h-3.5 w-3.5" />
                      Aturan Grup:
                    </p>
                    <p className="mt-1">{com.aturanCommunity}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B2A3C]">
                    <Users className="h-4 w-4 text-[#0E6B7B]" />
                    {com.jumlahAnggota} anggota
                  </span>

                  {com.joined ? (
                    <Link
                      href={`/community/chat/${com.idCommunity}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E6B7B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B5663]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Buka Chat
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleJoin(com.idCommunity)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7941D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#E0800E] disabled:opacity-60"
                    >
                      {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {isLoggedIn ? "Join" : "Masuk untuk Join"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
