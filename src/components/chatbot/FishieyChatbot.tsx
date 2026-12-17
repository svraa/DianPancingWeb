"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Send, X, Loader2, Sparkles, ChevronRight } from "lucide-react";
import { formatRupiah } from "@/lib/format";

interface ChatProductCard {
  idProduk: string;
  namaProduk: string;
  kategori: string;
  harga: number;
  stok: number;
  gambar: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: ChatProductCard[];
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "fishiey-welcome",
  role: "assistant",
  content:
    "Hai! Aku Fishiey, asisten pemancing kamu di Dian Pancing Solo. Mau cari perlengkapan, tanya soal memancing, atau butuh bantuan berbelanja?",
};

let chatMessageCounter = 0;
function nextChatMessageId(prefix: string): string {
  chatMessageCounter += 1;
  return `${prefix}-${chatMessageCounter}`;
}

const QUICK_PROMPTS = [
  "Rekomendasi joran di bawah 300rb",
  "Voucher aktif apa saja?",
  "Cara checkout & bayar VA",
  "Tips mancing untuk pemula",
];

function renderFormattedText(text: string) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={i > 0 ? "mt-1" : undefined}>
        {parts.map((part, j) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={j} className="font-bold text-[#0B2A3C]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={j}>{part}</span>
          )
        )}
      </p>
    );
  });
}

export function FishieyChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, loading]);

  async function sendMessageText(textToSend: string) {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: nextChatMessageId("user"),
      role: "user",
      content: clean,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          history: nextMessages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: nextChatMessageId("fishiey"),
        role: "assistant",
        content:
          data.reply ||
          data.error ||
          "Maaf, Fishiey belum menangkap pertanyaannya. Bisa ulangi sebentar?",
        products: Array.isArray(data.products) ? data.products : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextChatMessageId("fishiey-err"),
          role: "assistant",
          content:
            "Koneksi sedang terganggu nih. Coba periksa jaringan lalu sapa Fishiey lagi ya!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sendMessageText(input);
  }

  return (
    <div className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] right-3.5 z-30 sm:bottom-6 sm:right-6">
      {!open ? (
        <div className="group relative flex flex-col items-end">
          <div className="pointer-events-none mb-2.5 hidden max-w-[260px] rounded-2xl border border-[#B9D9E6] bg-white/95 px-4 py-2 text-sm font-bold text-[#0B2A3C] shadow-lg backdrop-blur-sm transition duration-300 group-hover:-translate-y-0.5 sm:block">
            <span>Ada yang bisa Fishiey bantu?</span>
            <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-[#F7941D] align-middle" />
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka chatbot Fishiey"
            title="Ada yang bisa Fishiey bantu?"
            className="relative flex h-16 w-16 items-center justify-center rounded-full border-[2.5px] border-[#0E6B7B] bg-gradient-to-br from-[#F4FBFE] via-[#E1F3F9] to-[#BDE4F2] p-1 shadow-[0_10px_28px_rgba(11,42,60,0.28),0_2px_8px_rgba(14,107,123,0.22)] ring-2 ring-white/80 transition duration-200 hover:-translate-y-0.5 hover:scale-105 hover:shadow-[0_14px_32px_rgba(11,42,60,0.34)] active:translate-y-0 active:scale-95 focus:outline-none focus:ring-4 focus:ring-[#F7941D]/35 sm:h-[76px] sm:w-[76px] sm:p-1.5"
          >
            {/* Gelembung air kecil */}
            <span
              aria-hidden="true"
              className="animate-bubble absolute -top-2 right-2 hidden h-2.5 w-2.5 rounded-full bg-[#64C4D8]/80 sm:block"
            />
            <span
              aria-hidden="true"
              className="animate-bubble absolute -left-1 top-3 hidden h-2 w-2 rounded-full bg-[#0E6B7B]/50 sm:block"
              style={{ animationDelay: "1.4s" }}
            />
            <span className="animate-chibi-float flex h-[54px] w-[54px] items-center justify-center sm:h-[64px] sm:w-[64px]">
              <Image
                src="/images/cutey-fish.png"
                alt="Fishiey Maskot Ikan Bertopi"
                width={64}
                height={64}
                className="h-full w-full object-contain drop-shadow-sm"
              />
            </span>
          </button>
        </div>
      ) : (
        <section
          aria-label="Chatbot Fishiey Dian Pancing Solo"
          className="animate-fade-up flex h-[500px] max-h-[82dvh] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-3xl border border-[#CBE0EA] bg-white shadow-2xl sm:w-[375px]"
        >
          {/* Header Chibi */}
          <div className="relative flex items-center justify-between gap-3 bg-gradient-to-r from-[#0B2A3C] via-[#0D3E54] to-[#0E6B7B] px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EAF6FA] p-1 shadow-inner">
                <span className="animate-chibi-float block">
                  <Image
                    src="/images/cutey-fish.png"
                    alt="Fishiey"
                    width={42}
                    height={26}
                    className="h-auto w-9 object-contain"
                  />
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0B2A3C] bg-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-extrabold">Fishiey</h2>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F7941D] px-2 py-0.5 text-[10px] font-bold text-white">
                    <Sparkles className="h-2.5 w-2.5" />
                    Asisten
                  </span>
                </div>
                <p className="truncate text-[11px] text-[#CBE7EE]">
                  Asisten Pemancing • Dian Pancing Solo
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup chatbot Fishiey"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-200 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-[#F4FAFC] p-4"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                      isUser
                        ? "rounded-br-sm bg-[#0E6B7B] text-white"
                        : "rounded-bl-sm border border-[#DCEAF0] bg-white text-slate-700"
                    }`}
                  >
                    {isUser ? msg.content : renderFormattedText(msg.content)}
                  </div>

                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2 w-[90%] space-y-1.5">
                      {msg.products.map((prod) => (
                        <Link
                          key={prod.idProduk}
                          href={`/produk/${prod.idProduk}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl border border-[#DCEAF0] bg-white p-2 text-xs transition hover:border-[#0E6B7B]"
                        >
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#EAF4F8]">
                            <Image
                              src={prod.gambar}
                              alt={prod.namaProduk}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-bold text-[#0B2A3C]">
                              {prod.namaProduk}
                            </p>
                            <p className="font-extrabold text-[#0E6B7B]">
                              {formatRupiah(prod.harga)} •{" "}
                              <span className="font-medium text-slate-500">
                                Stok {prod.stok}
                              </span>
                            </p>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0E6B7B]" />
                <span>Fishiey sedang mengecek katalog...</span>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-3 py-2">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={loading}
                onClick={() => sendMessageText(q)}
                className="shrink-0 rounded-full border border-[#D4E4EC] bg-[#F8FCFE] px-2.5 py-1.5 text-[11px] font-semibold text-[#0E6B7B] transition hover:border-[#0E6B7B] hover:bg-[#EAF4F8] disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya Fishiey soal produk, voucher, atau tips..."
              className="min-w-0 flex-1 rounded-xl border border-[#CBDCE4] bg-[#F8FCFE] px-3 py-2.5 text-xs text-[#0B2A3C] placeholder:text-slate-400 focus:border-[#0E6B7B] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Kirim pesan ke Fishiey"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F7941D] text-white transition hover:bg-[#E0800E] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
