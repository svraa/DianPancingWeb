import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient, RolePelanggan } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL belum diatur di environment atau file .env");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

async function syncCounters() {
  const counters: Record<string, number> = {
    PL: 5,
    PR: 19,
    KT: 19,
    ORD: 5,
    REV: 7,
    VCR: 9,
    OVC: 1,
    RDM: 2,
    PRS: 1,
    PST: 9,
    RPL: 8,
    COM: 3,
    FCC: 3,
    MSG: 9,
    FPA: 1,
    AFF: 1,
    TAF: 2,
    CMB: 8,
    PLK: 10,
    KRJ: 2,
    ACV: 1,
  };

  for (const [prefix, lastNumber] of Object.entries(counters)) {
    const existing = await prisma.idCounter.findUnique({ where: { prefix } });
    if (!existing) {
      await prisma.idCounter.create({ data: { prefix, lastNumber } });
    } else if (existing.lastNumber < lastNumber) {
      await prisma.idCounter.update({
        where: { prefix },
        data: { lastNumber },
      });
    }
  }
}

async function main() {
  console.log("Memulai seed database Dian Pancing Solo...");

  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const userPassword = await bcrypt.hash("Pelanggan123!", 10);

  // 1. Akun Pelanggan & Admin
  const accounts = [
    {
      idPelanggan: "PL001",
      namaLengkap: "Dian Admin Solo",
      email: "admin@dianpancing.test",
      nomorTelepon: "081234567801",
      password: adminPassword,
      role: RolePelanggan.ADMIN,
    },
    {
      idPelanggan: "PL002",
      namaLengkap: "Budi Santoso",
      email: "budi@dianpancing.test",
      nomorTelepon: "081234567802",
      password: userPassword,
      role: RolePelanggan.PELANGGAN,
    },
    {
      idPelanggan: "PL003",
      namaLengkap: "Siti Rahmawati",
      email: "siti@dianpancing.test",
      nomorTelepon: "081234567803",
      password: userPassword,
      role: RolePelanggan.PELANGGAN,
    },
    {
      idPelanggan: "PL004",
      namaLengkap: "Agus Prasetyo",
      email: "agus@dianpancing.test",
      nomorTelepon: "081234567804",
      password: userPassword,
      role: RolePelanggan.PELANGGAN,
    },
    {
      idPelanggan: "PL005",
      namaLengkap: "Raka Wijaya",
      email: "raka@dianpancing.test",
      nomorTelepon: "081234567805",
      password: userPassword,
      role: RolePelanggan.PELANGGAN,
    },
  ];

  for (const acc of accounts) {
    await prisma.pelanggan.upsert({
      where: { email: acc.email },
      update: {
        namaLengkap: acc.namaLengkap,
        nomorTelepon: acc.nomorTelepon,
        role: acc.role,
      },
      create: acc,
    });
  }

  // 2. Produk & DetailKategoriProduk (18 produk lintas 5 kategori)
  const products = [
    {
      idProduk: "PR001",
      idKategori: "KT001",
      namaProduk: "Daiwa Crossfire LT 2500",
      kategori: "Reel",
      harga: 350000,
      stok: 18,
      deskripsiProduk:
        "Reel spinning ringan berteknologi Light & Tough dengan drag halus 10 kg, ideal untuk casting sungai, waduk, maupun kolam harian.",
      gambar: "/images/products/reel-spinning-daiwa-crossfire-lt-2500.webp",
      jenisAlat: "Reel Spinning 2500",
      jenisUmpan: null,
      deskripsiKategori: "Reel spinning ringan untuk air tawar dan muara",
    },
    {
      idProduk: "PR002",
      idKategori: "KT002",
      namaProduk: "Joran Kenzi 180cm",
      kategori: "Joran",
      harga: 285000,
      stok: 14,
      deskripsiProduk:
        "Joran carbon solid panjang 180 cm aksi medium-light, nyaman dipakai memancing ikan mas, patin, dan gabus seharian.",
      gambar: "/images/products/joran-carbon-kenzi-tornado-180cm.webp",
      jenisAlat: "Joran Spinning Carbon 180cm",
      jenisUmpan: null,
      deskripsiKategori: "Joran carbon kuat untuk kolam dan sungai",
    },
    {
      idProduk: "PR003",
      idKategori: "KT003",
      namaProduk: "Umpan Minnow 7cm",
      kategori: "Umpan Buatan",
      harga: 65000,
      stok: 35,
      deskripsiProduk:
        "Lure minnow floating 7 cm berat 8 gram dengan action stabil dan treble hook tajam anti karat untuk target toman dan barramundi.",
      gambar: "/images/products/set-3-umpan-minnow-crankbait-7cm.webp",
      jenisAlat: null,
      jenisUmpan: "Minnow Floating 7cm",
      deskripsiKategori: "Umpan tiruan casting predator air tawar dan payau",
    },
    {
      idProduk: "PR004",
      idKategori: "KT004",
      namaProduk: "Tas Tackle 45L",
      kategori: "Aksesoris",
      harga: 195000,
      stok: 9,
      deskripsiProduk:
        "Tas pancing kapasitas besar 45 liter bahan cordura tahan percikan air, muat hingga 4 kotak tackle, joran lipat, dan botol minum.",
      gambar: "/images/products/tas-pancing-waterproof-tackle-45l.webp",
      jenisAlat: "Tas Perlengkapan Pancing",
      jenisUmpan: null,
      deskripsiKategori: "Perlengkapan penyimpanan dan pendukung mancing",
    },
    {
      idProduk: "PR005",
      idKategori: "KT005",
      namaProduk: "Senar PE X8 150m",
      kategori: "Aksesoris",
      harga: 110000,
      stok: 26,
      deskripsiProduk:
        "Senar braided PE 8 lilitan panjang 150 meter berdiameter halus, daya tarik tinggi 22 lbs, dan tidak mudah kusut saat lemparan jauh.",
      gambar: "/images/products/senar-pe-x8-ocean-braid-150m.webp",
      jenisAlat: "Senar Braided PE X8",
      jenisUmpan: null,
      deskripsiKategori: "Senar braided kuat untuk casting dan dasaran",
    },
    {
      idProduk: "PR006",
      idKategori: "KT006",
      namaProduk: "Shimano FX 4000 FC",
      kategori: "Reel",
      harga: 395000,
      stok: 7,
      deskripsiProduk:
        "Reel Shimano original seri 4000 dengan spool aluminium AR-C, cocok untuk memancing di waduk besar, muara, dan tepi pantai.",
      gambar: "/images/products/shimano-fx-4000-f-product-showcase.webp",
      jenisAlat: "Reel Spinning 4000",
      jenisUmpan: null,
      deskripsiKategori: "Reel bertenaga besar untuk spot arus deras dan laut pinggir",
    },
    {
      idProduk: "PR007",
      idKategori: "KT007",
      namaProduk: "Joran Relix Nusantara Capung 702",
      kategori: "Joran",
      harga: 420000,
      stok: 6,
      deskripsiProduk:
        "Joran ultralight favorit pemancing Indonesia, panjang 210 cm (2-6 lbs) dengan sensitivitas tinggi untuk sensasi strike maksimal.",
      gambar: "/images/products/joran-capung.webp",
      jenisAlat: "Joran Ultralight 210cm",
      jenisUmpan: null,
      deskripsiKategori: "Joran ultralight presisi tinggi karya anak bangsa",
    },
    {
      idProduk: "PR008",
      idKategori: "KT008",
      namaProduk: "Reel Maguro Avenger 3000",
      kategori: "Reel",
      harga: 315000,
      stok: 15,
      deskripsiProduk:
        "Reel ukuran 3000 dengan 6+1 ball bearings, handle CNC aluminium ergonomis untuk tarikan ikan galatama patin maupun lele.",
      gambar: "/images/products/maguro-avenger-3000-fishing-reel-advertisement.webp",
      jenisAlat: "Reel Spinning 3000",
      jenisUmpan: null,
      deskripsiKategori: "Reel serbaguna untuk kolam galatama dan sungai",
    },
    {
      idProduk: "PR009",
      idKategori: "KT009",
      namaProduk: "Joran Tegek Oregon Batik 360cm",
      kategori: "Joran",
      harga: 145000,
      stok: 22,
      deskripsiProduk:
        "Joran tegek ruas pendek motif batik Solo 360 cm berbahan ringan, pas untuk mancing nila dan wader di Waduk Cengklik atau Bengawan Solo.",
      gambar: "/images/products/oregon-batik-fishing-rod-360cm.webp",
      jenisAlat: "Joran Tegek Carbon 360cm",
      jenisUmpan: null,
      deskripsiKategori: "Joran tegek ringkas khas pemancing waduk",
    },
    {
      idProduk: "PR010",
      idKategori: "KT010",
      namaProduk: "Joran Casting Daiwa Laguna 198cm",
      kategori: "Joran",
      harga: 540000,
      stok: 5,
      deskripsiProduk:
        "Joran baitcasting 2-section panjang 198 cm dengan cincin Fuji O-ring, ringan dan responsif untuk teknik casting gabus dan hampala.",
      gambar: "/images/products/daiwa-laguna-fishing-rod-showcase.webp",
      jenisAlat: "Joran Baitcasting 198cm",
      jenisUmpan: null,
      deskripsiKategori: "Joran baitcasting premium untuk predator",
    },
    {
      idProduk: "PR011",
      idKategori: "KT011",
      namaProduk: "Popper Laut 11cm 32gr",
      kategori: "Umpan Buatan",
      harga: 85000,
      stok: 19,
      deskripsiProduk:
        "Topwater popper dengan cekungan mulut dalam untuk cipratan air nyaring yang memancing sambaran GT dan tenggiri.",
      gambar: "/images/produk-umpan-buatan.svg",
      jenisAlat: null,
      jenisUmpan: "Topwater Popper 11cm",
      deskripsiKategori: "Umpan permukaan untuk mancing laut dan karang",
    },
    {
      idProduk: "PR012",
      idKategori: "KT012",
      namaProduk: "Soft Lure Udang Glow 5pcs",
      kategori: "Umpan Buatan",
      harga: 48000,
      stok: 42,
      deskripsiProduk:
        "Paket 5 buah soft lure udang fosfor yang menyala di air keruh maupun malam hari, lengkap dengan jighead 5 gram.",
      gambar: "/images/products/glow-shrimp-soft-lure-set.webp",
      jenisAlat: null,
      jenisUmpan: "Soft Lure Udang Glow",
      deskripsiKategori: "Umpan lembut fleksibel untuk kakap dan kerapu",
    },
    {
      idProduk: "PR013",
      idKategori: "KT013",
      namaProduk: "Metal Jig Fast 40gr",
      kategori: "Umpan Buatan",
      harga: 55000,
      stok: 8,
      deskripsiProduk:
        "Metal jig finishing holografik 40 gram dengan assist hook ganda, efektif untuk teknik light jigging di perairan dalam.",
      gambar: "/images/products/metal-jig-fast-40g-lure-advertisement.webp",
      jenisAlat: null,
      jenisUmpan: "Metal Jig 40gr",
      deskripsiKategori: "Umpan logam untuk teknik jigging laut",
    },
    {
      idProduk: "PR014",
      idKategori: "KT014",
      namaProduk: "Umpan Racikan Pelet Nila Super Solo 250gr",
      kategori: "Umpan Racikan UMKM",
      harga: 28000,
      stok: 45,
      deskripsiProduk:
        "Umpan racikan UMKM Surakarta ber-HAKI dengan aroma lumut dan udang rebon pilihan, cepat mengumpulkan nila di waduk dan kolam.",
      gambar: "/images/products/umpan-pelet-racikan-solo-250g.webp",
      jenisAlat: null,
      jenisUmpan: "Pelet Racikan Nila",
      deskripsiKategori: "Umpan racikan autentik UMKM binaan Dian Pancing Solo",
    },
    {
      idProduk: "PR015",
      idKategori: "KT015",
      namaProduk: "Umpan Racikan Patin Amis Wangi 300gr",
      kategori: "Umpan Racikan UMKM",
      harga: 35000,
      stok: 32,
      deskripsiProduk:
        "Racikan olahan UMKM Solo siap pakai untuk lomba galatama maupun mancing harian ikan patin dan bawal, daya tahan aroma lama.",
      gambar: "/images/products/umpan-racikan-patin.webp",
      jenisAlat: null,
      jenisUmpan: "Pasta Racikan Patin",
      deskripsiKategori: "Umpan lomba racikan UMKM ber-HAKI",
    },
    {
      idProduk: "PR016",
      idKategori: "KT016",
      namaProduk: "Essen Oplosan Tombro & Mas 30ml",
      kategori: "Umpan Racikan UMKM",
      harga: 45000,
      stok: 9,
      deskripsiProduk:
        "Essen tetes konsentrat racikan pengrajin umpan Solo untuk meningkatkan daya pikat umpan putih atau pelet saat cuaca mendung.",
      gambar: "/images/produk-umpan-umkm.svg",
      jenisAlat: null,
      jenisUmpan: "Essen Oplosan 30ml",
      deskripsiKategori: "Penambah aroma umpan racikan lokal",
    },
    {
      idProduk: "PR017",
      idKategori: "KT017",
      namaProduk: "Kotak Umpan 2 Sisi Waterproof",
      kategori: "Aksesoris",
      harga: 75000,
      stok: 24,
      deskripsiProduk:
        "Tackle box dua sisi berbahan plastik ABS tebal dengan seal karet tahan air dan 14 sekat rapi untuk minnow, jig, dan kail.",
      gambar: "/images/products/waterproof-double-sided-tackle-box.webp",
      jenisAlat: "Kotak Tackle Waterproof",
      jenisUmpan: null,
      deskripsiKategori: "Kotak organizer umpan dan aksesoris",
    },
    {
      idProduk: "PR018",
      idKategori: "KT018",
      namaProduk: "Tang Split Ring & Hook Remover Baja",
      kategori: "Aksesoris",
      harga: 89000,
      stok: 16,
      deskripsiProduk:
        "Tang serbaguna stainless steel anti karat lengkap dengan pemotong senar PE, pembuka split ring, dan sarung pengait pinggang.",
      gambar: "/images/produk-aksesoris.svg",
      jenisAlat: "Tang Pancing Stainless",
      jenisUmpan: null,
      deskripsiKategori: "Alat bantu lepas kail dan pasang lure",
    },
    {
      idProduk: "PR019",
      idKategori: "KT019",
      namaProduk: "Umpan Lure Minnow 9cm",
      kategori: "Umpan Buatan",
      harga: 78000,
      stok: 20,
      deskripsiProduk:
        "Umpan lure minnow panjang 9 cm dengan renangan natural dan kail treble tajam anti karat untuk teknik casting predator air tawar maupun muara.",
      gambar: "/images/products/umpan-lure-minnow-9cm.webp",
      jenisAlat: null,
      jenisUmpan: "Minnow Casting 9cm",
      deskripsiKategori: "Umpan tiruan casting predator air tawar dan muara",
    },
  ];

  for (const p of products) {
    await prisma.produkAlatPancing.upsert({
      where: { idProduk: p.idProduk },
      update: {
        namaProduk: p.namaProduk,
        kategori: p.kategori,
        harga: p.harga,
        stok: p.stok,
        deskripsiProduk: p.deskripsiProduk,
        gambar: p.gambar,
      },
      create: {
        idProduk: p.idProduk,
        namaProduk: p.namaProduk,
        kategori: p.kategori,
        harga: p.harga,
        stok: p.stok,
        deskripsiProduk: p.deskripsiProduk,
        gambar: p.gambar,
      },
    });

    await prisma.detailKategoriProduk.upsert({
      where: { idProduk: p.idProduk },
      update: {
        namaKategori: p.kategori,
        deskripsiKategori: p.deskripsiKategori,
        jenisAlat: p.jenisAlat,
        jenisUmpan: p.jenisUmpan,
        statusKategori: "Aktif",
      },
      create: {
        idKategori: p.idKategori,
        namaKategori: p.kategori,
        deskripsiKategori: p.deskripsiKategori,
        jenisAlat: p.jenisAlat,
        jenisUmpan: p.jenisUmpan,
        statusKategori: "Aktif",
        idProduk: p.idProduk,
      },
    });
  }

  // 3. Voucher Bawaan (perluRedeem = false) + Voucher Redeem (perluRedeem = true)
  const vouchers = [
    {
      idVoucher: "VCR001",
      kodeVoucher: "DISKON10",
      namaVoucher: "Diskon 10% Perlengkapan Pancing",
      tipeVoucher: "DISKON",
      jenisDiskon: "PERSEN",
      nilaiDiskon: 10,
      maksPotongan: null,
      minimalBelanja: 300000,
      perluRedeem: true,
      tanggalMulai: daysFromNow(-10),
      tanggalBerakhir: daysFromNow(30),
      statusVoucher: "Aktif",
    },
    {
      idVoucher: "VCR002",
      kodeVoucher: "ONGKIRSOLO",
      namaVoucher: "Potongan Ongkir Rp20.000",
      tipeVoucher: "ONGKIR",
      jenisDiskon: "NOMINAL",
      nilaiDiskon: 20000,
      maksPotongan: null,
      minimalBelanja: 250000,
      perluRedeem: true,
      tanggalMulai: daysFromNow(-15),
      tanggalBerakhir: daysFromNow(25),
      statusVoucher: "Aktif",
    },
    {
      idVoucher: "VCR003",
      kodeVoucher: "HEMAT25",
      namaVoucher: "Potongan Langsung Rp25.000",
      tipeVoucher: "DISKON",
      jenisDiskon: "NOMINAL",
      nilaiDiskon: 25000,
      maksPotongan: null,
      minimalBelanja: 200000,
      perluRedeem: true,
      tanggalMulai: daysFromNow(-5),
      tanggalBerakhir: daysFromNow(18),
      statusVoucher: "Aktif",
    },
    {
      idVoucher: "VCR004",
      kodeVoucher: "SOLOJAYA15",
      namaVoucher: "Promo Kilat Solo 15% (Segera Berakhir)",
      tipeVoucher: "DISKON",
      jenisDiskon: "PERSEN",
      nilaiDiskon: 15,
      maksPotongan: null,
      minimalBelanja: 500000,
      perluRedeem: true,
      tanggalMulai: daysFromNow(-12),
      tanggalBerakhir: daysFromNow(2),
      statusVoucher: "Aktif",
    },
    {
      idVoucher: "VCR005",
      kodeVoucher: "GAJIAN50",
      namaVoucher: "Diskon Gajian Rp50.000",
      tipeVoucher: "DISKON",
      jenisDiskon: "NOMINAL",
      nilaiDiskon: 50000,
      maksPotongan: null,
      minimalBelanja: 600000,
      perluRedeem: true,
      tanggalMulai: daysFromNow(-30),
      tanggalBerakhir: daysFromNow(-5),
      statusVoucher: "Kedaluwarsa",
    },
    {
      idVoucher: "VCR006",
      kodeVoucher: "HEMAT5",
      namaVoucher: "Diskon Bawaan 5% (Maks. Rp25.000)",
      tipeVoucher: "DISKON",
      jenisDiskon: "PERSEN",
      nilaiDiskon: 5,
      maksPotongan: 25000,
      minimalBelanja: 0,
      perluRedeem: false,
      tanggalMulai: daysFromNow(-15),
      tanggalBerakhir: daysFromNow(60),
      statusVoucher: "Aktif",
    },
    {
      idVoucher: "VCR007",
      kodeVoucher: "DISKON10RB",
      namaVoucher: "Potongan Bawaan Rp10.000",
      tipeVoucher: "DISKON",
      jenisDiskon: "NOMINAL",
      nilaiDiskon: 10000,
      maksPotongan: null,
      minimalBelanja: 100000,
      perluRedeem: false,
      tanggalMulai: daysFromNow(-15),
      tanggalBerakhir: daysFromNow(60),
      statusVoucher: "Aktif",
    },
    {
      idVoucher: "VCR008",
      kodeVoucher: "GRATISONGKIR",
      namaVoucher: "Gratis Ongkir Tanpa Minimal Belanja",
      tipeVoucher: "ONGKIR",
      jenisDiskon: "GRATIS_ONGKIR",
      nilaiDiskon: 0,
      maksPotongan: null,
      minimalBelanja: 0,
      perluRedeem: false,
      tanggalMulai: daysFromNow(-15),
      tanggalBerakhir: daysFromNow(60),
      statusVoucher: "Aktif",
    },
    {
      idVoucher: "VCR009",
      kodeVoucher: "ONGKIRHEMAT",
      namaVoucher: "Potongan Ongkir Bawaan Rp10.000",
      tipeVoucher: "ONGKIR",
      jenisDiskon: "NOMINAL",
      nilaiDiskon: 10000,
      maksPotongan: null,
      minimalBelanja: 150000,
      perluRedeem: false,
      tanggalMulai: daysFromNow(-15),
      tanggalBerakhir: daysFromNow(60),
      statusVoucher: "Aktif",
    },
  ];

  for (const v of vouchers) {
    await prisma.voucher.upsert({
      where: { kodeVoucher: v.kodeVoucher },
      update: {
        namaVoucher: v.namaVoucher,
        tipeVoucher: v.tipeVoucher,
        jenisDiskon: v.jenisDiskon,
        nilaiDiskon: v.nilaiDiskon,
        maksPotongan: v.maksPotongan,
        minimalBelanja: v.minimalBelanja,
        perluRedeem: v.perluRedeem,
        tanggalMulai: v.tanggalMulai,
        tanggalBerakhir: v.tanggalBerakhir,
        statusVoucher: v.statusVoucher,
      },
      create: v,
    });
  }

  // Redeem contoh
  await prisma.formRedeemVoucher.upsert({
    where: { idFormRedeem: "RDM001" },
    update: {},
    create: {
      idFormRedeem: "RDM001",
      idPelanggan: "PL002",
      idVoucher: "VCR001",
      tanggalRedeem: daysFromNow(-8),
      statusPemakaian: "Sudah Dipakai",
      tanggalPakai: daysFromNow(-7),
    },
  });

  await prisma.formRedeemVoucher.upsert({
    where: { idFormRedeem: "RDM002" },
    update: {},
    create: {
      idFormRedeem: "RDM002",
      idPelanggan: "PL002",
      idVoucher: "VCR002",
      tanggalRedeem: daysFromNow(-1),
      statusPemakaian: "Belum Dipakai",
      tanggalPakai: null,
    },
  });

  // 4. Pesanan contoh (4 status berbeda + 1 Diterima yang belum direview)
  const orders = [
    {
      idFormOrder: "ORD001",
      idPelanggan: "PL002",
      tanggalPemesanan: daysFromNow(-7),
      totalBayar: 789500,
      statusPesanan: "Diterima",
      virtualAccount: "8801081234567802",
      alamatPengiriman: "Jl. Adi Sucipto No. 45, Manahan, Banjarsari, Surakarta",
      ongkir: 15000,
      idFormRedeem: "RDM001",
      items: [
        { idProduk: "PR001", qty: 1, subtotal: 350000, custom: "Spool kanan" },
        { idProduk: "PR002", qty: 1, subtotal: 285000, custom: null },
        { idProduk: "PR005", qty: 2, subtotal: 220000, custom: "Warna hijau lumut" },
      ],
    },
    {
      idFormOrder: "ORD002",
      idPelanggan: "PL002",
      tanggalPemesanan: daysFromNow(-3),
      totalBayar: 340000,
      statusPesanan: "Diterima",
      virtualAccount: "8801081234567802",
      alamatPengiriman: "Jl. Adi Sucipto No. 45, Manahan, Banjarsari, Surakarta",
      ongkir: 15000,
      idFormRedeem: null,
      items: [
        { idProduk: "PR003", qty: 2, subtotal: 130000, custom: null },
        { idProduk: "PR004", qty: 1, subtotal: 195000, custom: null },
      ],
    },
    {
      idFormOrder: "ORD003",
      idPelanggan: "PL003",
      tanggalPemesanan: daysFromNow(-2),
      totalBayar: 499000,
      statusPesanan: "Dikirim",
      virtualAccount: "8801081234567803",
      alamatPengiriman: "Perum Solo Baru Sektor 7 Blok C-12, Sukoharjo",
      ongkir: 20000,
      idFormRedeem: null,
      items: [
        { idProduk: "PR006", qty: 1, subtotal: 395000, custom: null },
        { idProduk: "PR014", qty: 3, subtotal: 84000, custom: null },
      ],
    },
    {
      idFormOrder: "ORD004",
      idPelanggan: "PL004",
      tanggalPemesanan: daysFromNow(-1),
      totalBayar: 525000,
      statusPesanan: "Menunggu Pembayaran",
      virtualAccount: "8801081234567804",
      alamatPengiriman: "Jl. Veteran No. 88, Pasar Kliwon, Surakarta",
      ongkir: 20000,
      idFormRedeem: null,
      items: [
        { idProduk: "PR007", qty: 1, subtotal: 420000, custom: null },
        { idProduk: "PR011", qty: 1, subtotal: 85000, custom: null },
      ],
    },
    {
      idFormOrder: "ORD005",
      idPelanggan: "PL003",
      tanggalPemesanan: daysFromNow(-12),
      totalBayar: 538000,
      statusPesanan: "Diterima",
      virtualAccount: "8801081234567803",
      alamatPengiriman: "Perum Solo Baru Sektor 7 Blok C-12, Sukoharjo",
      ongkir: 15000,
      idFormRedeem: null,
      items: [
        { idProduk: "PR007", qty: 1, subtotal: 420000, custom: null },
        { idProduk: "PR014", qty: 2, subtotal: 56000, custom: null },
        { idProduk: "PR015", qty: 1, subtotal: 35000, custom: null },
      ],
    },
  ];

  for (const ord of orders) {
    await prisma.formOrder.upsert({
      where: { idFormOrder: ord.idFormOrder },
      update: {},
      create: {
        idFormOrder: ord.idFormOrder,
        idPelanggan: ord.idPelanggan,
        tanggalPemesanan: ord.tanggalPemesanan,
        totalBayar: ord.totalBayar,
        statusPesanan: ord.statusPesanan,
        virtualAccount: ord.virtualAccount,
        alamatPengiriman: ord.alamatPengiriman,
        ongkir: ord.ongkir,
      },
    });

    for (const item of ord.items) {
      await prisma.detailFormOrder.upsert({
        where: {
          idFormOrder_idProduk: {
            idFormOrder: ord.idFormOrder,
            idProduk: item.idProduk,
          },
        },
        update: {},
        create: {
          idFormOrder: ord.idFormOrder,
          idProduk: item.idProduk,
          qty: item.qty,
          subtotal: item.subtotal,
          custom: item.custom,
        },
      });
    }
  }

  // Link voucher pada order contoh (idempotent pada unique [idFormOrder, idVoucher])
  await prisma.orderVoucher.upsert({
    where: {
      idFormOrder_idVoucher: {
        idFormOrder: "ORD001",
        idVoucher: "VCR001",
      },
    },
    update: {},
    create: {
      idOrderVoucher: "OVC001",
      idFormOrder: "ORD001",
      idVoucher: "VCR001",
      idFormRedeem: "RDM001",
      nilaiPotongan: 85500,
    },
  });

  // Review contoh (ORD002 sengaja TIDAK direview agar ada contoh pesanan Diterima belum direview)
  const reviews = [
    {
      idFormReview: "REV001",
      rating: 5,
      foto: null,
      deskripsi:
        "Putaran Daiwa Crossfire LT 2500 halus sekali, tarikan patin 3 kg di Waduk Mulur aman terkendali!",
      idFormOrder: "ORD001",
      idProduk: "PR001",
      idPelanggan: "PL002",
    },
    {
      idFormReview: "REV002",
      rating: 5,
      foto: null,
      deskripsi:
        "Joran Kenzi 180cm lentur tapi kuat, pengemasan dari toko Solo juga sangat rapi pakai pipa paralon.",
      idFormOrder: "ORD001",
      idProduk: "PR002",
      idPelanggan: "PL002",
    },
    {
      idFormReview: "REV003",
      rating: 4,
      foto: null,
      deskripsi:
        "Senar PE X8 kuat dan tidak mudah keriting saat casting seharian. Pengiriman cepat.",
      idFormOrder: "ORD001",
      idProduk: "PR005",
      idPelanggan: "PL002",
    },
    {
      idFormReview: "REV004",
      rating: 5,
      foto: null,
      deskripsi:
        "Relix Capung 702 memang mantap untuk ultralight. Sensasi strike ikan nila berasa banget!",
      idFormOrder: "ORD005",
      idProduk: "PR007",
      idPelanggan: "PL003",
    },
    {
      idFormReview: "REV005",
      rating: 5,
      foto: null,
      deskripsi:
        "Pelet racikan UMKM Solo ini juara! Baru lempar 10 menit lapak langsung rame ikan nila.",
      idFormOrder: "ORD005",
      idProduk: "PR014",
      idPelanggan: "PL003",
    },
    {
      idFormReview: "REV006",
      rating: 5,
      foto: null,
      deskripsi:
        "Umpan patin amis wangi aromanya pas, tidak bikin tangan bau menyengat tapi ikan cepat ngumpul.",
      idFormOrder: "ORD005",
      idProduk: "PR015",
      idPelanggan: "PL003",
    },
  ];

  for (const rev of reviews) {
    await prisma.formReviewProduk.upsert({
      where: { idFormReview: rev.idFormReview },
      update: {},
      create: rev,
    });
  }

  // 5. Affiliator & Tautan Afiliasi (PL005)
  await prisma.formPendaftaranAffiliator.upsert({
    where: { idFormPendaftaranAffiliator: "FPA001" },
    update: {},
    create: {
      idFormPendaftaranAffiliator: "FPA001",
      idPelanggan: "PL005",
      nomorKtp: "3372011205950001",
      namaBank: "BCA",
      nomorRekening: "0153891204",
      tanggalDaftar: daysFromNow(-20),
    },
  });

  await prisma.affiliator.upsert({
    where: { idAffiliator: "AFF001" },
    update: {},
    create: {
      idAffiliator: "AFF001",
      idFormPendaftaranAffiliator: "FPA001",
      totalKomisi: 145000,
      statusAffiliator: "Aktif",
    },
  });

  await prisma.tautanAfiliasi.upsert({
    where: { idTautanAfiliasi: "TAF001" },
    update: {},
    create: {
      idTautanAfiliasi: "TAF001",
      idAffiliator: "AFF001",
      idProduk: "PR001",
      urlTautan: "raka-daiwa-crossfire",
      jumlahKlik: 34,
    },
  });

  await prisma.tautanAfiliasi.upsert({
    where: { idTautanAfiliasi: "TAF002" },
    update: {},
    create: {
      idTautanAfiliasi: "TAF002",
      idAffiliator: "AFF001",
      idProduk: "PR002",
      urlTautan: "raka-joran-kenzi",
      jumlahKlik: 19,
    },
  });

  await prisma.affiliateConversion.upsert({
    where: { idAffiliateConversion: "ACV001" },
    update: {},
    create: {
      idAffiliateConversion: "ACV001",
      idTautanAfiliasi: "TAF001",
      idFormOrder: "ORD001",
      komisi: 17500,
      statusKomisi: "Tercatat",
    },
  });

  // 6. Community & Chat
  const communities = [
    {
      idFormCreateCommunity: "FCC001",
      idCommunity: "COM001",
      idPelanggan: "PL002",
      namaCommunity: "Pancing Bekasi",
      deskripsi:
        "Komunitas pemancing wilayah Bekasi dan sekitarnya. Berbagi info spot kolam harian, galatama, dan danau Bekasi.",
      aturanCommunity:
        "Saling menghormati sesama pemancing, dilarang spam jualan di luar topik, utamakan jaga kebersihan spot.",
      jumlahAnggota: 3,
    },
    {
      idFormCreateCommunity: "FCC002",
      idCommunity: "COM002",
      idPelanggan: "PL003",
      namaCommunity: "Pancing Tangerang",
      deskripsi:
        "Tempat kumpul pemancing empang, situ, dan muara Tangerang. Diskusi umpan racikan dan teknik casting.",
      aturanCommunity:
        "Gunakan bahasa yang sopan, bagikan info spot secara akurat, dilarang menyebar hoaks.",
      jumlahAnggota: 3,
    },
    {
      idFormCreateCommunity: "FCC003",
      idCommunity: "COM003",
      idPelanggan: "PL005",
      namaCommunity: "Pancing Laut",
      deskripsi:
        "Forum pemancing laut Nusantara: teknik jigging, popping, dasaran karang, serta rekomendasi tackle tahan air asin.",
      aturanCommunity:
        "Utamakan keselamatan melaut (safety first), dukung praktik catch & release untuk ikan kecil.",
      jumlahAnggota: 2,
    },
  ];

  for (const com of communities) {
    await prisma.formCreateCommunity.upsert({
      where: { idFormCreateCommunity: com.idFormCreateCommunity },
      update: {},
      create: {
        idFormCreateCommunity: com.idFormCreateCommunity,
        idPelanggan: com.idPelanggan,
        namaCommunity: com.namaCommunity,
        deskripsiCommunity: com.deskripsi,
        aturanCommunity: com.aturanCommunity,
        statusPengajuan: "Disetujui",
      },
    });

    await prisma.community.upsert({
      where: { idCommunity: com.idCommunity },
      update: {},
      create: {
        idCommunity: com.idCommunity,
        namaCommunity: com.namaCommunity,
        deskripsi: com.deskripsi,
        jumlahAnggota: com.jumlahAnggota,
        idFormCreateCommunity: com.idFormCreateCommunity,
      },
    });
  }

  const members = [
    { idCommunityMember: "CMB001", idCommunity: "COM001", idPelanggan: "PL002" },
    { idCommunityMember: "CMB002", idCommunity: "COM001", idPelanggan: "PL003" },
    { idCommunityMember: "CMB003", idCommunity: "COM001", idPelanggan: "PL004" },
    { idCommunityMember: "CMB004", idCommunity: "COM002", idPelanggan: "PL003" },
    { idCommunityMember: "CMB005", idCommunity: "COM002", idPelanggan: "PL002" },
    { idCommunityMember: "CMB006", idCommunity: "COM002", idPelanggan: "PL005" },
    { idCommunityMember: "CMB007", idCommunity: "COM003", idPelanggan: "PL005" },
    { idCommunityMember: "CMB008", idCommunity: "COM003", idPelanggan: "PL004" },
  ];

  for (const m of members) {
    await prisma.communityMember.upsert({
      where: {
        idCommunity_idPelanggan: {
          idCommunity: m.idCommunity,
          idPelanggan: m.idPelanggan,
        },
      },
      update: {},
      create: m,
    });
  }

  const chatMessages = [
    {
      idMessage: "MSG001",
      idCommunity: "COM001",
      idPelanggan: "PL002",
      isiMessage: "Halo rekan Bekasi, akhir pekan ini rencana mancing di Situ Cibeureum atau kolam harian?",
      waktuKirim: daysFromNow(-2),
    },
    {
      idMessage: "MSG002",
      idCommunity: "COM001",
      idPelanggan: "PL003",
      isiMessage: "Kemarin coba pelet nila racikan Solo di kolam harian Tambun, hasilnya lumayan rame strike!",
      waktuKirim: daysFromNow(-2),
    },
    {
      idMessage: "MSG003",
      idCommunity: "COM001",
      idPelanggan: "PL004",
      isiMessage: "Mantap! Kalau ke danau pagi bawa joran ultralight 2-6 lbs enak banget tarikannya.",
      waktuKirim: daysFromNow(-1),
    },
    {
      idMessage: "MSG004",
      idCommunity: "COM002",
      idPelanggan: "PL003",
      isiMessage: "Selamat pagi teman-teman Tangerang, ada info empang bawal yang airnya lagi jernih?",
      waktuKirim: daysFromNow(-2),
    },
    {
      idMessage: "MSG005",
      idCommunity: "COM002",
      idPelanggan: "PL005",
      isiMessage: "Di daerah Cipondoh kemarin sore air mulai bagus, pakai essen oplosan sedikit langsung nyamber.",
      waktuKirim: daysFromNow(-1),
    },
    {
      idMessage: "MSG006",
      idCommunity: "COM002",
      idPelanggan: "PL002",
      isiMessage: "Saya baru pesan Daiwa Crossfire LT 2500 di Dian Pancing Solo, siap dipakai minggu depan!",
      waktuKirim: daysFromNow(-1),
    },
    {
      idMessage: "MSG007",
      idCommunity: "COM003",
      idPelanggan: "PL005",
      isiMessage: "Untuk light jigging kedalaman 30 meter paling pas pakai metal jig 40gr atau 60gr ya?",
      waktuKirim: daysFromNow(-2),
    },
    {
      idMessage: "MSG008",
      idCommunity: "COM003",
      idPelanggan: "PL004",
      isiMessage: "Kalau arus tenang 40gr sudah cukup, pastikan assist hook tajam dan pakai leader fluorocarbon.",
      waktuKirim: daysFromNow(-1),
    },
    {
      idMessage: "MSG009",
      idCommunity: "COM003",
      idPelanggan: "PL005",
      isiMessage: "Siap, terima kasih sarannya! Jangan lupa bilas reel pakai air tawar habis dari laut.",
      waktuKirim: daysFromNow(-1),
    },
  ];

  for (const msg of chatMessages) {
    await prisma.messageCommunity.upsert({
      where: { idMessage: msg.idMessage },
      update: {},
      create: msg,
    });
  }

  // 7. Postingan Community Feed (9 postingan, sebagian berfoto, ada like & reply)
  const posts = [
    {
      idPostingan: "PST001",
      idPelanggan: "PL002",
      judul: "Review Daiwa Crossfire LT 2500 di Waduk Cengklik Solo",
      konten:
        "Baru nyobain reel Daiwa Crossfire LT 2500 dipadukan sama joran Kenzi 180cm. Drag-nya halus banget saat narik patin babon, bobotnya ringan jadi tangan tidak pegal walau mancing dari jam 6 pagi sampai siang.",
      foto: "/images/community-spot.svg",
      tanggalPost: daysFromNow(-6),
      jumlahLikes: 3,
    },
    {
      idPostingan: "PST002",
      idPelanggan: "PL003",
      judul: "Racikan Umpan Nila Murah Meriah Pakai Pelet UMKM Solo",
      konten:
        "Tips buat teman-teman pemancing waduk: campurkan Pelet Nila Super Solo dengan sedikit air hangat dan 2 tetes essen melati. Diamkan 5 menit sebelum dibentuk di kail, ikan nila langsung ngumpul di lapak!",
      foto: "/images/produk-umpan-umkm.svg",
      tanggalPost: daysFromNow(-5),
      jumlahLikes: 2,
    },
    {
      idPostingan: "PST003",
      idPelanggan: "PL005",
      judul: "Teknik Casting Pagi Hari untuk Target Gabus & Toman",
      konten:
        "Waktu paling efektif casting di rawa dangkal adalah pukul 05.30–08.00 WIB saat permukaan air masih tenang. Gunakan minnow 7cm dengan retrieve pelan diselingi twitching pendek.",
      foto: "/images/produk-umpan-buatan.svg",
      tanggalPost: daysFromNow(-4),
      jumlahLikes: 2,
    },
    {
      idPostingan: "PST004",
      idPelanggan: "PL004",
      judul: "Checklist Isi Tas Tackle 45L Biar Nggak Ada yang Ketinggalan",
      konten:
        "Sebelum berangkat mancing selalu cek: tang split ring, leader cadangan, gunting PE, kotak umpan waterproof, jas hujan tipis, dan kotak P3K mini. Semua muat rapi di satu tas 45L.",
      foto: null,
      tanggalPost: daysFromNow(-3),
      jumlahLikes: 1,
    },
    {
      idPostingan: "PST005",
      idPelanggan: "PL002",
      judul: "Perbedaan Senar PE X4 dan X8 untuk Joran Ultralight",
      konten:
        "Setelah coba keduanya, PE X8 jauh lebih halus dan senyap saat melewati ring guide joran ultralight. Lemparan umpan ringan 3-5 gram juga terasa lebih jauh.",
      foto: null,
      tanggalPost: daysFromNow(-3),
      jumlahLikes: 1,
    },
    {
      idPostingan: "PST006",
      idPelanggan: "PL003",
      judul: "Sensasi Joran Relix Nusantara Capung 702 Saat Strike",
      konten:
        "Memang tidak salah pilih joran ultralight lokal yang satu ini. Lengkungan blank-nya bagus banget waktu meladeni tarikan ikan nila 4 jari, seru maksimal!",
      foto: "/images/products/joran-capung.webp",
      tanggalPost: daysFromNow(-2),
      jumlahLikes: 1,
    },
    {
      idPostingan: "PST007",
      idPelanggan: "PL005",
      judul: "Perawatan Reel Setelah Dipakai Mancing di Air Payau & Laut",
      konten:
        "Jangan langsung simpan reel setelah pulang dari muara atau laut. Kencangkan drag terlebih dahulu lalu bilas ringan bagian luar dengan air mengalir pelan, keringkan dengan lap microfiber.",
      foto: null,
      tanggalPost: daysFromNow(-2),
      jumlahLikes: 0,
    },
    {
      idPostingan: "PST008",
      idPelanggan: "PL004",
      judul: "Rekomendasi Spot Mancing Santai Akhir Pekan Area Surakarta",
      konten:
        "Buat warga Solo dan sekitarnya, Waduk Cengklik di Boyolali dan Waduk Mulur di Sukoharjo masih jadi favorit buat mancing tegek maupun casting ringan bareng komunitas.",
      foto: "/images/community/rekomendasi-spot-mancing-surakarta.webp",
      tanggalPost: daysFromNow(-1),
      jumlahLikes: 0,
    },
    {
      idPostingan: "PST009",
      idPelanggan: "PL002",
      judul: "Pengalaman Belanja Online di Dian Pancing Solo",
      konten:
        "Biasanya harus tanya-tanya harga lewat chat, sekarang langsung lihat stok real-time, pakai voucher DISKON10, dan bayar Virtual Account langsung diproses. Praktis banget!",
      foto: null,
      tanggalPost: daysFromNow(0),
      jumlahLikes: 0,
    },
  ];

  for (const post of posts) {
    await prisma.postinganCommunity.upsert({
      where: { idPostingan: post.idPostingan },
      update: post.foto ? { foto: post.foto } : {},
      create: post,
    });
  }

  const likes = [
    { idPostLike: "PLK001", idPostingan: "PST001", idPelanggan: "PL003" },
    { idPostLike: "PLK002", idPostingan: "PST001", idPelanggan: "PL004" },
    { idPostLike: "PLK003", idPostingan: "PST001", idPelanggan: "PL005" },
    { idPostLike: "PLK004", idPostingan: "PST002", idPelanggan: "PL002" },
    { idPostLike: "PLK005", idPostingan: "PST002", idPelanggan: "PL004" },
    { idPostLike: "PLK006", idPostingan: "PST003", idPelanggan: "PL002" },
    { idPostLike: "PLK007", idPostingan: "PST003", idPelanggan: "PL003" },
    { idPostLike: "PLK008", idPostingan: "PST004", idPelanggan: "PL002" },
    { idPostLike: "PLK009", idPostingan: "PST005", idPelanggan: "PL005" },
    { idPostLike: "PLK010", idPostingan: "PST006", idPelanggan: "PL002" },
  ];

  for (const lk of likes) {
    await prisma.postLike.upsert({
      where: {
        idPostingan_idPelanggan: {
          idPostingan: lk.idPostingan,
          idPelanggan: lk.idPelanggan,
        },
      },
      update: {},
      create: lk,
    });
  }

  const replies = [
    {
      idFormReply: "RPL001",
      idPostingan: "PST001",
      idPelanggan: "PL003",
      isiReply: "Setuju Mas Budi, saya juga pakai Crossfire 2500 awet sampai sekarang!",
      tanggalReply: daysFromNow(-5),
    },
    {
      idFormReply: "RPL002",
      idPostingan: "PST001",
      idPelanggan: "PL005",
      isiReply: "Untuk ukuran 2500 paling pas dipasangkan senar PE 1.0 atau PE 1.2 ya.",
      tanggalReply: daysFromNow(-5),
    },
    {
      idFormReply: "RPL003",
      idPostingan: "PST002",
      idPelanggan: "PL004",
      isiReply: "Terima kasih resepnya Mbak Siti, besok pagi langsung saya coba di kolam.",
      tanggalReply: daysFromNow(-4),
    },
    {
      idFormReply: "RPL004",
      idPostingan: "PST003",
      idPelanggan: "PL002",
      isiReply: "Warna minnow apa yang paling manjur kalau air agak keruh Mas Raka?",
      tanggalReply: daysFromNow(-3),
    },
    {
      idFormReply: "RPL005",
      idPostingan: "PST003",
      idPelanggan: "PL005",
      isiReply: "Kalau air keruh coba warna cerah seperti oranye atau chartreuse biar kelihatan predator.",
      tanggalReply: daysFromNow(-3),
    },
    {
      idFormReply: "RPL006",
      idPostingan: "PST006",
      idPelanggan: "PL004",
      isiReply: "Capung 702 memang favorit di komunitas, lentur tapi backbone-nya tetap kuat.",
      tanggalReply: daysFromNow(-1),
    },
    {
      idFormReply: "RPL007",
      idPostingan: "PST008",
      idPelanggan: "PL002",
      isiReply: "Kalau ke Waduk Mulur kabari ya Mas, bisa berangkat bareng dari Solo kota.",
      tanggalReply: daysFromNow(-1),
    },
    {
      idFormReply: "RPL008",
      idPostingan: "PST009",
      idPelanggan: "PL003",
      isiReply: "Betul, fitur cek stok langsung sangat membantu sebelum checkout.",
      tanggalReply: daysFromNow(0),
    },
  ];

  for (const r of replies) {
    await prisma.formReplyPostingan.upsert({
      where: { idFormReply: r.idFormReply },
      update: {},
      create: r,
    });
  }

  // Personalisasi contoh
  await prisma.personalisasiRekomendasi.upsert({
    where: { idPersonalisasi: "PRS001" },
    update: {},
    create: {
      idPersonalisasi: "PRS001",
      idPelanggan: "PL002",
      lokasiMancing: "Waduk & Danau",
      teknikMancing: "Pelampung & Dasaran",
      rekomendasiUmpan: "Umpan Racikan Pelet Nila Super Solo 250gr",
      rekomendasiAlat: "Joran Kenzi 180cm + Daiwa Crossfire LT 2500",
      jawaban: {
        targetIkan: "Nila & Patin",
        pengalaman: "Menengah",
        anggaran: "Rp500.000 - Rp1.000.000",
      },
    },
  });

  // Keranjang contoh untuk demo badge
  await prisma.keranjangItem.upsert({
    where: {
      idPelanggan_idProduk: {
        idPelanggan: "PL002",
        idProduk: "PR014",
      },
    },
    update: {},
    create: {
      idKeranjangItem: "KRJ001",
      idPelanggan: "PL002",
      idProduk: "PR014",
      qty: 2,
      custom: null,
    },
  });

  await syncCounters();
  console.log("Seed database Dian Pancing Solo selesai!");
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error("Gagal menjalankan seed:", e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });
