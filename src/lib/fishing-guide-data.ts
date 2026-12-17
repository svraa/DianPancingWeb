export interface BeginnerGuideStep {
  stepNumber: number;
  judul: string;
  ringkasan: string;
  penjelasan: string;
  tipsPenting: string;
  ilustrasiLabel: string;
}

export const BEGINNER_FISHING_GUIDE_STEPS: BeginnerGuideStep[] = [
  {
    stepNumber: 1,
    judul: "Mengenal Perlengkapan Memancing",
    ringkasan: "Pahami 4 komponen inti: joran, reel, senar, dan kail/umpan.",
    penjelasan:
      "Joran bertugas melentur meredam tarikan ikan, reel menampung serta menggulung senar, senar menghubungkan Anda dengan ikan, sedangkan umpan + kail memikat target. Untuk awal, hindari membawa terlalu banyak aksesori agar fokus berlatih nyaman.",
    tipsPenting:
      "Cukup siapkan 1 set joran spinning, 1 gulung senar utama, beberapa ukuran kail, dan 2 jenis umpan.",
    ilustrasiLabel: "Joran + Reel + Senar + Umpan",
  },
  {
    stepNumber: 2,
    judul: "Memilih Joran dan Reel yang Sesuai",
    ringkasan: "Padukan panjang & kelenturan joran dengan ukuran reel (1000–3000).",
    penjelasan:
      "Pemancing pemula sangat disarankan memakai set spinning karena paling mudah dikendalikan tanpa kusut (backlash). Panjang joran 165–180 cm berpasangan dengan reel ukuran 2000–2500 ideal untuk sungai, waduk, dan kolam.",
    tipsPenting:
      "Pastikan kaki reel terkunci rapat pada dudukan (reel seat) joran dan tidak goyang.",
    ilustrasiLabel: "Set Spinning Seimbang",
  },
  {
    stepNumber: 3,
    judul: "Memasang Senar pada Reel",
    ringkasan: "Buka bail arm, ikat simpul arbor knot pada spool, dan gulung rapat.",
    penjelasan:
      "Masukkan senar melewati seluruh cincin kolong (ring guide) joran dari ujung menuju reel, buka kawat penahan (bail arm), ikat pada spool dengan kencang, tutup bail arm kembali, lalu gulung sambil menahan senar dengan kain agar tersusun rata.",
    tipsPenting:
      "Sisakan jarak sekitar 2–3 mm dari bibir luar spool agar senar tidak mudah meluber kusut saat dilempar.",
    ilustrasiLabel: "Spool Terisi Rapi 2-3mm dari Bibir",
  },
  {
    stepNumber: 4,
    judul: "Mengikat Kail dan Memasang Umpan",
    ringkasan: "Gunakan simpul sederhana yang kuat seperti Clinch Knot.",
    penjelasan:
      "Masukkan ujung senar ke lubang kail, putar 5–6 lilitan mengelilingi senar utama, selipkan kembali ke lingkaran pangkal, basahi sedikit dengan air, lalu tarik perlahan hingga kencang. Untuk umpan pelet atau cacing, pastikan ujung runcing kail tetap sedikit terbuka agar mudah menancap.",
    tipsPenting:
      "Selalu uji kekuatan ikatan dengan menarik perlahan memakai tangan sebelum melempar ke air.",
    ilustrasiLabel: "Simpul Kail Kuat & Ujung Kail Terbuka",
  },
  {
    stepNumber: 5,
    judul: "Memahami Teknik Dasar Casting & Pelampung",
    ringkasan: "Pilih teknik paling mudah sesuai kondisi air.",
    penjelasan:
      "Jika memakai teknik pelampung (float), atur kedalaman stopper sesuai kedalaman air lalu tunggu pelampung tenggelam/bergerak. Jika memakai casting umpan tiruan, lempar ke dekat struktur air lalu gulung stabil dengan sesekali jeda.",
    tipsPenting:
      "Atur rem spool (drag) reel sekitar 30% kekuatan senar agar saat ikan besar menyambar, senar tidak langsung putus.",
    ilustrasiLabel: "Atur Drag Reel Sebelum Lempar",
  },
  {
    stepNumber: 6,
    judul: "Teknik Melempar Umpan dengan Aman",
    ringkasan: "Periksa area belakang dan samping sebelum mengayunkan joran.",
    penjelasan:
      "Pegang gagang joran dengan jari telunjuk menahan senar, buka bail arm reel, ayunkan joran perlahan ke belakang lalu dorong halus ke depan sambil melepaskan jari telunjuk di sudut ~45 derajat agar umpan meluncur jauh dan akurat.",
    tipsPenting:
      "Jangan melempar terlalu keras pada percobaan awal; utamakan akurasi dan pastikan tidak ada orang di belakang Anda.",
    ilustrasiLabel: "Sudut Lepas Jari 45 Derajat",
  },
  {
    stepNumber: 7,
    judul: "Menunggu dan Mendeteksi Gigitan Ikan",
    ringkasan: "Amati ujung joran, kelenturan senar, atau gerakan pelampung.",
    penjelasan:
      "Letakkan ujung jari pada gagang joran untuk merasakan getaran halus. Ketika ikan mulai memakan umpan, pelampung akan bergetar lalu tenggelam, atau ujung joran melengkung mendadak. Jangan langsung panik menyentak terlalu cepat.",
    tipsPenting:
      "Tunggu hingga tarikan terasa mantap sebelum melakukan hentakan halus ke atas (hookset).",
    ilustrasiLabel: "Hookset Tegas Namun Terkontrol",
  },
  {
    stepNumber: 8,
    judul: "Mengangkat Ikan dengan Teknik yang Benar",
    ringkasan: "Pompa perlahan dengan kelenturan joran, bukan menarik lurus.",
    penjelasan:
      "Angkat joran ke posisi jam 10–11 untuk memanfaatkan kelenturan batang joran, lalu gulung reel saat Anda menurunkan joran kembali ke arah ikan (teknik pumping). Jika ikan melawan keras, biarkan drag reel berbunyi melepaskan sedikit senar.",
    tipsPenting:
      "Jangan pernah mengangkat ikan berat langsung ke udara hanya dengan menggulung reel; gunakan serok/landing net di tepian.",
    ilustrasiLabel: "Posisi Joran Jam 10-11 + Landing Net",
  },
  {
    stepNumber: 9,
    judul: "Melepaskan Kail dan Menangani Ikan dengan Aman",
    ringkasan: "Gunakan tang pancing dan basahi tangan sebelum menyentuh ikan.",
    penjelasan:
      "Basahi tangan terlebih dahulu jika ikan akan dilepas kembali (catch & release) agar lapisan lendir pelindungnya tidak rusak. Gunakan tang pancing berujung panjang untuk melepas kail terutama pada ikan bergigi tajam atau bersirip duri.",
    tipsPenting:
      "Lepaskan kail dengan tenang di atas permukaan lembut atau ember air bersih.",
    ilustrasiLabel: "Lepas Kail Aman dengan Tang",
  },
];

export const SAFETY_AND_ENVIRONMENT_NOTES = {
  keselamatan: [
    "Periksa kondisi sekitar (orang di belakang, ranting, dan kabel listrik atas) sebelum melempar joran.",
    "Simpan kail cadangan dan umpan ber-treble hook di kotak tertutup agar tidak menginjak atau tersangkut jari.",
    "Gunakan alas kaki anti-slip di tepian waduk, sungai berbatu, atau karang; pakai pelampung bila memancing dari perahu.",
    "Waspadai perubahan cuaca mendadak, petir, dan naiknya debit arus sungai.",
  ],
  lingkungan: [
    "Bawa pulang kembali sisa kemasan umpan, botol plastik, dan potongan senar bekas agar tidak menjerat satwa air.",
    "Lepaskan kembali ikan berukuran terlalu kecil atau ikan bertelur demi kelestarian populasi.",
    "Patuhi rambu larangan memancing di kawasan konservasi, pintu air, maupun area wisata umum.",
  ],
};
