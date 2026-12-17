export interface RekomendasiOption {
  value: string;
  label: string;
  hint?: string;
}

export interface RekomendasiQuestion {
  id:
    | "lokasiMancing"
    | "targetIkan"
    | "teknikMancing"
    | "pengalaman"
    | "anggaran";
  title: string;
  subtitle: string;
  options: RekomendasiOption[];
}

export const REKOMENDASI_QUESTIONS: RekomendasiQuestion[] = [
  {
    id: "lokasiMancing",
    title: "1. Di mana Anda paling sering memancing?",
    subtitle: "Pilih medan atau jenis perairan utama spot mancing Anda.",
    options: [
      { value: "Laut", label: "Laut Lepas / Karang", hint: "Arus kuat & air asin" },
      { value: "Sungai", label: "Sungai / Rawa", hint: "Spot aliran & semak" },
      { value: "Waduk / Danau", label: "Waduk / Danau", hint: "Perairan tenang & luas" },
      { value: "Kolam / Empang", label: "Kolam / Empang", hint: "Harian atau galatama" },
      { value: "Muara", label: "Muara / Tambak", hint: "Air payau" },
    ],
  },
  {
    id: "targetIkan",
    title: "2. Apa target ikan utama Anda?",
    subtitle: "Menentukan kekuatan joran, drag reel, dan jenis umpan.",
    options: [
      { value: "Kakap / Barramundi", label: "Kakap / Barramundi" },
      { value: "Gabus / Toman", label: "Gabus / Toman / Hampala" },
      { value: "Nila / Mujair", label: "Nila / Mujair / Wader" },
      { value: "Ikan Mas / Patin", label: "Ikan Mas / Patin / Bawal" },
      { value: "Bandeng", label: "Bandeng" },
      { value: "Tenggiri / GT", label: "Tenggiri / GT / Kerapu" },
    ],
  },
  {
    id: "teknikMancing",
    title: "3. Teknik memancing apa yang ingin digunakan?",
    subtitle: "Setiap teknik membutuhkan aksi joran dan umpan berbeda.",
    options: [
      { value: "Casting", label: "Casting", hint: "Lempar-gulung umpan tiruan" },
      { value: "Jigging", label: "Jigging", hint: "Umpan logam vertikal di air dalam" },
      {
        value: "Bottom Fishing",
        label: "Bottom Fishing / Dasaran",
        hint: "Umpan di dasar perairan",
      },
      {
        value: "Float / Pelampung",
        label: "Float / Pelampung",
        hint: "Santai dengan pelampung & pelet",
      },
      {
        value: "Trolling",
        label: "Trolling / Popping",
        hint: "Tarikan permukaan & predator",
      },
    ],
  },
  {
    id: "pengalaman",
    title: "4. Bagaimana tingkat pengalaman memancing Anda?",
    subtitle:
      "Membantu menyesuaikan spesifikasi alat sekaligus menyusun panduan pemula.",
    options: [
      {
        value: "Pemula",
        label: "Pemula",
        hint: "Belum memiliki pengalaman memancing",
      },
      {
        value: "Butuh Bimbingan",
        label: "Butuh Bimbingan",
        hint: "Sudah pernah memancing tetapi masih membutuhkan panduan",
      },
      {
        value: "Menengah",
        label: "Menengah",
        hint: "Sudah memahami dasar memancing",
      },
      {
        value: "Mahir",
        label: "Mahir",
        hint: "Sudah berpengalaman dan mengejar performa spesifik",
      },
    ],
  },
  {
    id: "anggaran",
    title: "5. Berapa kisaran anggaran belanja Anda?",
    subtitle: "Untuk menyaring paket alat dan umpan paling sesuai budget.",
    options: [
      { value: "Hemat", label: "Hemat (< Rp300.000 per item)" },
      { value: "Menengah", label: "Menengah (Rp200.000 - Rp450.000 per item)" },
      { value: "Lengkap", label: "Lengkap / Bebas (> Rp400.000 tersedia)" },
    ],
  },
];
