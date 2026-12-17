import {
  matchVerifiedFishingSpots,
  type RecommendedLocationResult,
} from "@/lib/fishing-spots-data";

export interface CatalogProductForAI {
  idProduk: string;
  namaProduk: string;
  kategori: string;
  harga: number;
  stok: number;
  deskripsiProduk: string;
  gambar: string;
  avgRating?: number;
  totalUlasan?: number;
  detailKategori: {
    jenisAlat: string | null;
    jenisUmpan: string | null;
  } | null;
}

export interface RekomendasiAnswers {
  lokasiMancing: string;
  targetIkan: string;
  teknikMancing: string;
  pengalaman: string;
  anggaran: string;
  domisili?: string;
  catatanTambahan?: string;
}

export type KelompokRekomendasi =
  | "Joran"
  | "Reel"
  | "Senar"
  | "Umpan"
  | "Aksesoris";

export interface RecommendedItemOutput {
  idProduk: string;
  kelompokRekomendasi: KelompokRekomendasi;
  alasan: string;
  kesesuaianTeknik: string;
  product: CatalogProductForAI;
}

export interface RekomendasiResult {
  source: "ai" | "rule-based";
  ringkasan: string;
  lokasiRekomendasi: RecommendedLocationResult[];
  areaNote: string;
  hasExactAreaMatch: boolean;
  alat: RecommendedItemOutput[];
  umpan: RecommendedItemOutput[];
}

export function isSenarProduct(p: CatalogProductForAI): boolean {
  const text = `${p.namaProduk} ${p.deskripsiProduk} ${
    p.detailKategori?.jenisAlat ?? ""
  }`.toLowerCase();
  return /(senar|\bpe\b|braided|monofilamen|fluorocarbon|leader)/i.test(text);
}

export function getKelompokRekomendasi(
  p: CatalogProductForAI
): KelompokRekomendasi {
  if (p.kategori === "Joran") return "Joran";
  if (p.kategori === "Reel") return "Reel";
  if (p.kategori === "Umpan Buatan" || p.kategori === "Umpan Racikan UMKM") {
    return "Umpan";
  }
  if (isSenarProduct(p)) return "Senar";
  return "Aksesoris";
}

function scoreBudget(harga: number, anggaran: string): number {
  if (anggaran === "Hemat") {
    if (harga <= 160000) return 5;
    if (harga <= 300000) return 3;
    return -3;
  }
  if (anggaran === "Menengah") {
    if (harga >= 150000 && harga <= 430000) return 4;
    if (harga < 150000) return 2;
    return 0;
  }
  if (harga >= 280000) return 4;
  return 1;
}

function buildRuleReason(
  product: CatalogProductForAI,
  answers: RekomendasiAnswers
): string {
  const kelompok = getKelompokRekomendasi(product);
  if (kelompok === "Joran") {
    return `Aksi dan panjang ${product.namaProduk} seimbang untuk teknik ${answers.teknikMancing} di ${answers.lokasiMancing} dengan target ${answers.targetIkan}.`;
  }
  if (kelompok === "Reel") {
    return `Daya drag dan putaran halus ${product.namaProduk} mendukung tarikan ${answers.targetIkan} untuk tingkat pengalaman ${answers.pengalaman}.`;
  }
  if (kelompok === "Senar") {
    return `Kekuatan tarik dan kelenturan ${product.namaProduk} menjaga sensitivitas saat ${answers.teknikMancing} menghadapi ${answers.targetIkan}.`;
  }
  if (kelompok === "Aksesoris") {
    return `${product.namaProduk} membuat perlengkapan di ${answers.lokasiMancing} lebih tertata, aman, dan praktis dibawa.`;
  }
  return `Aroma dan gerak ${product.namaProduk} efektif memikat ${answers.targetIkan} saat menerapkan teknik ${answers.teknikMancing}.`;
}

function buildTeknikMatchLabel(
  product: CatalogProductForAI,
  answers: RekomendasiAnswers
): string {
  const kelompok = getKelompokRekomendasi(product);
  if (kelompok === "Joran" || kelompok === "Reel" || kelompok === "Senar") {
    return `Cocok untuk ${answers.teknikMancing} • Target ${answers.targetIkan}`;
  }
  if (kelompok === "Umpan") {
    return `Efektif untuk ${answers.targetIkan} di ${answers.lokasiMancing}`;
  }
  return `Pendukung wajib sesi ${answers.teknikMancing}`;
}

export function generateRuleBasedRecommendations(
  answers: RekomendasiAnswers,
  catalog: CatalogProductForAI[]
): RekomendasiResult {
  const available = catalog.filter((p) => p.stok > 0);
  const pool = available.length > 0 ? available : catalog;
  const extraText = (answers.catatanTambahan ?? "").toLowerCase();

  function scoreProduct(p: CatalogProductForAI): number {
    const text = `${p.namaProduk} ${p.deskripsiProduk} ${p.kategori} ${
      p.detailKategori?.jenisAlat ?? ""
    } ${p.detailKategori?.jenisUmpan ?? ""}`.toLowerCase();

    let score = scoreBudget(p.harga, answers.anggaran);

    if (answers.lokasiMancing === "Laut" || answers.lokasiMancing === "Muara") {
      if (/(laut|popper|jig|4000|muara|glow|udang|gt|kakap|karat)/.test(text)) {
        score += 6;
      }
      if (/(tegek|nila|waduk)/.test(text)) score -= 3;
    } else if (answers.lokasiMancing === "Waduk / Danau") {
      if (/(waduk|danau|nila|tegek|capung|2500|patin|pelet)/.test(text)) {
        score += 6;
      }
    } else if (answers.lokasiMancing === "Kolam / Empang") {
      if (/(kolam|patin|mas|tombro|essen|galatama|kenzi|3000|pelet)/.test(text)) {
        score += 6;
      }
    } else if (answers.lokasiMancing === "Sungai") {
      if (/(sungai|gabus|toman|hampala|casting|minnow|capung|laguna|2500)/.test(text)) {
        score += 6;
      }
    }

    if (answers.teknikMancing === "Casting") {
      if (/(casting|minnow|soft lure|laguna|capung|pe x8|2500|gabus|toman)/.test(text)) {
        score += 6;
      }
    } else if (answers.teknikMancing === "Jigging") {
      if (/(jig|4000|3000|pe x8|tas|tang)/.test(text)) score += 6;
    } else if (answers.teknikMancing === "Float / Pelampung") {
      if (/(tegek|pelet|nila|essen|pelampung|kenzi)/.test(text)) score += 6;
    } else if (answers.teknikMancing === "Bottom Fishing") {
      if (/(3000|4000|kenzi|patin|mas|essen|dasaran)/.test(text)) score += 6;
    } else if (answers.teknikMancing === "Trolling") {
      if (/(popper|4000|pe x8|gt|tenggiri|minnow)/.test(text)) score += 6;
    }

    const targetTokens = answers.targetIkan
      .toLowerCase()
      .split(/[/\s]+/)
      .filter((t) => t.length >= 3);
    for (const token of targetTokens) {
      if (text.includes(token)) score += 4;
    }

    if (
      answers.pengalaman === "Pemula" ||
      answers.pengalaman === "Butuh Bimbingan"
    ) {
      if (/(tegek|kenzi|crossfire|fx|pelet|tas|kotak)/.test(text)) score += 3;
      if (/(baitcasting|jigging)/.test(text)) score -= 1;
    } else if (answers.pengalaman === "Mahir") {
      if (/(capung|laguna|pe x8|metal jig|popper)/.test(text)) score += 2;
    }

    if (extraText) {
      const words = extraText.split(/\s+/).filter((w) => w.length >= 3);
      for (const w of words) {
        if (text.includes(w)) score += 3;
      }
    }

    return score;
  }

  const joranList = pool
    .filter((p) => p.kategori === "Joran")
    .sort((a, b) => scoreProduct(b) - scoreProduct(a));
  const reelList = pool
    .filter((p) => p.kategori === "Reel")
    .sort((a, b) => scoreProduct(b) - scoreProduct(a));
  const senarList = pool
    .filter((p) => p.kategori === "Aksesoris" && isSenarProduct(p))
    .sort((a, b) => scoreProduct(b) - scoreProduct(a));
  const aksesorisPendukungList = pool
    .filter((p) => p.kategori === "Aksesoris" && !isSenarProduct(p))
    .sort((a, b) => scoreProduct(b) - scoreProduct(a));
  const umpanList = pool
    .filter(
      (p) =>
        p.kategori === "Umpan Buatan" || p.kategori === "Umpan Racikan UMKM"
    )
    .sort((a, b) => scoreProduct(b) - scoreProduct(a));

  const pickedAlat: CatalogProductForAI[] = [];
  if (joranList[0]) pickedAlat.push(joranList[0]);
  if (reelList[0]) pickedAlat.push(reelList[0]);
  if (senarList[0]) pickedAlat.push(senarList[0]);
  if (aksesorisPendukungList[0]) pickedAlat.push(aksesorisPendukungList[0]);

  const pickedUmpan = umpanList.slice(0, 2);

  const spotMatch = matchVerifiedFishingSpots({
    lokasiMancing: answers.lokasiMancing,
    targetIkan: answers.targetIkan,
    teknikMancing: answers.teknikMancing,
    pengalaman: answers.pengalaman,
    domisili: answers.domisili,
  });

  const domisiliLabel = answers.domisili?.trim()
    ? ` di area ${answers.domisili.trim()}`
    : "";

  return {
    source: "rule-based",
    ringkasan: `Paket rekomendasi lengkap untuk perairan ${answers.lokasiMancing}${domisiliLabel} dengan teknik ${answers.teknikMancing}, target ${answers.targetIkan}, serta level ${answers.pengalaman}.`,
    lokasiRekomendasi: spotMatch.spots,
    areaNote: spotMatch.areaNote,
    hasExactAreaMatch: spotMatch.hasExactAreaMatch,
    alat: pickedAlat.map((p) => ({
      idProduk: p.idProduk,
      kelompokRekomendasi: getKelompokRekomendasi(p),
      alasan: buildRuleReason(p, answers),
      kesesuaianTeknik: buildTeknikMatchLabel(p, answers),
      product: p,
    })),
    umpan: pickedUmpan.map((p) => ({
      idProduk: p.idProduk,
      kelompokRekomendasi: "Umpan",
      alasan: buildRuleReason(p, answers),
      kesesuaianTeknik: buildTeknikMatchLabel(p, answers),
      product: p,
    })),
  };
}

function parseJsonFromAiText(raw: string): unknown | null {
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

export async function generateRecommendationsWithAI(
  answers: RekomendasiAnswers,
  catalog: CatalogProductForAI[]
): Promise<RekomendasiResult> {
  const fallback = generateRuleBasedRecommendations(answers, catalog);
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    return fallback;
  }

  const catalogMap = new Map(catalog.map((p) => [p.idProduk, p]));
  const compactCatalog = catalog
    .filter((p) => p.stok > 0)
    .map((p) => ({
      idProduk: p.idProduk,
      namaProduk: p.namaProduk,
      kategori: p.kategori,
      harga: p.harga,
      deskripsi: p.deskripsiProduk,
    }));

  const prompt = `Kamu adalah asisten ahli toko pancing "Dian Pancing Solo".
Jawab HANYA dalam format JSON valid tanpa markdown dengan struktur:
{
  "ringkasan": "1-2 kalimat ringkasan profil pemancing dan kecocokan set dalam Bahasa Indonesia",
  "alat": [{"idProduk": "PR...", "alasan": "alasan singkat 1 kalimat", "kesesuaianTeknik": "frasa singkat kecocokan teknik"}],
  "umpan": [{"idProduk": "PR...", "alasan": "alasan singkat 1 kalimat", "kesesuaianTeknik": "frasa singkat kecocokan target/medan"}]
}
Aturan wajib:
1. HANYA gunakan idProduk yang ada di daftar katalog di bawah. Dilarang membuat idProduk baru.
2. Untuk "alat", usahakan memilih 1 Joran, 1 Reel, 1 Senar, dan 1 Aksesoris pendukung yang relevan (total 3-4 item).
3. Untuk "umpan", pilih maksimal 2 produk (Umpan Buatan / Umpan Racikan UMKM).
4. Sesuaikan dengan profil pemancing:
Lokasi perairan: ${answers.lokasiMancing}
Domisili / Kota: ${answers.domisili || "Surakarta / Solo Raya"}
Target ikan: ${answers.targetIkan}
Teknik: ${answers.teknikMancing}
Pengalaman: ${answers.pengalaman}
Anggaran: ${answers.anggaran}
Catatan: ${answers.catatanTambahan || "-"}

Katalog Produk:
${JSON.stringify(compactCatalog)}`;

  try {
    let rawText = "";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    try {
      const isGemini =
        model.toLowerCase().includes("gemini") || apiKey.startsWith("AIza");

      if (isGemini) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            model
          )}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.3,
                responseMimeType: "application/json",
              },
            }),
          }
        );

        if (!res.ok) {
          throw new Error(`Gemini HTTP ${res.status}`);
        }
        const data = await res.json();
        rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      } else {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model,
            temperature: 0.3,
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "Kamu asisten rekomendasi alat pancing Bahasa Indonesia yang selalu membalas JSON valid.",
              },
              { role: "user", content: prompt },
            ],
          }),
        });

        if (!res.ok) {
          throw new Error(`OpenAI HTTP ${res.status}`);
        }
        const data = await res.json();
        rawText = data?.choices?.[0]?.message?.content ?? "";
      }
    } finally {
      clearTimeout(timer);
    }

    const parsed = parseJsonFromAiText(rawText) as {
      ringkasan?: unknown;
      alat?: Array<{
        idProduk?: unknown;
        alasan?: unknown;
        kesesuaianTeknik?: unknown;
      }>;
      umpan?: Array<{
        idProduk?: unknown;
        alasan?: unknown;
        kesesuaianTeknik?: unknown;
      }>;
    } | null;

    if (!parsed || typeof parsed !== "object") {
      return fallback;
    }

    const validateList = (
      list:
        | Array<{
            idProduk?: unknown;
            alasan?: unknown;
            kesesuaianTeknik?: unknown;
          }>
        | undefined
    ): RecommendedItemOutput[] => {
      if (!Array.isArray(list)) return [];
      const seen = new Set<string>();
      const out: RecommendedItemOutput[] = [];
      for (const item of list) {
        const id = String(item?.idProduk ?? "").trim();
        const product = catalogMap.get(id);
        if (!product || seen.has(id)) continue;
        seen.add(id);
        out.push({
          idProduk: id,
          kelompokRekomendasi: getKelompokRekomendasi(product),
          alasan:
            String(item?.alasan ?? "").trim() ||
            buildRuleReason(product, answers),
          kesesuaianTeknik:
            String(item?.kesesuaianTeknik ?? "").trim() ||
            buildTeknikMatchLabel(product, answers),
          product,
        });
      }
      return out;
    };

    const validAlat = validateList(parsed.alat);
    const validUmpan = validateList(parsed.umpan);

    if (validAlat.length === 0 && validUmpan.length === 0) {
      return fallback;
    }

    return {
      source: "ai",
      ringkasan:
        typeof parsed.ringkasan === "string" && parsed.ringkasan.trim()
          ? parsed.ringkasan.trim()
          : fallback.ringkasan,
      lokasiRekomendasi: fallback.lokasiRekomendasi,
      areaNote: fallback.areaNote,
      hasExactAreaMatch: fallback.hasExactAreaMatch,
      alat: validAlat.length > 0 ? validAlat : fallback.alat,
      umpan: validUmpan.length > 0 ? validUmpan : fallback.umpan,
    };
  } catch (error) {
    console.warn("AI recommendation fallback activated:", error);
    return fallback;
  }
}
