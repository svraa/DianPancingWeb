import fs from "node:fs";
import path from "node:path";
import { resolveProductImage } from "@/lib/product-image";

const PLACEHOLDER_PATH_PREFIXES = [
  "/images/produk-",
  "/images/products/senar-pe.svg",
  "/images/products/tas-tackle.svg",
  "/images/products/kotak-umpan.svg",
  "/images/products/tang-pancing.svg",
  "/images/products/popper-laut.svg",
  "/images/products/soft-lure.svg",
  "/images/products/metal-jig.svg",
  "/images/products/essen-oplosan.svg",
  "/images/products/joran-tegek.svg",
];

/**
 * Memastikan produk memiliki FOTO ASLI (bukan ikon/SVG placeholder):
 * - URL eksternal (mis. Vercel Blob https://...) dianggap foto asli.
 * - Path lokal di /images/ atau /uploads/ selain .svg harus benar-benar ada di disk `public/`.
 */
export function hasVerifiedProductPhoto(gambar?: string | null): boolean {
  const raw = gambar?.trim() ?? "";
  if (!raw) return false;

  if (PLACEHOLDER_PATH_PREFIXES.some((prefix) => raw.startsWith(prefix))) {
    return false;
  }

  if (/^https?:\/\//i.test(raw)) {
    return !raw.toLowerCase().endsWith(".svg");
  }

  if (!raw.startsWith("/")) return false;
  const cleanRel = raw.split("?")[0].slice(1);
  if (!cleanRel || cleanRel.toLowerCase().endsWith(".svg")) return false;

  const fullPath = path.join(process.cwd(), "public", cleanRel);
  return fs.existsSync(fullPath) && fs.statSync(fullPath).isFile();
}

function buildEnglishSearchQuery(namaProduk: string, kategori: string): string {
  const lower = `${namaProduk} ${kategori}`.toLowerCase();
  if (lower.includes("reel")) return "fishing reel spinning tackle";
  if (lower.includes("senar") || lower.includes("pe ")) return "fishing line spool";
  if (lower.includes("tas")) return "fishing tackle bag";
  if (lower.includes("kotak")) return "fishing tackle box";
  if (lower.includes("tang")) return "fishing pliers tool";
  if (lower.includes("joran")) return "fishing rod";
  if (lower.includes("umpan racikan") || lower.includes("pelet") || lower.includes("essen")) {
    return "fishing bait pellets";
  }
  if (lower.includes("popper") || lower.includes("minnow") || lower.includes("lure") || lower.includes("jig")) {
    return "fishing lure bait";
  }
  return "fishing gear tackle";
}

export async function suggestProductImageServer(params: {
  namaProduk: string;
  kategori: string;
  deskripsiProduk?: string;
}): Promise<{ url: string; source: "pexels" | "catalog-svg" }> {
  const apiKey =
    process.env.PEXELS_API_KEY?.trim() ||
    process.env.IMAGE_SEARCH_API_KEY?.trim();

  if (apiKey) {
    try {
      const query = buildEnglishSearchQuery(params.namaProduk, params.kategori);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch(
          `https://api.pexels.com/v1/search?query=${encodeURIComponent(
            query
          )}&per_page=1&orientation=landscape`,
          {
            headers: { Authorization: apiKey },
            signal: controller.signal,
          }
        );
        if (res.ok) {
          const data = await res.json();
          const photoUrl = data?.photos?.[0]?.src?.medium;
          if (typeof photoUrl === "string" && photoUrl.startsWith("https://")) {
            return { url: photoUrl, source: "pexels" };
          }
        }
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // Fallback ke SVG spesifik produk
    }
  }

  return {
    url: resolveProductImage({
      namaProduk: params.namaProduk,
      kategori: params.kategori,
      deskripsiProduk: params.deskripsiProduk,
      gambar: "",
    }),
    source: "catalog-svg",
  };
}
