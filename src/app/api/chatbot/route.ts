import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { resolveProductImage } from "@/lib/product-image";
import { hasVerifiedProductPhoto } from "@/lib/product-image-server";
import { formatRupiah, formatTanggalIndonesia } from "@/lib/format";
import { formatVoucherBenefit } from "@/lib/shop";

interface ChatProductRef {
  idProduk: string;
  namaProduk: string;
  kategori: string;
  harga: number;
  stok: number;
  gambar: string;
}

interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

function parseBudgetLimit(msg: string): number | null {
  const normalized = msg.toLowerCase().replace(/\./g, "").replace(/,/g, "");
  const matchRb = normalized.match(
    /(?:bawah|maks|maksimal|budget|anggaran|kurang dari|<=?|rp)?\s*(\d{2,4})\s*(?:rb|ribu|k)\b/
  );
  if (matchRb) {
    return Number(matchRb[1]) * 1000;
  }
  const matchFull = normalized.match(
    /(?:bawah|maks|maksimal|budget|anggaran|kurang dari|<=?|rp)?\s*(\d{5,7})\b/
  );
  if (matchFull) {
    return Number(matchFull[1]);
  }
  if (/\bmurah\b|\bhemat\b|\bterjangkau\b/.test(normalized)) {
    return 250000;
  }
  return null;
}

function matchProductsFromCatalog(
  message: string,
  products: ChatProductRef[]
): ChatProductRef[] {
  const lower = message.toLowerCase();
  const budgetMax = parseBudgetLimit(lower);

  const categoryKeywords: Array<{ regex: RegExp; match: (p: ChatProductRef) => boolean }> = [
    { regex: /\bjoran\b|\btegek\b/, match: (p) => p.kategori === "Joran" },
    { regex: /\breel\b|\bspinning\b/, match: (p) => p.kategori === "Reel" },
    {
      regex: /\bumpan\b|\bminnow\b|\bpopper\b|\bjig\b|\blure\b|\bpelet\b|\bessen\b/,
      match: (p) =>
        p.kategori === "Umpan Buatan" || p.kategori === "Umpan Racikan UMKM",
    },
    {
      regex: /\bsenar\b|\bpe\b|\btas\b|\btang\b|\bkotak\b|\baksesoris\b/,
      match: (p) => p.kategori === "Aksesoris",
    },
  ];

  const activeCategoryMatchers = categoryKeywords.filter((c) =>
    c.regex.test(lower)
  );
  const tokens = lower
    .split(/[^a-z0-9]+/)
    .filter(
      (t) =>
        t.length >= 3 &&
        ![
          "yang",
          "untuk",
          "cari",
          "mau",
          "ada",
          "berapa",
          "harga",
          "produk",
          "pancing",
          "bawah",
          "ribu",
          "budget",
          "rekomendasi",
          "tolong",
          "dong",
          "fishiey",
        ].includes(t)
    );

  const scored = products
    .filter((p) => (budgetMax ? p.harga <= budgetMax : true))
    .map((p) => {
      let score = p.stok > 0 ? 2 : -10;
      const hay = `${p.namaProduk} ${p.kategori}`.toLowerCase();

      if (activeCategoryMatchers.length > 0) {
        if (activeCategoryMatchers.some((c) => c.match(p))) score += 8;
        else score -= 3;
      }

      for (const tok of tokens) {
        if (hay.includes(tok)) score += 5;
      }

      return { p, score };
    })
    .filter((item) => item.score >= 2)
    .sort((a, b) => b.score - a.score || a.p.harga - b.p.harga);

  return scored.slice(0, 3).map((s) => s.p);
}

function buildFallbackReply(params: {
  message: string;
  products: ChatProductRef[];
  vouchers: Array<{
    kodeVoucher: string;
    namaVoucher: string;
    tipeVoucher: string;
    jenisDiskon: string;
    nilaiDiskon: number;
    maksPotongan: number | null;
    minimalBelanja: number;
    perluRedeem: boolean;
    tanggalBerakhir: Date;
  }>;
  recentOrders: Array<{
    idFormOrder: string;
    statusPesanan: string;
    totalBayar: number;
  }>;
  isLoggedIn: boolean;
}): { reply: string; suggestedProducts: ChatProductRef[] } {
  const lower = params.message.toLowerCase();
  const matchedProducts = matchProductsFromCatalog(lower, params.products);

  // 0. Perkenalan nama / identitas chatbot
  if (
    /(siapa\s*(nama\s*)?(kamu|kau|anda)|nama\s*kamu|namamu|siapa\s*fishiey|kenalan)/.test(
      lower
    )
  ) {
    return {
      reply:
        "Halo! Namaku **Fishiey**, asisten pemancing resmi di **Dian Pancing Solo** (Surakarta). Aku siap membantu kamu mencari alat pancing sesuai anggaran, menjelaskan promo voucher & pembayaran Virtual Account, sampai memberi tips memancing!",
      suggestedProducts: [],
    };
  }

  // 1. Tanya pesanan pribadi
  if (/\bpesanan\b|\border\b|\bstatus bayar\b|\bvirtual account\b|\bva\b/.test(lower) && !/\bcheckout\b|\bcara pesan\b|\bcaranya\b/.test(lower)) {
    if (!params.isLoggedIn) {
      return {
        reply:
          "Untuk mengecek status pesanan atau nomor Virtual Account milik Anda, silakan masuk ke akun terlebih dahulu melalui tombol **Masuk**, lalu buka menu **Pesanan** di navigasi atas.",
        suggestedProducts: [],
      };
    }
    if (params.recentOrders.length === 0) {
      return {
        reply:
          "Saat ini akun Anda belum memiliki pesanan tercatat. Anda bisa mulai memilih alat pancing di halaman **Produk**, masukkan ke keranjang, lalu lakukan checkout 3 langkah dengan pembayaran simulasi Virtual Account.",
        suggestedProducts: [],
      };
    }
    const orderLines = params.recentOrders
      .map(
        (o) =>
          `- **${o.idFormOrder}**: status *${o.statusPesanan}*, total **${formatRupiah(
            o.totalBayar
          )}**`
      )
      .join("\n");
    return {
      reply: `Berikut pesanan terbaru di akun Anda:\n${orderLines}\n\nAnda dapat melihat detail lengkap atau melakukan simulasi bayar di halaman **Pesanan**.`,
      suggestedProducts: [],
    };
  }

  // 2. Tanya voucher & checkout
  if (/\bvoucher\b|\bdiskon\b|\bpotongan\b|\bredem|\bredeem\b/.test(lower)) {
    const voucherText =
      params.vouchers.length > 0
        ? params.vouchers
            .map((v) => {
              const benefit = formatVoucherBenefit(
                v.jenisDiskon,
                v.nilaiDiskon,
                v.maksPotongan,
                v.tipeVoucher
              );
              const sifat = v.perluRedeem ? "Perlu Redeem di Beranda" : "Bawaan Web";
              return `- **${v.kodeVoucher}** (${v.namaVoucher}): ${benefit} [${sifat}], min. belanja ${formatRupiah(
                v.minimalBelanja
              )}, berlaku s.d. ${formatTanggalIndonesia(v.tanggalBerakhir)}`;
            })
            .join("\n")
        : "Saat ini belum ada voucher aktif yang tersedia.";

    return {
      reply: `Ini daftar voucher aktif di Dian Pancing Solo saat ini:\n${voucherText}\n\nCara pakainya mudah:\n1. Voucher berlabel **Perlu Redeem** bisa diklaim terlebih dahulu di halaman **Beranda** (wajib masuk akun). Voucher **Bawaan Web** langsung tersedia otomatis!\n2. Saat di **Keranjang** atau **Checkout Langkah 2**, pilih hingga **2 voucher (maks. 1 ongkir + 1 diskon)** pada panel **Pilih Voucher** dan total langsung terpotong otomatis!`,
      suggestedProducts: [],
    };
  }

  if (/\bcheckout\b|\bbayar\b|\bbeli\b|\bkeranjang\b|\bongkir\b/.test(lower)) {
    return {
      reply:
        "Alur belanja di Dian Pancing Solo sangat praktis:\n1. Pilih produk di katalog (bisa tambahkan catatan kustom di detail produk) lalu klik **+ Keranjang**.\n2. Buka **Keranjang** -> **Lanjut Checkout**.\n3. Selesaikan 3 langkah: cek item keranjang -> pilih voucher di **Voucher Saya** & isi alamat pengiriman (ongkir flat) -> buat pesanan & klik **Simulasikan Pembayaran Berhasil** pada halaman Virtual Account.",
      suggestedProducts: [],
    };
  }

  // 3. Tanya community
  if (/\bcommunity\b|\bkomunitas\b|\bforum\b|\bchat grup\b|\bgroup\b/.test(lower)) {
    return {
      reply:
        "Fitur **Community** terdiri dari dua bagian utama:\n1. **Feed Postingan** (konsep seperti X): baca cerita, foto hasil mancing, klik Like, Reply, atau buat postingan baru setelah login.\n2. **Chat Group Community**: klik ikon chat di Community untuk melihat grup seperti Pancing Bekasi, Pancing Tangerang, atau Pancing Laut. Klik **Join** untuk langsung gabung tanpa persetujuan admin, atau buat grup komunitas baru!",
      suggestedProducts: [],
    };
  }

  // 4. Tanya teknik dasar / pemula / rekomendasi AI
  if (
    /\bteknik\b|\bcasting\b|\bjigging\b|\bpelampung\b|\bpemula\b|\bdrag\b|\bsenar\b|\bikat kail\b|\bcara mancing\b/.test(
      lower
    ) &&
    !/\bharga\b|\bbeli\b|\brekomendasi alat\b|\bbudget\b|\bjoran\b|\breel\b/.test(
      lower
    )
  ) {
    return {
      reply:
        "Untuk pemula, Fishiey sarankan mulai dari set **Spinning** (joran 165–180 cm + reel ukuran 2000–2500) karena mudah dikendalikan. Beberapa tips penting:\n- Atur **drag reel** sekitar 30% kekuatan senar agar tidak putus saat disentak ikan.\n- Pastikan area belakang aman sebelum melempar umpan.\n- Ingin rekomendasi set + peta lokasi + panduan 9 langkah? Coba menu **Rekomendasi AI** (`/rekomendasi`)!",
      suggestedProducts: matchedProducts.slice(0, 2),
    };
  }

  // 5. Tanya produk / kategori / budget dari database nyata
  if (
    /\bjoran\b|\breel\b|\bumpan\b|\bsenar\b|\btas\b|\btang\b|\bkotak\b|\bessen\b|\baksesoris\b|\bharga\b|\bcari\b|\bbudget\b|\bproduk\b|\brekomendasi\b/.test(
      lower
    )
  ) {
    if (matchedProducts.length === 0) {
      return {
        reply:
          "Maaf, di katalog Dian Pancing Solo saat ini belum ada produk yang cocok persis dengan kata kunci atau batas anggaran tersebut. Coba sebutkan kategori seperti **joran**, **reel**, **umpan**, **senar**, atau kunjungi halaman **Produk** & **Rekomendasi AI** ya!",
        suggestedProducts: [],
      };
    }

    const listText = matchedProducts
      .map(
        (p) =>
          `- **${p.namaProduk}** (${p.kategori}) — **${formatRupiah(
            p.harga
          )}**, stok tersisa ${p.stok} unit`
      )
      .join("\n");

    return {
      reply: `Berdasarkan katalog asli Dian Pancing Solo, ini pilihan yang cocok untuk Anda:\n${listText}\n\nKlik kartu produk di bawah ini jika ingin langsung melihat detail atau menambah ke keranjang.`,
      suggestedProducts: matchedProducts,
    };
  }

  // 6. Sapaan / bantuan umum website
  return {
    reply:
      "Halo! Aku Fishiey, asisten pemancing di **Dian Pancing Solo** (Jl. Slamet Riyadi No. 214, Surakarta — buka setiap hari 08.00–20.00 WIB). Kamu bisa tanya ke Fishiey soal:\n- Pencarian produk & harga (misal: *\"joran di bawah 300rb\"* atau *\"umpan untuk nila\"*)\n- Cara redeem voucher di Beranda & pilih maks. 2 voucher di Keranjang/Checkout\n- Cara gabung Community & buat postingan\n- Tips dasar teknik memancing atau coba halaman **Rekomendasi AI**!",
    suggestedProducts: [],
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = String(body?.message ?? "").trim();
    const rawHistory = Array.isArray(body?.history)
      ? (body.history as ChatHistoryTurn[])
      : [];

    if (!message) {
      return NextResponse.json(
        { error: "Tuliskan pertanyaan terlebih dahulu untuk Fishiey." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const now = new Date();

    const dbProducts = await prisma.produkAlatPancing.findMany({
      orderBy: { harga: "asc" },
    });
    const catalog: ChatProductRef[] = dbProducts
      .filter((p) => hasVerifiedProductPhoto(p.gambar))
      .map((p) => ({
      idProduk: p.idProduk,
      namaProduk: p.namaProduk,
      kategori: p.kategori,
      harga: p.harga,
      stok: p.stok,
      gambar: resolveProductImage({
        namaProduk: p.namaProduk,
        kategori: p.kategori,
        deskripsiProduk: p.deskripsiProduk,
        gambar: p.gambar,
      }),
    }));

    const activeVouchers = await prisma.voucher.findMany({
      where: {
        statusVoucher: "Aktif",
        tanggalBerakhir: { gte: now },
      },
      orderBy: { tanggalBerakhir: "asc" },
      take: 6,
    });

    const recentOrders = user
      ? await prisma.formOrder.findMany({
          where: { idPelanggan: user.idPelanggan },
          select: {
            idFormOrder: true,
            statusPesanan: true,
            totalBayar: true,
          },
          orderBy: { tanggalPemesanan: "desc" },
          take: 3,
        })
      : [];

    const fallback = buildFallbackReply({
      message,
      products: catalog,
      vouchers: activeVouchers,
      recentOrders,
      isLoggedIn: Boolean(user),
    });

    const apiKey = process.env.AI_API_KEY?.trim();
    const model = process.env.AI_MODEL?.trim() || "gemini-2.5-flash";

    if (!apiKey) {
      return NextResponse.json({
        source: "fallback",
        reply: fallback.reply,
        products: fallback.suggestedProducts,
      });
    }

    const compactCatalog = dbProducts.map((p) => ({
      idProduk: p.idProduk,
      nama: p.namaProduk,
      kategori: p.kategori,
      harga: p.harga,
      stok: p.stok,
      ringkas: p.deskripsiProduk.slice(0, 90),
    }));
    const compactVouchers = activeVouchers.map((v) => ({
      kode: v.kodeVoucher,
      nama: v.namaVoucher,
      jenis: v.jenisDiskon,
      nilai: v.nilaiDiskon,
      minBelanja: v.minimalBelanja,
      berakhir: v.tanggalBerakhir.toISOString().slice(0, 10),
    }));

    const conversationLines = rawHistory
      .slice(-4)
      .map(
        (h) =>
          `${h.role === "user" ? "Pengguna" : "Fishiey"}: ${String(
            h.content ?? ""
          ).slice(0, 300)}`
      )
      .join("\n");

    const prompt = `Kamu adalah "Fishiey", asisten pemancing resmi Dian Pancing Solo yang ramah dengan maskot chibi ikan bertopi di website "Dian Pancing Solo" (Surakarta).
Selalu perkenalkan dirimu sebagai Fishiey bila ditanya siapa namamu.
Jawab HANYA JSON valid tanpa markdown dengan format:
{
  "reply": "jawaban ringkas dan jelas dalam Bahasa Indonesia (maksimal 5 kalimat / bullet)",
  "productIds": ["PR...", "..."]
}

ATURAN KERAS:
1. HANYA sebut produk, harga, stok, voucher, atau pesanan yang ada di data nyata di bawah. DILARANG mengarang harga, stok, kode voucher, atau status pesanan.
2. Masukkan idProduk di "productIds" (maksimal 3) HANYA jika relevan dan benar-benar ada di katalog.
3. Jika ditanya fitur website: Redeem Voucher hanya ada di Beranda (butuh login); di Keranjang & Checkout Langkah 2 bisa pilih maksimal 2 voucher (1 ongkir + 1 diskon, gabungan voucher bawaan & hasil redeem); bayar simulasi Virtual Account; Community punya Feed + Chat Group; Rekomendasi AI + Peta di /rekomendasi.

DATA KATALOG NYATA:
${JSON.stringify(compactCatalog)}

DATA VOUCHER AKTIF NYATA:
${JSON.stringify(compactVouchers)}

STATUS PENGGUNA: ${
      user
        ? `Sudah login (${user.namaLengkap}), pesanan terbaru: ${JSON.stringify(
            recentOrders
          )}`
        : "Belum login"
    }

${conversationLines ? `RIWAYAT SINGKAT:\n${conversationLines}\n` : ""}
PERTANYAAN PENGGUNA SAAT INI:
${message}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);
    let rawText = "";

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
        if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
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
                  "Kamu adalah Fishiey, asisten pemancing resmi Dian Pancing Solo yang selalu memperkenalkan diri sebagai Fishiey jika ditanya dan membalas JSON valid Bahasa Indonesia tanpa mengarang data.",
              },
              { role: "user", content: prompt },
            ],
          }),
        });
        if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
        const data = await res.json();
        rawText = data?.choices?.[0]?.message?.content ?? "";
      }

      const parsed = JSON.parse(rawText) as {
        reply?: unknown;
        productIds?: unknown[];
      };

      const catalogMap = new Map(catalog.map((c) => [c.idProduk, c]));
      const pickedProducts = Array.isArray(parsed.productIds)
        ? parsed.productIds
            .map((id) => catalogMap.get(String(id).trim()))
            .filter((p): p is ChatProductRef => Boolean(p))
            .slice(0, 3)
        : [];

      const replyText =
        typeof parsed.reply === "string" && parsed.reply.trim()
          ? parsed.reply.trim()
          : fallback.reply;

      return NextResponse.json({
        source: "ai",
        reply: replyText,
        products:
          pickedProducts.length > 0 ? pickedProducts : fallback.suggestedProducts,
      });
    } catch (aiErr) {
      console.warn("Fishiey AI fallback activated:", aiErr);
      return NextResponse.json({
        source: "fallback",
        reply: fallback.reply,
        products: fallback.suggestedProducts,
      });
    } finally {
      clearTimeout(timer);
    }
  } catch (error) {
    console.error("POST /api/chatbot error:", error);
    return NextResponse.json(
      { error: "Fishiey sedang sibuk sebentar. Coba kirim pesan lagi ya!" },
      { status: 500 }
    );
  }
}
