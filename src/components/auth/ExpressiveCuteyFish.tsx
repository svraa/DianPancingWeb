"use client";

import Image from "next/image";
import { Sparkles, Droplet } from "lucide-react";

export type FishMood = "normal" | "typing" | "error" | "success";

export function ExpressiveCuteyFish({
  mood,
  caption,
}: {
  mood: FishMood;
  caption?: string;
}) {
  const animClass =
    mood === "error"
      ? "animate-fish-sad"
      : mood === "success"
        ? "animate-fish-happy"
        : mood === "typing"
          ? "scale-105 -rotate-1"
          : "animate-chibi-float";

  const defaultCaption =
    mood === "error"
      ? "Waduh, sepertinya ada yang salah. Yuk, periksa kembali data kamu!"
      : mood === "success"
        ? "Yeay! Berhasil, selamat datang kembali!"
        : mood === "typing"
          ? "Aku perhatikan ya, isi datamu dengan teliti..."
          : "Halo! Siap belanja perlengkapan pancing?";

  const bubbleClass =
    mood === "error"
      ? "border-red-200 bg-red-50 text-red-700"
      : mood === "success"
        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
        : mood === "typing"
          ? "border-[#CBE0EA] bg-[#EAF4F8] text-[#0E6B7B]"
          : "border-[#DCEAF0] bg-[#F6FAFC] text-[#0B2A3C]";

  return (
    <div className="flex flex-col items-center">
      {/* Speech Bubble */}
      <div
        className={`mb-2 max-w-xs rounded-2xl border px-3.5 py-2 text-center text-xs font-bold shadow-2xs transition-colors duration-300 ${bubbleClass}`}
      >
        {caption || defaultCaption}
      </div>

      {/* CuteyFish Stage */}
      <div className="relative flex h-28 w-44 items-center justify-center rounded-2xl bg-gradient-to-b from-[#E6F4F8] to-[#D4ECF4] p-2">
        <div
          className={`relative h-24 w-36 transition-transform duration-300 ${animClass}`}
        >
          <Image
            src="/images/cutey-fish.png"
            alt="Maskot CuteyFish"
            fill
            sizes="144px"
            className={`object-contain drop-shadow transition duration-300 ${
              mood === "error" ? "grayscale-[25%] brightness-95" : ""
            }`}
            priority
          />

          {/* Ekspresi Overlay: Sedih / Kecewa */}
          {mood === "error" && (
            <div className="pointer-events-none absolute right-4 top-8 flex flex-col items-center">
              <span className="h-1 w-4 -rotate-12 rounded-full bg-[#0B2A3C]" />
              <Droplet className="mt-1 h-4 w-4 fill-sky-400 text-sky-600 animate-bounce" />
            </div>
          )}

          {/* Ekspresi Overlay: Memperhatikan saat mengetik */}
          {mood === "typing" && (
            <span className="pointer-events-none absolute -right-1 top-3 rounded-full bg-[#0E6B7B] px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
              •••
            </span>
          )}

          {/* Ekspresi Overlay: Berhasil / Ceria */}
          {mood === "success" && (
            <Sparkles className="pointer-events-none absolute -right-1 top-1 h-6 w-6 text-[#F7941D] animate-pulse" />
          )}
        </div>
      </div>
    </div>
  );
}
