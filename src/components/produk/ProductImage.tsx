"use client";

import { useState } from "react";
import Image from "next/image";
import { Fish, Anchor, Wrench, Package, Sparkles } from "lucide-react";
import { resolveProductImage } from "@/lib/product-image";

function CategoryFallbackIcon({
  kategori,
  namaProduk,
}: {
  kategori: string;
  namaProduk: string;
}) {
  const iconClass = "h-8 w-8 text-[#0E6B7B]/70";
  let icon = <Package className={iconClass} />;
  if (kategori === "Joran") icon = <Wrench className={iconClass} />;
  else if (kategori === "Reel") icon = <Anchor className={iconClass} />;
  else if (kategori === "Umpan Buatan") icon = <Fish className={iconClass} />;
  else if (kategori === "Umpan Racikan UMKM")
    icon = <Sparkles className={iconClass} />;

  return (
    <div
      role="img"
      aria-label={namaProduk}
      className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#EAF4F8] p-2 text-center"
    >
      {icon}
      <span className="line-clamp-1 text-[10px] font-bold text-[#0E6B7B]/80">
        {kategori}
      </span>
    </div>
  );
}

export function ProductImage({
  namaProduk,
  kategori,
  deskripsiProduk,
  gambar,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
  className = "object-cover",
  priority = false,
}: {
  namaProduk: string;
  kategori: string;
  deskripsiProduk?: string | null;
  gambar?: string | null;
  sizes?: string;
  className?: string;
  priority?: boolean;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = resolveProductImage({
    namaProduk,
    kategori,
    deskripsiProduk,
    gambar,
  });

  if (!resolvedSrc || failedSrc === resolvedSrc) {
    return (
      <CategoryFallbackIcon kategori={kategori} namaProduk={namaProduk} />
    );
  }

  return (
    <Image
      src={resolvedSrc}
      alt={namaProduk}
      fill
      priority={priority}
      sizes={sizes}
      className={className}
      onError={() => setFailedSrc(resolvedSrc)}
    />
  );
}
