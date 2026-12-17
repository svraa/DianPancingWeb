import { prisma } from "@/lib/prisma";
import { ORDER_STATUSES } from "@/lib/shop";
import { formatRupiah } from "@/lib/format";

export type ReportPeriod = "7hari" | "30hari" | "90hari" | "semua";

function getStartDate(period: ReportPeriod): Date | null {
  if (period === "semua") return null;
  const days = period === "7hari" ? 7 : period === "30hari" ? 30 : 90;
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function getPeriodLabel(period: ReportPeriod): string {
  switch (period) {
    case "7hari":
      return "7 Hari Terakhir";
    case "30hari":
      return "30 Hari Terakhir";
    case "90hari":
      return "90 Hari Terakhir";
    default:
      return "Seluruh Periode";
  }
}

export interface TrenAggregates {
  periodLabel: string;
  totalOrders: number;
  totalOmzet: number;
  produkTerlaris: Array<{
    idProduk: string;
    namaProduk: string;
    kategori: string;
    qty: number;
    revenue: number;
  }>;
  kategoriPerforma: Array<{
    kategori: string;
    qty: number;
    revenue: number;
  }>;
  trenHarian: Array<{
    tanggal: string;
    orders: number;
    omzet: number;
  }>;
  ratingRataRata: number;
  totalUlasan: number;
  aktivitasCommunity: {
    totalPostingan: number;
    totalBalasan: number;
    totalCommunity: number;
  };
  performaAfiliasi: {
    totalKlik: number;
    totalKonversi: number;
    totalKomisi: number;
  };
  performaVoucher: {
    totalRedeem: number;
    totalTerpakai: number;
  };
}

export interface TransaksiAggregates {
  periodLabel: string;
  volumePesanan: number;
  totalNilaiTransaksi: number;
  omzetTerbayar: number;
  alurStatus: Array<{
    status: string;
    jumlah: number;
    persen: number;
  }>;
  penggunaanVoucher: {
    pesananDenganVoucher: number;
    persentaseVoucher: number;
  };
  polaPembelian: {
    rataRataNilaiOrder: number;
    rataRataItemPerOrder: number;
    pesananDenganCatatanCustom: number;
  };
  stokMenipis: Array<{
    idProduk: string;
    namaProduk: string;
    kategori: string;
    stok: number;
  }>;
}

export interface AiNarrativeBlock {
  source: "ai" | "fallback";
  judul: string;
  narasi: string;
  poinUtama: string[];
  rekomendasi: string[];
}

export async function computeAdminAggregates(period: ReportPeriod): Promise<{
  tren: TrenAggregates;
  transaksi: TransaksiAggregates;
}> {
  const startDate = getStartDate(period);
  const periodLabel = getPeriodLabel(period);
  const dateFilter = startDate ? { gte: startDate } : undefined;

  const orders = await prisma.formOrder.findMany({
    where: dateFilter ? { tanggalPemesanan: dateFilter } : undefined,
    include: {
      details: {
        include: {
          produk: {
            select: { idProduk: true, namaProduk: true, kategori: true },
          },
        },
      },
      orderVouchers: {
        select: { idOrderVoucher: true },
      },
    },
    orderBy: { tanggalPemesanan: "asc" },
  });

  const reviews = await prisma.formReviewProduk.findMany({
    where: dateFilter ? { createdAt: dateFilter } : undefined,
    select: { rating: true },
  });
  const totalPostingan = await prisma.postinganCommunity.count({
    where: dateFilter ? { tanggalPost: dateFilter } : undefined,
  });
  const totalBalasan = await prisma.formReplyPostingan.count({
    where: dateFilter ? { tanggalReply: dateFilter } : undefined,
  });
  const totalCommunity = await prisma.community.count();
  const tautanAfiliasi = await prisma.tautanAfiliasi.findMany({
    select: { jumlahKlik: true },
  });
  const conversions = await prisma.affiliateConversion.findMany({
    where: dateFilter ? { createdAt: dateFilter } : undefined,
    select: { komisi: true },
  });
  const redeems = await prisma.formRedeemVoucher.findMany({
    where: dateFilter ? { tanggalRedeem: dateFilter } : undefined,
    select: { statusPemakaian: true },
  });
  const lowStockProducts = await prisma.produkAlatPancing.findMany({
    where: { stok: { lte: 10 } },
    select: { idProduk: true, namaProduk: true, kategori: true, stok: true },
    orderBy: { stok: "asc" },
  });

  const paidStatuses = new Set(["Dibayar", "Diproses", "Dikirim", "Diterima"]);
  const activeOrders = orders.filter((o) => o.statusPesanan !== "Dibatalkan");

  // Produk & kategori
  const prodMap = new Map<
    string,
    {
      idProduk: string;
      namaProduk: string;
      kategori: string;
      qty: number;
      revenue: number;
    }
  >();
  const katMap = new Map<
    string,
    { kategori: string; qty: number; revenue: number }
  >();
  const dailyMap = new Map<
    string,
    { tanggal: string; orders: number; omzet: number }
  >();

  let totalItemQty = 0;
  let ordersWithCustom = 0;

  for (const ord of orders) {
    const dayKey = ord.tanggalPemesanan.toISOString().slice(0, 10);
    const dayEntry = dailyMap.get(dayKey) ?? {
      tanggal: dayKey,
      orders: 0,
      omzet: 0,
    };
    dayEntry.orders += 1;
    if (paidStatuses.has(ord.statusPesanan)) {
      dayEntry.omzet += ord.totalBayar;
    }
    dailyMap.set(dayKey, dayEntry);

    if (ord.details.some((d) => Boolean(d.custom && d.custom.trim()))) {
      ordersWithCustom += 1;
    }

    for (const d of ord.details) {
      totalItemQty += d.qty;
      if (ord.statusPesanan === "Dibatalkan") continue;

      const existingProd = prodMap.get(d.idProduk) ?? {
        idProduk: d.idProduk,
        namaProduk: d.produk.namaProduk,
        kategori: d.produk.kategori,
        qty: 0,
        revenue: 0,
      };
      existingProd.qty += d.qty;
      existingProd.revenue += d.subtotal;
      prodMap.set(d.idProduk, existingProd);

      const existingKat = katMap.get(d.produk.kategori) ?? {
        kategori: d.produk.kategori,
        qty: 0,
        revenue: 0,
      };
      existingKat.qty += d.qty;
      existingKat.revenue += d.subtotal;
      katMap.set(d.produk.kategori, existingKat);
    }
  }

  const produkTerlaris = Array.from(prodMap.values())
    .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
    .slice(0, 5);

  const kategoriPerforma = Array.from(katMap.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  const trenHarian = Array.from(dailyMap.values()).slice(-10);

  const totalOmzet = orders
    .filter((o) => paidStatuses.has(o.statusPesanan))
    .reduce((sum, o) => sum + o.totalBayar, 0);

  const totalNilaiTransaksi = activeOrders.reduce(
    (sum, o) => sum + o.totalBayar,
    0
  );

  const totalUlasan = reviews.length;
  const ratingRataRata =
    totalUlasan > 0
      ? Number(
          (
            reviews.reduce((s, r) => s + r.rating, 0) / totalUlasan
          ).toFixed(2)
        )
      : 0;

  const totalKlik = tautanAfiliasi.reduce((s, t) => s + t.jumlahKlik, 0);
  const totalKomisi = conversions.reduce((s, c) => s + c.komisi, 0);
  const totalTerpakai = redeems.filter(
    (r) => r.statusPemakaian !== "Belum Dipakai"
  ).length;

  const volumePesanan = orders.length;
  const alurStatus = ORDER_STATUSES.map((status) => {
    const jumlah = orders.filter((o) => o.statusPesanan === status).length;
    const persen =
      volumePesanan > 0 ? Math.round((jumlah / volumePesanan) * 100) : 0;
    return { status, jumlah, persen };
  });

  const pesananDenganVoucher = orders.filter(
    (o) => o.orderVouchers.length > 0
  ).length;
  const persentaseVoucher =
    volumePesanan > 0
      ? Math.round((pesananDenganVoucher / volumePesanan) * 100)
      : 0;

  const rataRataNilaiOrder =
    activeOrders.length > 0
      ? Math.round(totalNilaiTransaksi / activeOrders.length)
      : 0;

  const rataRataItemPerOrder =
    volumePesanan > 0
      ? Number((totalItemQty / volumePesanan).toFixed(1))
      : 0;

  return {
    tren: {
      periodLabel,
      totalOrders: volumePesanan,
      totalOmzet,
      produkTerlaris,
      kategoriPerforma,
      trenHarian,
      ratingRataRata,
      totalUlasan,
      aktivitasCommunity: {
        totalPostingan,
        totalBalasan,
        totalCommunity,
      },
      performaAfiliasi: {
        totalKlik,
        totalKonversi: conversions.length,
        totalKomisi,
      },
      performaVoucher: {
        totalRedeem: redeems.length,
        totalTerpakai,
      },
    },
    transaksi: {
      periodLabel,
      volumePesanan,
      totalNilaiTransaksi,
      omzetTerbayar: totalOmzet,
      alurStatus,
      penggunaanVoucher: {
        pesananDenganVoucher,
        persentaseVoucher,
      },
      polaPembelian: {
        rataRataNilaiOrder,
        rataRataItemPerOrder,
        pesananDenganCatatanCustom: ordersWithCustom,
      },
      stokMenipis: lowStockProducts,
    },
  };
}

function buildFallbackTrenNarrative(tren: TrenAggregates): AiNarrativeBlock {
  const topProd = tren.produkTerlaris[0];
  const topKat = tren.kategoriPerforma[0];

  return {
    source: "fallback",
    judul: `Ringkasan Tren Pemesanan (${tren.periodLabel})`,
    narasi:
      tren.totalOrders === 0
        ? `Belum terdapat transaksi pada periode ${tren.periodLabel}. Disarankan mengaktifkan promosi voucher dan postingan komunitas untuk mendorong konversi awal.`
        : `Selama periode ${tren.periodLabel}, Dian Pancing Solo mencatat ${tren.totalOrders} pesanan dengan total omzet terbayar ${formatRupiah(
            tren.totalOmzet
          )}.${
            topProd
              ? ` Produk terlaris adalah ${topProd.namaProduk} (${topProd.qty} unit terjual),`
              : ""
          }${
            topKat
              ? ` sedangkan kategori paling dominan adalah ${topKat.kategori} (${formatRupiah(
                  topKat.revenue
                )}).`
              : ""
          } Kepuasan pelanggan terjaga dengan rata-rata rating ${tren.ratingRataRata}/5 dari ${tren.totalUlasan} ulasan.`,
    poinUtama: [
      topProd
        ? `Produk terlaris: ${topProd.namaProduk} (${topProd.qty} pcs, nilai ${formatRupiah(topProd.revenue)}).`
        : "Belum ada produk terjual pada periode terpilih.",
      `Aktivitas komunitas: ${tren.aktivitasCommunity.totalPostingan} postingan baru dan ${tren.aktivitasCommunity.totalBalasan} balasan di ${tren.aktivitasCommunity.totalCommunity} grup.`,
      `Performa voucher & afiliasi: ${tren.performaVoucher.totalRedeem} redeem voucher (${tren.performaVoucher.totalTerpakai} terpakai) serta ${tren.performaAfiliasi.totalKlik} klik afiliasi (${tren.performaAfiliasi.totalKonversi} konversi).`,
    ],
    rekomendasi: [
      topKat
        ? `Buat paket bundling kategori ${topKat.kategori} dengan Umpan Racikan UMKM untuk menaikkan nilai keranjang.`
        : "Promosikan kategori Joran dan Umpan Racikan UMKM di banner beranda.",
      "Dorong anggota komunitas chat untuk membagikan tautan afiliasi produk terlaris.",
      "Kirim pengingat penggunaan voucher yang hampir habis masa berlakunya.",
    ],
  };
}

function buildFallbackTransaksiNarrative(
  trx: TransaksiAggregates
): AiNarrativeBlock {
  const pendingCount =
    trx.alurStatus.find((s) => s.status === "Menunggu Pembayaran")?.jumlah ?? 0;
  const lowCount = trx.stokMenipis.length;
  const outCount = trx.stokMenipis.filter((p) => p.stok === 0).length;

  const kendala: string[] = [];
  if (pendingCount > 0) {
    kendala.push(
      `Terdapat ${pendingCount} pesanan masih berstatus Menunggu Pembayaran (risiko pembatalan otomatis setelah 24 jam).`
    );
  }
  if (lowCount > 0) {
    kendala.push(
      `${lowCount} produk memiliki stok menipis (<= 10 unit)${
        outCount > 0 ? `, termasuk ${outCount} produk stok habis` : ""
      }.`
    );
  }
  if (kendala.length === 0) {
    kendala.push(
      "Alur transaksi dan ketersediaan stok terpantau stabil tanpa hambatan kritis."
    );
  }

  return {
    source: "fallback",
    judul: `Ringkasan Aktivitas Transaksi (${trx.periodLabel})`,
    narasi: `Pada periode ${trx.periodLabel}, tercatat ${trx.volumePesanan} pesanan dengan nilai transaksi aktif ${formatRupiah(
      trx.totalNilaiTransaksi
    )} dan omzet terbayar ${formatRupiah(
      trx.omzetTerbayar
    )}. Rata-rata nilai pesanan mencapai ${formatRupiah(
      trx.polaPembelian.rataRataNilaiOrder
    )} dengan ${trx.polaPembelian.rataRataItemPerOrder} item per transaksi.`,
    poinUtama: [
      `Pemanfaatan voucher: ${trx.penggunaanVoucher.pesananDenganVoucher} dari ${trx.volumePesanan} pesanan (${trx.penggunaanVoucher.persentaseVoucher}%).`,
      `Pesanan dengan catatan kustom pelanggan: ${trx.polaPembelian.pesananDenganCatatanCustom} pesanan.`,
      ...kendala,
    ],
    rekomendasi: [
      lowCount > 0
        ? `Segera lakukan restock pada ${trx.stokMenipis
            .slice(0, 3)
            .map((p) => p.namaProduk)
            .join(", ")}.`
        : "Pertahankan pemantauan stok harian di menu Produk & Stok.",
      pendingCount > 0
        ? "Pantau pesanan Menunggu Pembayaran dan pastikan status pesanan Dibayar segera diproses."
        : "Pertahankan kecepatan pemrosesan pesanan ke status Diproses dan Dikirim.",
    ],
  };
}

async function callAiForNarrative(
  prompt: string,
  fallback: AiNarrativeBlock
): Promise<AiNarrativeBlock> {
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    return fallback;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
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
                  "Kamu analis bisnis e-commerce Dian Pancing Solo. Selalu jawab JSON valid Bahasa Indonesia.",
              },
              { role: "user", content: prompt },
            ],
          }),
        });
        if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
        const data = await res.json();
        rawText = data?.choices?.[0]?.message?.content ?? "";
      }
    } finally {
      clearTimeout(timer);
    }

    const match = rawText.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match ? match[0] : rawText) as {
      judul?: unknown;
      narasi?: unknown;
      poinUtama?: unknown;
      rekomendasi?: unknown;
    };

    if (
      typeof parsed?.narasi !== "string" ||
      !Array.isArray(parsed?.poinUtama) ||
      !Array.isArray(parsed?.rekomendasi)
    ) {
      return fallback;
    }

    return {
      source: "ai",
      judul:
        typeof parsed.judul === "string" && parsed.judul.trim()
          ? parsed.judul.trim()
          : fallback.judul,
      narasi: parsed.narasi.trim(),
      poinUtama: parsed.poinUtama.map((x) => String(x)).filter(Boolean),
      rekomendasi: parsed.rekomendasi.map((x) => String(x)).filter(Boolean),
    };
  } catch (error) {
    console.warn("Admin report AI fallback triggered:", error);
    return fallback;
  }
}

export async function generateAdminReports(period: ReportPeriod) {
  const { tren, transaksi } = await computeAdminAggregates(period);

  const trenFallback = buildFallbackTrenNarrative(tren);
  const transaksiFallback = buildFallbackTransaksiNarrative(transaksi);

  const trenPrompt = `Buat Laporan Tren Pemesanan Bahasa Indonesia untuk admin toko "Dian Pancing Solo" berdasarkan data agregat berikut.
Jawab HANYA JSON valid:
{
  "judul": "judul singkat",
  "narasi": "2-3 kalimat ringkasan eksekutif berdasarkan angka nyata",
  "poinUtama": ["3 insight utama dari tren produk, kategori, ulasan, community, atau afiliasi"],
  "rekomendasi": ["3 saran promosi konkret"]
}
Data Agregat:
${JSON.stringify(tren)}`;

  const transaksiPrompt = `Buat Laporan Aktivitas Transaksi & Operasional Bahasa Indonesia untuk admin toko "Dian Pancing Solo" berdasarkan data agregat berikut.
Jawab HANYA JSON valid:
{
  "judul": "judul singkat",
  "narasi": "2-3 kalimat ringkasan volume, alur status, dan pola pembelian",
  "poinUtama": ["3 temuan utama termasuk potensi kendala operasional seperti stok menipis atau pesanan menumpuk"],
  "rekomendasi": ["2-3 tindakan operasional segera"]
}
Data Agregat:
${JSON.stringify(transaksi)}`;

  const [trenAi, transaksiAi] = await Promise.all([
    callAiForNarrative(trenPrompt, trenFallback),
    callAiForNarrative(transaksiPrompt, transaksiFallback),
  ]);

  return {
    period,
    tren,
    trenAi,
    transaksi,
    transaksiAi,
  };
}
