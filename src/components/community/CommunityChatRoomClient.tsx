"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Send,
  ImagePlus,
  Users,
  Shield,
  Loader2,
  AlertCircle,
  X,
  RefreshCw,
} from "lucide-react";
import { formatWaktuIndonesia } from "@/lib/format";

export interface ChatMessageItem {
  idMessage: string;
  idCommunity: string;
  idPelanggan: string;
  senderName: string;
  isiMessage: string;
  gambar: string | null;
  waktuKirim: string;
}

export function CommunityChatRoomClient({
  idCommunity,
  namaCommunity,
  deskripsi,
  aturanCommunity,
  initialJumlahAnggota,
  initialJoined,
  initialMessages,
  currentUserId,
}: {
  idCommunity: string;
  namaCommunity: string;
  deskripsi: string;
  aturanCommunity: string;
  initialJumlahAnggota: number;
  initialJoined: boolean;
  initialMessages: ChatMessageItem[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [joined, setJoined] = useState(initialJoined);
  const [jumlahAnggota, setJumlahAnggota] = useState(initialJumlahAnggota);
  const [messages, setMessages] = useState<ChatMessageItem[]>(initialMessages);
  const [text, setText] = useState("");
  const [gambar, setGambar] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const fetchMessages = useCallback(async () => {
    if (!joined) return;
    try {
      const res = await fetch(`/api/community/groups/${idCommunity}/messages`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        if (typeof data.jumlahAnggota === "number") {
          setJumlahAnggota(data.jumlahAnggota);
        }
      }
    } catch {
      // Abaikan gangguan polling sementara
    }
  }, [idCommunity, joined]);

  // Polling setiap 4 detik (sesuai requirement 3-5 detik, tanpa WebSocket)
  useEffect(() => {
    if (!joined) return;
    const interval = setInterval(() => {
      void fetchMessages();
    }, 4000);
    return () => clearInterval(interval);
  }, [fetchMessages, joined]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function handleJoinRoom() {
    setError(null);
    setJoining(true);
    try {
      const res = await fetch(`/api/community/groups/${idCommunity}/join`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal bergabung ke community.");
        return;
      }
      setJoined(true);
      setJumlahAnggota(Number(data.jumlahAnggota ?? jumlahAnggota + 1));
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat bergabung.");
    } finally {
      setJoining(false);
    }
  }

  async function handleUploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "chat");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengunggah gambar.");
        return;
      }
      setGambar(data.url);
    } catch {
      setError("Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() && !gambar) return;

    setError(null);
    setSending(true);
    try {
      const res = await fetch(`/api/community/groups/${idCommunity}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isiMessage: text.trim(),
          gambar,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim pesan.");
        return;
      }
      setMessages((prev) => [...prev, data.message as ChatMessageItem]);
      setText("");
      setGambar(null);
    } catch {
      setError("Koneksi bermasalah saat mengirim pesan.");
    } finally {
      setSending(false);
    }
  }

  if (!joined) {
    return (
      <div className="rounded-2xl border border-[#D4E4EC] bg-white p-8 text-center shadow-sm">
        <Users className="mx-auto h-12 w-12 text-[#0E6B7B]" />
        <h1 className="mt-3 text-2xl font-extrabold text-[#0B2A3C]">
          {namaCommunity}
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          {deskripsi}
        </p>

        <div className="mx-auto mt-4 max-w-lg rounded-xl bg-[#F6FAFC] p-4 text-left text-xs text-slate-600">
          <p className="flex items-center gap-1.5 font-bold text-[#0E6B7B]">
            <Shield className="h-4 w-4" />
            Aturan Community
          </p>
          <p className="mt-1">{aturanCommunity}</p>
        </div>

        {error && (
          <p className="mt-3 text-xs font-semibold text-red-600">{error}</p>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            disabled={joining}
            onClick={handleJoinRoom}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F7941D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0800E] disabled:opacity-60"
          >
            {joining && <Loader2 className="h-4 w-4 animate-spin" />}
            Gabung Community untuk Mulai Chat
          </button>
          <Link
            href="/community/chat"
            className="rounded-xl border border-[#CBDCE4] px-5 py-3 text-sm font-semibold text-[#0B2A3C] hover:bg-slate-50"
          >
            Kembali ke Daftar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#D4E4EC] bg-white shadow-sm">
      {/* Chat Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0B2A3C] px-5 py-4 text-white">
        <div>
          <h1 className="text-lg font-extrabold">{namaCommunity}</h1>
          <p className="text-xs text-[#9AD3DF]">
            {jumlahAnggota} anggota • {deskripsi}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
            <RefreshCw className="h-3 w-3 animate-spin" />
            Live Polling 4 dtk
          </span>
        </div>
      </div>

      {/* Rules Bar */}
      <div className="border-b border-[#E2EFF4] bg-[#F4FAFC] px-5 py-2.5 text-xs text-slate-600">
        <strong className="text-[#0E6B7B]">Aturan:</strong> {aturanCommunity}
      </div>

      {/* Messages Area */}
      <div className="h-[calc(100dvh-330px)] min-h-[340px] max-h-[520px] space-y-3 overflow-y-auto bg-[#EEF6FA] p-4 sm:p-5">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-sm text-slate-500">
            Belum ada percakapan di grup ini. Mulai sapa sesama pemancing!
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.idPelanggan === currentUserId;
            return (
              <div
                key={msg.idMessage}
                className={`flex flex-col ${
                  isMine ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`min-w-0 max-w-[85%] break-words rounded-2xl px-4 py-2.5 shadow-xs sm:max-w-[70%] ${
                    isMine
                      ? "rounded-br-sm bg-[#0E6B7B] text-white"
                      : "rounded-bl-sm border border-[#D4E4EC] bg-white text-[#0B2A3C]"
                  }`}
                >
                  <p
                    className={`text-[11px] font-bold ${
                      isMine ? "text-[#9AD3DF]" : "text-[#0E6B7B]"
                    }`}
                  >
                    {isMine ? "Anda" : msg.senderName}
                  </p>
                  <p className="mt-0.5 whitespace-pre-line text-sm">
                    {msg.isiMessage}
                  </p>
                  {msg.gambar && (
                    <div className="relative mt-2 h-44 w-full max-w-[240px] overflow-hidden rounded-xl border border-black/10 bg-white">
                      <Image
                        src={msg.gambar}
                        alt="Lampiran chat"
                        fill
                        sizes="256px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <p
                    className={`mt-1 text-right text-[10px] ${
                      isMine ? "text-slate-200" : "text-slate-400"
                    }`}
                  >
                    {formatWaktuIndonesia(msg.waktuKirim)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Error & Image Preview */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 border-t border-red-200 bg-red-50 px-5 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {gambar && (
        <div className="flex items-center gap-3 border-t border-[#E2EFF4] bg-[#F8FCFE] px-5 py-2.5">
          <div className="relative h-14 w-20 overflow-hidden rounded-lg border border-[#D4E4EC]">
            <Image
              src={gambar}
              alt="Pratinjau gambar chat"
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <span className="text-xs font-medium text-emerald-700">
            Gambar siap dikirim
          </span>
          <button
            type="button"
            onClick={() => setGambar(null)}
            className="ml-auto rounded-lg p-1 text-slate-500 hover:bg-slate-200"
            aria-label="Hapus lampiran gambar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSendMessage}
        className="flex items-center gap-2.5 border-t border-[#D4E4EC] bg-white p-3.5 sm:px-5"
      >
        <label
          title="Unggah gambar"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] text-[#0E6B7B] transition hover:bg-[#EAF4F8]"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleUploadImage}
            className="hidden"
          />
        </label>

        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tulis pesan ke grup community..."
          className="min-w-0 flex-1 rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3.5 py-2.5 text-sm text-[#0B2A3C] focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
        />

        <button
          type="submit"
          disabled={sending || uploading || (!text.trim() && !gambar)}
          className="inline-flex h-11 min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0E6B7B] px-3.5 text-sm font-bold text-white transition hover:bg-[#0B5663] disabled:opacity-50 sm:px-4"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );
}
