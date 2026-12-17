export interface VerifiedFishingSpot {
  id: string;
  nama: string;
  area: string;
  kotaKeywords: string[];
  jenisPerairan: "Waduk / Danau" | "Sungai" | "Laut" | "Muara" | "Kolam / Empang";
  lat: number;
  lng: number;
  potensiIkan: string[];
  teknikCocok: string[];
  levelCocok: Array<"Pemula" | "Butuh Bimbingan" | "Menengah" | "Mahir">;
  alasanDasar: string;
  catatanAkses: string;
}

/**
 * Daftar lokasi perairan publik terverifikasi di Indonesia (berpusat di Solo Raya,
 * Jawa Tengah, DIY, dan spot populer Jabodetabek/Jawa Barat) agar AI maupun
 * sistem rule-based tidak pernah mengarang alamat atau titik lokasi fiktif.
 */
export const VERIFIED_FISHING_SPOTS: VerifiedFishingSpot[] = [
  {
    id: "spot-cengklik",
    nama: "Waduk Cengklik",
    area: "Kec. Ngemplak, Kab. Boyolali, Jawa Tengah (sekitar 20 menit dari Kota Surakarta)",
    kotaKeywords: ["solo", "surakarta", "boyolali", "kartasura", "sukoharjo", "karanganyar", "jawa tengah"],
    jenisPerairan: "Waduk / Danau",
    lat: -7.5094,
    lng: 110.7289,
    potensiIkan: ["Nila / Mujair", "Ikan Mas / Patin", "Gabus / Toman"],
    teknikCocok: ["Float / Pelampung", "Bottom Fishing", "Casting"],
    levelCocok: ["Pemula", "Butuh Bimbingan", "Menengah", "Mahir"],
    alasanDasar:
      "Akses tepian luas, arus tenang, dan banyak spot landai yang ramah bagi pemula maupun pencari ikan nila dan patin dengan tegek atau spinning ringan.",
    catatanAkses: "Spot publik di area tanggul dan tepian waduk; perhatikan rambu area terlarang sekitar pintu air.",
  },
  {
    id: "spot-mulur",
    nama: "Waduk Mulur",
    area: "Kec. Bendosari, Kab. Sukoharjo, Jawa Tengah",
    kotaKeywords: ["solo", "surakarta", "sukoharjo", "wonogiri", "karanganyar", "jawa tengah"],
    jenisPerairan: "Waduk / Danau",
    lat: -7.6852,
    lng: 110.8739,
    potensiIkan: ["Nila / Mujair", "Gabus / Toman", "Ikan Mas / Patin"],
    teknikCocok: ["Float / Pelampung", "Casting", "Bottom Fishing"],
    levelCocok: ["Pemula", "Butuh Bimbingan", "Menengah"],
    alasanDasar:
      "Suasana tenang dekat Surakarta selatan dengan potensi nila, gabus, dan patin; nyaman untuk latihan melempar umpan maupun teknik pelampung.",
    catatanAkses: "Jalur tepian mudah dijangkau kendaraan roda dua maupun empat.",
  },
  {
    id: "spot-gajah-mungkur",
    nama: "Waduk Gajah Mungkur",
    area: "Kec. Wonogiri, Kab. Wonogiri, Jawa Tengah",
    kotaKeywords: ["solo", "surakarta", "wonogiri", "sukoharjo", "karanganyar", "jawa tengah"],
    jenisPerairan: "Waduk / Danau",
    lat: -7.8355,
    lng: 110.9036,
    potensiIkan: ["Ikan Mas / Patin", "Nila / Mujair", "Gabus / Toman"],
    teknikCocok: ["Bottom Fishing", "Float / Pelampung", "Casting"],
    levelCocok: ["Pemula", "Butuh Bimbingan", "Menengah", "Mahir"],
    alasanDasar:
      "Waduk besar dengan variasi kedalaman untuk target patin dan nila ukuran konsumsi; cocok untuk set spinning medium maupun dasaran.",
    catatanAkses: "Area wisata & tepian publik tersedia di sekitar sisi utara dan barat waduk.",
  },
  {
    id: "spot-rowo-jombor",
    nama: "Rowo Jombor",
    area: "Kec. Bayat / Krakitan, Kab. Klaten, Jawa Tengah",
    kotaKeywords: ["solo", "surakarta", "klaten", "jogja", "yogyakarta", "boyolali", "jawa tengah"],
    jenisPerairan: "Waduk / Danau",
    lat: -7.7524,
    lng: 110.6256,
    potensiIkan: ["Nila / Mujair", "Ikan Mas / Patin", "Gabus / Toman"],
    teknikCocok: ["Float / Pelampung", "Bottom Fishing", "Casting"],
    levelCocok: ["Pemula", "Butuh Bimbingan", "Menengah"],
    alasanDasar:
      "Spot populer pemancing tegek dan pelampung sekitar Klaten–Solo dengan populasi nila dan ikan air tawar yang melimpah.",
    catatanAkses: "Tanggul beton keliling memudahkan pemancing pemula menempatkan joran.",
  },
  {
    id: "spot-bengawan-solo",
    nama: "Aliran Sungai Bengawan Solo (Area Jurug – Surakarta)",
    area: "Perbatasan Surakarta – Karanganyar, Jawa Tengah",
    kotaKeywords: ["solo", "surakarta", "karanganyar", "sragen", "sukoharjo", "jawa tengah"],
    jenisPerairan: "Sungai",
    lat: -7.5612,
    lng: 110.8586,
    potensiIkan: ["Ikan Mas / Patin", "Nila / Mujair", "Gabus / Toman"],
    teknikCocok: ["Bottom Fishing", "Float / Pelampung", "Casting"],
    levelCocok: ["Butuh Bimbingan", "Menengah", "Mahir"],
    alasanDasar:
      "Sungai utama Kota Surakarta dengan karakter arus sedang hingga deras untuk teknik dasaran, baung/patin sungai, dan casting tepian.",
    catatanAkses: "Selalu pantau debit air dan arus sebelum turun ke bantaran sungai.",
  },
  {
    id: "spot-kedung-ombo",
    nama: "Waduk Kedung Ombo",
    area: "Perbatasan Kab. Sragen, Grobogan & Boyolali, Jawa Tengah",
    kotaKeywords: ["solo", "surakarta", "sragen", "boyolali", "grobogan", "semarang", "jawa tengah"],
    jenisPerairan: "Waduk / Danau",
    lat: -7.2581,
    lng: 110.8318,
    potensiIkan: ["Gabus / Toman", "Nila / Mujair", "Ikan Mas / Patin"],
    teknikCocok: ["Casting", "Bottom Fishing", "Float / Pelampung"],
    levelCocok: ["Butuh Bimbingan", "Menengah", "Mahir"],
    alasanDasar:
      "Spot favorit pemburu predator air tawar seperti gabus/toman serta nila ukuran besar dengan variasi teluk dan pepohonan terendam.",
    catatanAkses: "Disarankan membawa pelindung matahari dan perlengkapan keselamatan jika naik perahu sewa.",
  },
  {
    id: "spot-pantai-sadeng",
    nama: "Kawasan Pantai & Tebing Pantai Sadeng",
    area: "Kec. Girisubo, Kab. Gunungkidul, D.I. Yogyakarta",
    kotaKeywords: ["solo", "surakarta", "jogja", "yogyakarta", "gunungkidul", "klaten", "wonogiri"],
    jenisPerairan: "Laut",
    lat: -8.1912,
    lng: 110.8007,
    potensiIkan: ["Tenggiri / GT", "Kakap / Barramundi"],
    teknikCocok: ["Casting", "Jigging", "Trolling", "Bottom Fishing"],
    levelCocok: ["Menengah", "Mahir"],
    alasanDasar:
      "Salah satu akses laut selatan terdekat dari Solo Raya dengan pelabuhan nelayan dan spot rockfishing/perahu untuk predator laut.",
    catatanAkses: "Ombak laut selatan cukup kuat; pemula wajib ditemani pemancing berpengalaman.",
  },
  {
    id: "spot-morosari-demak",
    nama: "Kawasan Muara & Tambak Morosari",
    area: "Kec. Sayung, Kab. Demak, Jawa Tengah",
    kotaKeywords: ["semarang", "demak", "kudus", "jawa tengah", "solo", "surakarta"],
    jenisPerairan: "Muara",
    lat: -6.9255,
    lng: 110.4832,
    potensiIkan: ["Kakap / Barramundi", "Bandeng"],
    teknikCocok: ["Casting", "Bottom Fishing", "Float / Pelampung"],
    levelCocok: ["Butuh Bimbingan", "Menengah", "Mahir"],
    alasanDasar:
      "Pertemuan air payau dan muara mangrove yang dikenal produktif untuk kakap putih (barramundi) dan bandeng tambak.",
    catatanAkses: "Gunakan alas kaki anti-slip di area pematang tambak dan jembatan kayu.",
  },
  {
    id: "spot-situ-cipondoh",
    nama: "Situ Cipondoh",
    area: "Kec. Cipondoh, Kota Tangerang, Banten",
    kotaKeywords: ["tangerang", "jakarta", "bekasi", "banten", "jabodetabek"],
    jenisPerairan: "Waduk / Danau",
    lat: -6.1917,
    lng: 106.6662,
    potensiIkan: ["Nila / Mujair", "Gabus / Toman", "Ikan Mas / Patin"],
    teknikCocok: ["Float / Pelampung", "Casting", "Bottom Fishing"],
    levelCocok: ["Pemula", "Butuh Bimbingan", "Menengah"],
    alasanDasar:
      "Danau perkotaan yang mudah diakses untuk latihan casting ringan, pelampung nila, dan gabus tepian.",
    catatanAkses: "Area terbuka umum; jaga kebersihan dan hindari titik wisata ramai.",
  },
  {
    id: "spot-muara-angke",
    nama: "Kawasan Muara & Pesisir Muara Angke",
    area: "Kec. Penjaringan, Jakarta Utara, DKI Jakarta",
    kotaKeywords: ["jakarta", "tangerang", "bekasi", "jabodetabek", "depok"],
    jenisPerairan: "Muara",
    lat: -6.1056,
    lng: 106.7745,
    potensiIkan: ["Kakap / Barramundi", "Bandeng", "Tenggiri / GT"],
    teknikCocok: ["Casting", "Bottom Fishing", "Jigging"],
    levelCocok: ["Butuh Bimbingan", "Menengah", "Mahir"],
    alasanDasar:
      "Titik muara dan keberangkatan menuju perairan Teluk Jakarta untuk barramundi maupun target pelagis.",
    catatanAkses: "Ikuti aturan kawasan pelabuhan dan gunakan pelampung bila menyewa perahu.",
  },
  {
    id: "spot-kalimalang-bekasi",
    nama: "Bantaran Sungai / Kanal Kalimalang – Bekasi",
    area: "Kota & Kab. Bekasi, Jawa Barat",
    kotaKeywords: ["bekasi", "jakarta", "cikarang", "jabodetabek"],
    jenisPerairan: "Sungai",
    lat: -6.2489,
    lng: 106.9924,
    potensiIkan: ["Ikan Mas / Patin", "Nila / Mujair", "Gabus / Toman"],
    teknikCocok: ["Bottom Fishing", "Float / Pelampung", "Casting"],
    levelCocok: ["Pemula", "Butuh Bimbingan", "Menengah"],
    alasanDasar:
      "Spot harian favorit pemancing Bekasi untuk teknik pelampung dan dasaran dengan akses tepian yang rata.",
    catatanAkses: "Pilih titik tepian yang aman dari lalu lintas jalan inspeksi.",
  },
];

export interface RecommendedLocationResult {
  id: string;
  nama: string;
  area: string;
  jenisPerairan: string;
  lat: number;
  lng: number;
  potensiIkan: string[];
  alasan: string;
  kesesuaianPengalaman: string;
  catatanAkses: string;
}

export interface SpotMatchingOutput {
  spots: RecommendedLocationResult[];
  areaNote: string;
  hasExactAreaMatch: boolean;
}

export function matchVerifiedFishingSpots(params: {
  lokasiMancing: string;
  targetIkan: string;
  teknikMancing: string;
  pengalaman: string;
  domisili?: string;
}): SpotMatchingOutput {
  const domisiliClean = (params.domisili ?? "").trim().toLowerCase();
  const stopWords = new Set([
    "kota",
    "kab",
    "kabupaten",
    "kec",
    "kecamatan",
    "kel",
    "kelurahan",
    "provinsi",
    "daerah",
    "indonesia",
  ]);
  const domisiliTokens = domisiliClean
    .split(/[\s,.-]+/)
    .filter((t) => t.length >= 3 && !stopWords.has(t));

  let exactCityHits = 0;

  const scored = VERIFIED_FISHING_SPOTS.map((spot) => {
    let score = 0;

    if (spot.jenisPerairan === params.lokasiMancing) {
      score += 10;
    } else if (
      params.lokasiMancing === "Kolam / Empang" &&
      spot.jenisPerairan === "Waduk / Danau"
    ) {
      // Untuk kolam/empang umum, waduk tenang terdekat menjadi referensi publik yang terverifikasi
      score += 4;
    }

    if (spot.potensiIkan.includes(params.targetIkan)) {
      score += 6;
    }
    if (spot.teknikCocok.includes(params.teknikMancing)) {
      score += 5;
    }
    if (
      spot.levelCocok.includes(
        params.pengalaman as VerifiedFishingSpot["levelCocok"][number]
      )
    ) {
      score += 4;
    }

    let cityMatch = false;
    if (domisiliTokens.length > 0) {
      for (const tok of domisiliTokens) {
        if (
          spot.kotaKeywords.some((k) => k.includes(tok) || tok.includes(k)) ||
          spot.area.toLowerCase().includes(tok)
        ) {
          score += 9;
          cityMatch = true;
        }
      }
    } else if (spot.kotaKeywords.includes("solo")) {
      // Default fokus toko Dian Pancing Solo
      score += 2;
    }

    if (cityMatch) exactCityHits += 1;

    return { spot, score, cityMatch };
  }).sort((a, b) => b.score - a.score);

  const picked = scored.slice(0, 3).map(({ spot }) => {
    const expLabel =
      params.pengalaman === "Pemula" || params.pengalaman === "Butuh Bimbingan"
        ? spot.levelCocok.includes("Pemula")
          ? `Sangat sesuai untuk ${params.pengalaman}: tepian relatif bersahabat dan cocok untuk latihan dasar.`
          : `Cocok untuk ${params.pengalaman} dengan pendampingan pemancing berpengalaman.`
        : `Sesuai untuk tingkat ${params.pengalaman} dengan variasi titik lempar dan arus yang menantang.`;

    const isKolamFallback =
      params.lokasiMancing === "Kolam / Empang" &&
      spot.jenisPerairan !== "Kolam / Empang";

    return {
      id: spot.id,
      nama: spot.nama,
      area: spot.area,
      jenisPerairan: spot.jenisPerairan,
      lat: spot.lat,
      lng: spot.lng,
      potensiIkan: spot.potensiIkan,
      alasan: isKolamFallback
        ? `Sebagai alternatif perairan terbuka terverifikasi selain pemancingan lokal Anda: ${spot.alasanDasar}`
        : spot.alasanDasar,
      kesesuaianPengalaman: expLabel,
      catatanAkses: spot.catatanAkses,
    };
  });

  const hasExactAreaMatch = domisiliTokens.length === 0 || exactCityHits > 0;
  let areaNote =
    "Menampilkan lokasi perairan umum terverifikasi yang cocok dengan profil memancing Anda.";

  if (params.lokasiMancing === "Kolam / Empang") {
    areaNote =
      "Data kolam/empang komersial spesifik tidak dikarang. Kami menampilkan perairan umum terbuka terdekat yang terverifikasi; untuk kolam harian/galatama, cek daftar kolam resmi di komunitas pemancing setempat.";
  } else if (!hasExactAreaMatch && domisiliClean) {
    areaNote = `Data lokasi terverifikasi untuk wilayah "${params.domisili?.trim()}" masih terbatas di basis data kami. Berikut referensi spot perairan publik terverifikasi yang paling mendekati karakter perairan dan teknik pilihan Anda.`;
  }

  return {
    spots: picked,
    areaNote,
    hasExactAreaMatch,
  };
}
