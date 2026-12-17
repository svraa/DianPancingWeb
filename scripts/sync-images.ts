import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";

const WORKSPACE_ROOT = process.cwd();

function findSourceFolder(subFolder: "Beranda" | "Produk"): string | null {
  const candidates = [
    path.join(WORKSPACE_ROOT, "ANEEDEED", subFolder),
    path.join(WORKSPACE_ROOT, "ANEEDED", subFolder),
    path.join(WORKSPACE_ROOT, "..", "ANEEDEED", subFolder),
    path.join(WORKSPACE_ROOT, "..", "ANEEDED", subFolder),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
      return dir;
    }
  }
  return null;
}

const PRODUCTS_DIR = path.join(WORKSPACE_ROOT, "public", "images", "products");
const COMMUNITY_DIR = path.join(WORKSPACE_ROOT, "public", "images", "community");

const MAX_WIDTH = 1200;
const TARGET_MAX_BYTES = 300 * 1024;

interface ImageMapping {
  sourceFolder: "Beranda" | "Produk";
  sourceFile: string;
  targetType: "product" | "community";
  slugFile: string;
  publicUrl: string;
  productMatch?: {
    existingIdProduk?: string;
    createIfMissing?: {
      idProduk: string;
      idKategori: string;
      namaProduk: string;
      kategori: string;
      harga: number;
      stok: number;
      deskripsiProduk: string;
      jenisAlat: string | null;
      jenisUmpan: string | null;
      deskripsiKategori: string;
    };
  };
  communityPostIds?: string[];
}

const IMAGE_MAPPINGS: ImageMapping[] = [
  {
    sourceFolder: "Beranda",
    sourceFile: "Joran Carbon Kenzi Tornado 180cm.png",
    targetType: "product",
    slugFile: "joran-carbon-kenzi-tornado-180cm.webp",
    publicUrl: "/images/products/joran-carbon-kenzi-tornado-180cm.webp",
    productMatch: { existingIdProduk: "PR002" },
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Reel Spinning Daiwa Crossfire LT 2500.png",
    targetType: "product",
    slugFile: "reel-spinning-daiwa-crossfire-lt-2500.webp",
    publicUrl: "/images/products/reel-spinning-daiwa-crossfire-lt-2500.webp",
    productMatch: { existingIdProduk: "PR001" },
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Senar PE X8 Ocean Braid 150m.png",
    targetType: "product",
    slugFile: "senar-pe-x8-ocean-braid-150m.webp",
    publicUrl: "/images/products/senar-pe-x8-ocean-braid-150m.webp",
    productMatch: { existingIdProduk: "PR005" },
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Set 3 Umpan Minnow Crankbait 7cm.png",
    targetType: "product",
    slugFile: "set-3-umpan-minnow-crankbait-7cm.webp",
    publicUrl: "/images/products/set-3-umpan-minnow-crankbait-7cm.webp",
    productMatch: { existingIdProduk: "PR003" },
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Tas Pancing Waterproof Tackle 45L.png",
    targetType: "product",
    slugFile: "tas-pancing-waterproof-tackle-45l.webp",
    publicUrl: "/images/products/tas-pancing-waterproof-tackle-45l.webp",
    productMatch: { existingIdProduk: "PR004" },
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Umpan Racikan Patin.jpg",
    targetType: "product",
    slugFile: "umpan-racikan-patin.webp",
    publicUrl: "/images/products/umpan-racikan-patin.webp",
    productMatch: { existingIdProduk: "PR015" },
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Umpan Pelet Racikan Solo 250g.png",
    targetType: "product",
    slugFile: "umpan-pelet-racikan-solo-250g.webp",
    publicUrl: "/images/products/umpan-pelet-racikan-solo-250g.webp",
    productMatch: { existingIdProduk: "PR014" },
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Joran Capung.jpg",
    targetType: "product",
    slugFile: "joran-capung.webp",
    publicUrl: "/images/products/joran-capung.webp",
    productMatch: { existingIdProduk: "PR007" },
    communityPostIds: ["PST006"],
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Umpan Lure Minnow 9cm.png",
    targetType: "product",
    slugFile: "umpan-lure-minnow-9cm.webp",
    publicUrl: "/images/products/umpan-lure-minnow-9cm.webp",
    productMatch: {
      createIfMissing: {
        idProduk: "PR019",
        idKategori: "KT019",
        namaProduk: "Umpan Lure Minnow 9cm",
        kategori: "Umpan Buatan",
        harga: 78000,
        stok: 20,
        deskripsiProduk:
          "Umpan lure minnow panjang 9 cm dengan renangan natural dan kail treble tajam anti karat untuk teknik casting predator air tawar maupun muara.",
        jenisAlat: null,
        jenisUmpan: "Minnow Casting 9cm",
        deskripsiKategori: "Umpan tiruan casting predator air tawar dan muara",
      },
    },
  },
  {
    sourceFolder: "Beranda",
    sourceFile: "Rekomendasi Spot Mancing Surakarta.png",
    targetType: "community",
    slugFile: "rekomendasi-spot-mancing-surakarta.webp",
    publicUrl: "/images/community/rekomendasi-spot-mancing-surakarta.webp",
    communityPostIds: ["PST008"],
  },
  // --- 7 Foto Terbaru dari ANEEDEED/Produk ---
  {
    sourceFolder: "Produk",
    sourceFile: "Maguro Avenger 3000 Fishing Reel Advertisement.png",
    targetType: "product",
    slugFile: "maguro-avenger-3000-fishing-reel-advertisement.webp",
    publicUrl: "/images/products/maguro-avenger-3000-fishing-reel-advertisement.webp",
    productMatch: { existingIdProduk: "PR008" },
  },
  {
    sourceFolder: "Produk",
    sourceFile: "Shimano FX 4000 F Product Showcase.png",
    targetType: "product",
    slugFile: "shimano-fx-4000-f-product-showcase.webp",
    publicUrl: "/images/products/shimano-fx-4000-f-product-showcase.webp",
    productMatch: { existingIdProduk: "PR006" },
  },
  {
    sourceFolder: "Produk",
    sourceFile: "Daiwa Laguna Fishing Rod Showcase.png",
    targetType: "product",
    slugFile: "daiwa-laguna-fishing-rod-showcase.webp",
    publicUrl: "/images/products/daiwa-laguna-fishing-rod-showcase.webp",
    productMatch: { existingIdProduk: "PR010" },
  },
  {
    sourceFolder: "Produk",
    sourceFile: "OREGON Batik Fishing Rod 360cm.png",
    targetType: "product",
    slugFile: "oregon-batik-fishing-rod-360cm.webp",
    publicUrl: "/images/products/oregon-batik-fishing-rod-360cm.webp",
    productMatch: { existingIdProduk: "PR009" },
  },
  {
    sourceFolder: "Produk",
    sourceFile: "Metal Jig Fast 40g Lure Advertisement.png",
    targetType: "product",
    slugFile: "metal-jig-fast-40g-lure-advertisement.webp",
    publicUrl: "/images/products/metal-jig-fast-40g-lure-advertisement.webp",
    productMatch: { existingIdProduk: "PR013" },
  },
  {
    sourceFolder: "Produk",
    sourceFile: "Glow Shrimp Soft Lure Set.png",
    targetType: "product",
    slugFile: "glow-shrimp-soft-lure-set.webp",
    publicUrl: "/images/products/glow-shrimp-soft-lure-set.webp",
    productMatch: { existingIdProduk: "PR012" },
  },
  {
    sourceFolder: "Produk",
    sourceFile: "Waterproof Double-Sided Tackle Box.png",
    targetType: "product",
    slugFile: "waterproof-double-sided-tackle-box.webp",
    publicUrl: "/images/products/waterproof-double-sided-tackle-box.webp",
    productMatch: { existingIdProduk: "PR017" },
  },
];

async function compressToWebpUnderLimit(
  inputPath: string,
  outputPath: string
): Promise<{ width: number | undefined; bytes: number; quality: number }> {
  const meta = await sharp(inputPath).metadata();
  let width = meta.width ? Math.min(meta.width, MAX_WIDTH) : MAX_WIDTH;
  const qualities = [84, 76, 68, 58, 48, 38];

  for (const q of qualities) {
    const buf = await sharp(inputPath)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: q, effort: 5 })
      .toBuffer();

    if (buf.byteLength <= TARGET_MAX_BYTES || q === qualities[qualities.length - 1]) {
      if (buf.byteLength > TARGET_MAX_BYTES && width > 800) {
        width = 900;
        const resized = await sharp(inputPath)
          .rotate()
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: q, effort: 5 })
          .toBuffer();
        fs.writeFileSync(outputPath, resized);
        return { width, bytes: resized.byteLength, quality: q };
      }
      fs.writeFileSync(outputPath, buf);
      return { width, bytes: buf.byteLength, quality: q };
    }
  }

  throw new Error(`Gagal mengompres ${inputPath}`);
}

async function main() {
  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
  fs.mkdirSync(COMMUNITY_DIR, { recursive: true });

  const berandaFolder = findSourceFolder("Beranda");
  const produkFolder = findSourceFolder("Produk");
  const folderMap = {
    Beranda: berandaFolder,
    Produk: produkFolder,
  } as const;

  for (const folderKey of ["Beranda", "Produk"] as const) {
    const dir = folderMap[folderKey];
    if (!dir) {
      console.log(
        `Folder sumber ANEEDEED/${folderKey} tidak ditemukan; melewati kompresi untuk ${folderKey}.`
      );
      continue;
    }
    console.log(`Mengompres foto dari: ${dir}`);
    for (const m of IMAGE_MAPPINGS.filter((x) => x.sourceFolder === folderKey)) {
      const src = path.join(dir, m.sourceFile);
      if (!fs.existsSync(src)) {
        throw new Error(`File sumber tidak ditemukan: ${src}`);
      }
      const destDir = m.targetType === "product" ? PRODUCTS_DIR : COMMUNITY_DIR;
      const dest = path.join(destDir, m.slugFile);
      const info = await compressToWebpUnderLimit(src, dest);
      const kb = (info.bytes / 1024).toFixed(1);
      console.log(
        `  [OK] ${m.sourceFile} -> ${m.publicUrl} (${kb} KB, w<=${info.width}px, q=${info.quality})`
      );
    }
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL belum diatur di environment atau .env");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    console.log("Menyinkronkan kolom gambar produk dan foto postingan ke PostgreSQL...");

    for (const m of IMAGE_MAPPINGS) {
      if (m.productMatch?.existingIdProduk) {
        await prisma.produkAlatPancing.updateMany({
          where: { idProduk: m.productMatch.existingIdProduk },
          data: { gambar: m.publicUrl },
        });
        console.log(
          `  [DB Produk] ${m.productMatch.existingIdProduk} -> ${m.publicUrl}`
        );
      }

      if (m.productMatch?.createIfMissing) {
        const spec = m.productMatch.createIfMissing;
        const existingByName = await prisma.produkAlatPancing.findFirst({
          where: {
            namaProduk: { equals: spec.namaProduk, mode: "insensitive" },
          },
        });

        if (existingByName) {
          await prisma.produkAlatPancing.update({
            where: { idProduk: existingByName.idProduk },
            data: { gambar: m.publicUrl },
          });
          console.log(
            `  [DB Produk] ${existingByName.idProduk} (${existingByName.namaProduk}) -> ${m.publicUrl}`
          );
        } else {
          await prisma.produkAlatPancing.upsert({
            where: { idProduk: spec.idProduk },
            update: { gambar: m.publicUrl },
            create: {
              idProduk: spec.idProduk,
              namaProduk: spec.namaProduk,
              kategori: spec.kategori,
              harga: spec.harga,
              stok: spec.stok,
              deskripsiProduk: spec.deskripsiProduk,
              gambar: m.publicUrl,
            },
          });

          await prisma.detailKategoriProduk.upsert({
            where: { idProduk: spec.idProduk },
            update: { statusKategori: "Aktif" },
            create: {
              idKategori: spec.idKategori,
              namaKategori: spec.kategori,
              deskripsiKategori: spec.deskripsiKategori,
              jenisAlat: spec.jenisAlat,
              jenisUmpan: spec.jenisUmpan,
              statusKategori: "Aktif",
              idProduk: spec.idProduk,
            },
          });

          await prisma.idCounter.upsert({
            where: { prefix: "PR" },
            update: { lastNumber: 19 },
            create: { prefix: "PR", lastNumber: 19 },
          });
          await prisma.idCounter.upsert({
            where: { prefix: "KT" },
            update: { lastNumber: 19 },
            create: { prefix: "KT", lastNumber: 19 },
          });

          console.log(
            `  [DB Produk Baru] ${spec.idProduk} (${spec.namaProduk}) -> ${m.publicUrl}`
          );
        }
      }

      if (m.communityPostIds && m.communityPostIds.length > 0) {
        await prisma.postinganCommunity.updateMany({
          where: { idPostingan: { in: m.communityPostIds } },
          data: { foto: m.publicUrl },
        });
        console.log(
          `  [DB Community] ${m.communityPostIds.join(", ")} -> ${m.publicUrl}`
        );
      }
    }

    console.log("Sinkronisasi gambar & database selesai!");
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Gagal menjalankan sync-images:", err);
  process.exit(1);
});
