-- CreateEnum
CREATE TYPE "RolePelanggan" AS ENUM ('PELANGGAN', 'ADMIN');

-- CreateTable
CREATE TABLE "IdCounter" (
    "prefix" TEXT NOT NULL,
    "lastNumber" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "IdCounter_pkey" PRIMARY KEY ("prefix")
);

-- CreateTable
CREATE TABLE "Pelanggan" (
    "idPelanggan" TEXT NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nomorTelepon" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "RolePelanggan" NOT NULL DEFAULT 'PELANGGAN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pelanggan_pkey" PRIMARY KEY ("idPelanggan")
);

-- CreateTable
CREATE TABLE "ProdukAlatPancing" (
    "idProduk" TEXT NOT NULL,
    "namaProduk" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "harga" INTEGER NOT NULL,
    "stok" INTEGER NOT NULL,
    "deskripsiProduk" TEXT NOT NULL,
    "gambar" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProdukAlatPancing_pkey" PRIMARY KEY ("idProduk")
);

-- CreateTable
CREATE TABLE "DetailKategoriProduk" (
    "idKategori" TEXT NOT NULL,
    "namaKategori" TEXT NOT NULL,
    "deskripsiKategori" TEXT NOT NULL,
    "jenisAlat" TEXT,
    "jenisUmpan" TEXT,
    "statusKategori" TEXT NOT NULL DEFAULT 'Aktif',
    "idProduk" TEXT NOT NULL,

    CONSTRAINT "DetailKategoriProduk_pkey" PRIMARY KEY ("idKategori")
);

-- CreateTable
CREATE TABLE "FormOrder" (
    "idFormOrder" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "tanggalPemesanan" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalBayar" INTEGER NOT NULL,
    "statusPesanan" TEXT NOT NULL DEFAULT 'Menunggu Pembayaran',
    "virtualAccount" TEXT NOT NULL,
    "alamatPengiriman" TEXT NOT NULL,
    "ongkir" INTEGER NOT NULL DEFAULT 0,
    "idFormRedeem" TEXT,

    CONSTRAINT "FormOrder_pkey" PRIMARY KEY ("idFormOrder")
);

-- CreateTable
CREATE TABLE "DetailFormOrder" (
    "idFormOrder" TEXT NOT NULL,
    "idProduk" TEXT NOT NULL,
    "qty" INTEGER NOT NULL,
    "subtotal" INTEGER NOT NULL,
    "custom" TEXT,

    CONSTRAINT "DetailFormOrder_pkey" PRIMARY KEY ("idFormOrder","idProduk")
);

-- CreateTable
CREATE TABLE "FormReviewProduk" (
    "idFormReview" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "foto" TEXT,
    "deskripsi" TEXT NOT NULL,
    "idFormOrder" TEXT NOT NULL,
    "idProduk" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormReviewProduk_pkey" PRIMARY KEY ("idFormReview")
);

-- CreateTable
CREATE TABLE "Voucher" (
    "idVoucher" TEXT NOT NULL,
    "kodeVoucher" TEXT NOT NULL,
    "namaVoucher" TEXT NOT NULL,
    "jenisDiskon" TEXT NOT NULL,
    "nilaiDiskon" INTEGER NOT NULL,
    "minimalBelanja" INTEGER NOT NULL DEFAULT 0,
    "tanggalMulai" TIMESTAMP(3) NOT NULL,
    "tanggalBerakhir" TIMESTAMP(3) NOT NULL,
    "statusVoucher" TEXT NOT NULL DEFAULT 'Aktif',

    CONSTRAINT "Voucher_pkey" PRIMARY KEY ("idVoucher")
);

-- CreateTable
CREATE TABLE "FormRedeemVoucher" (
    "idFormRedeem" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "idVoucher" TEXT NOT NULL,
    "tanggalRedeem" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statusPemakaian" TEXT NOT NULL DEFAULT 'Belum Dipakai',
    "tanggalPakai" TIMESTAMP(3),

    CONSTRAINT "FormRedeemVoucher_pkey" PRIMARY KEY ("idFormRedeem")
);

-- CreateTable
CREATE TABLE "PersonalisasiRekomendasi" (
    "idPersonalisasi" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "lokasiMancing" TEXT NOT NULL,
    "teknikMancing" TEXT NOT NULL,
    "rekomendasiUmpan" TEXT NOT NULL,
    "rekomendasiAlat" TEXT NOT NULL,
    "jawaban" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PersonalisasiRekomendasi_pkey" PRIMARY KEY ("idPersonalisasi")
);

-- CreateTable
CREATE TABLE "PostinganCommunity" (
    "idPostingan" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "konten" TEXT NOT NULL,
    "foto" TEXT,
    "tanggalPost" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "jumlahLikes" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PostinganCommunity_pkey" PRIMARY KEY ("idPostingan")
);

-- CreateTable
CREATE TABLE "FormReplyPostingan" (
    "idFormReply" TEXT NOT NULL,
    "idPostingan" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "isiReply" TEXT NOT NULL,
    "tanggalReply" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormReplyPostingan_pkey" PRIMARY KEY ("idFormReply")
);

-- CreateTable
CREATE TABLE "Community" (
    "idCommunity" TEXT NOT NULL,
    "namaCommunity" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "jumlahAnggota" INTEGER NOT NULL DEFAULT 1,
    "idFormCreateCommunity" TEXT NOT NULL,

    CONSTRAINT "Community_pkey" PRIMARY KEY ("idCommunity")
);

-- CreateTable
CREATE TABLE "FormCreateCommunity" (
    "idFormCreateCommunity" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "namaCommunity" TEXT NOT NULL,
    "deskripsiCommunity" TEXT NOT NULL,
    "aturanCommunity" TEXT NOT NULL,
    "tanggalPengajuan" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statusPengajuan" TEXT NOT NULL DEFAULT 'Disetujui',

    CONSTRAINT "FormCreateCommunity_pkey" PRIMARY KEY ("idFormCreateCommunity")
);

-- CreateTable
CREATE TABLE "MessageCommunity" (
    "idMessage" TEXT NOT NULL,
    "idCommunity" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "isiMessage" TEXT NOT NULL,
    "gambar" TEXT,
    "waktuKirim" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MessageCommunity_pkey" PRIMARY KEY ("idMessage")
);

-- CreateTable
CREATE TABLE "FormPendaftaranAffiliator" (
    "idFormPendaftaranAffiliator" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "nomorKtp" TEXT NOT NULL,
    "namaBank" TEXT NOT NULL,
    "nomorRekening" TEXT NOT NULL,
    "tanggalDaftar" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormPendaftaranAffiliator_pkey" PRIMARY KEY ("idFormPendaftaranAffiliator")
);

-- CreateTable
CREATE TABLE "Affiliator" (
    "idAffiliator" TEXT NOT NULL,
    "idFormPendaftaranAffiliator" TEXT NOT NULL,
    "totalKomisi" INTEGER NOT NULL DEFAULT 0,
    "statusAffiliator" TEXT NOT NULL DEFAULT 'Aktif',

    CONSTRAINT "Affiliator_pkey" PRIMARY KEY ("idAffiliator")
);

-- CreateTable
CREATE TABLE "TautanAfiliasi" (
    "idTautanAfiliasi" TEXT NOT NULL,
    "idAffiliator" TEXT NOT NULL,
    "idProduk" TEXT NOT NULL,
    "urlTautan" TEXT NOT NULL,
    "jumlahKlik" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TautanAfiliasi_pkey" PRIMARY KEY ("idTautanAfiliasi")
);

-- CreateTable
CREATE TABLE "CommunityMember" (
    "idCommunityMember" TEXT NOT NULL,
    "idCommunity" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CommunityMember_pkey" PRIMARY KEY ("idCommunityMember")
);

-- CreateTable
CREATE TABLE "PostLike" (
    "idPostLike" TEXT NOT NULL,
    "idPostingan" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PostLike_pkey" PRIMARY KEY ("idPostLike")
);

-- CreateTable
CREATE TABLE "KeranjangItem" (
    "idKeranjangItem" TEXT NOT NULL,
    "idPelanggan" TEXT NOT NULL,
    "idProduk" TEXT NOT NULL,
    "qty" INTEGER NOT NULL DEFAULT 1,
    "custom" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KeranjangItem_pkey" PRIMARY KEY ("idKeranjangItem")
);

-- CreateTable
CREATE TABLE "AffiliateConversion" (
    "idAffiliateConversion" TEXT NOT NULL,
    "idTautanAfiliasi" TEXT NOT NULL,
    "idFormOrder" TEXT NOT NULL,
    "komisi" INTEGER NOT NULL,
    "statusKomisi" TEXT NOT NULL DEFAULT 'Tercatat',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AffiliateConversion_pkey" PRIMARY KEY ("idAffiliateConversion")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pelanggan_email_key" ON "Pelanggan"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Pelanggan_nomorTelepon_key" ON "Pelanggan"("nomorTelepon");

-- CreateIndex
CREATE UNIQUE INDEX "DetailKategoriProduk_idProduk_key" ON "DetailKategoriProduk"("idProduk");

-- CreateIndex
CREATE UNIQUE INDEX "FormReviewProduk_idFormOrder_idProduk_idPelanggan_key" ON "FormReviewProduk"("idFormOrder", "idProduk", "idPelanggan");

-- CreateIndex
CREATE UNIQUE INDEX "Voucher_kodeVoucher_key" ON "Voucher"("kodeVoucher");

-- CreateIndex
CREATE UNIQUE INDEX "Community_idFormCreateCommunity_key" ON "Community"("idFormCreateCommunity");

-- CreateIndex
CREATE UNIQUE INDEX "Affiliator_idFormPendaftaranAffiliator_key" ON "Affiliator"("idFormPendaftaranAffiliator");

-- CreateIndex
CREATE UNIQUE INDEX "TautanAfiliasi_urlTautan_key" ON "TautanAfiliasi"("urlTautan");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityMember_idCommunity_idPelanggan_key" ON "CommunityMember"("idCommunity", "idPelanggan");

-- CreateIndex
CREATE UNIQUE INDEX "PostLike_idPostingan_idPelanggan_key" ON "PostLike"("idPostingan", "idPelanggan");

-- CreateIndex
CREATE UNIQUE INDEX "KeranjangItem_idPelanggan_idProduk_key" ON "KeranjangItem"("idPelanggan", "idProduk");

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateConversion_idTautanAfiliasi_idFormOrder_key" ON "AffiliateConversion"("idTautanAfiliasi", "idFormOrder");

-- AddForeignKey
ALTER TABLE "DetailKategoriProduk" ADD CONSTRAINT "DetailKategoriProduk_idProduk_fkey" FOREIGN KEY ("idProduk") REFERENCES "ProdukAlatPancing"("idProduk") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormOrder" ADD CONSTRAINT "FormOrder_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormOrder" ADD CONSTRAINT "FormOrder_idFormRedeem_fkey" FOREIGN KEY ("idFormRedeem") REFERENCES "FormRedeemVoucher"("idFormRedeem") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetailFormOrder" ADD CONSTRAINT "DetailFormOrder_idFormOrder_fkey" FOREIGN KEY ("idFormOrder") REFERENCES "FormOrder"("idFormOrder") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DetailFormOrder" ADD CONSTRAINT "DetailFormOrder_idProduk_fkey" FOREIGN KEY ("idProduk") REFERENCES "ProdukAlatPancing"("idProduk") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormReviewProduk" ADD CONSTRAINT "FormReviewProduk_idFormOrder_fkey" FOREIGN KEY ("idFormOrder") REFERENCES "FormOrder"("idFormOrder") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormReviewProduk" ADD CONSTRAINT "FormReviewProduk_idProduk_fkey" FOREIGN KEY ("idProduk") REFERENCES "ProdukAlatPancing"("idProduk") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormReviewProduk" ADD CONSTRAINT "FormReviewProduk_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormRedeemVoucher" ADD CONSTRAINT "FormRedeemVoucher_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormRedeemVoucher" ADD CONSTRAINT "FormRedeemVoucher_idVoucher_fkey" FOREIGN KEY ("idVoucher") REFERENCES "Voucher"("idVoucher") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PersonalisasiRekomendasi" ADD CONSTRAINT "PersonalisasiRekomendasi_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostinganCommunity" ADD CONSTRAINT "PostinganCommunity_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormReplyPostingan" ADD CONSTRAINT "FormReplyPostingan_idPostingan_fkey" FOREIGN KEY ("idPostingan") REFERENCES "PostinganCommunity"("idPostingan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormReplyPostingan" ADD CONSTRAINT "FormReplyPostingan_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Community" ADD CONSTRAINT "Community_idFormCreateCommunity_fkey" FOREIGN KEY ("idFormCreateCommunity") REFERENCES "FormCreateCommunity"("idFormCreateCommunity") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormCreateCommunity" ADD CONSTRAINT "FormCreateCommunity_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageCommunity" ADD CONSTRAINT "MessageCommunity_idCommunity_fkey" FOREIGN KEY ("idCommunity") REFERENCES "Community"("idCommunity") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MessageCommunity" ADD CONSTRAINT "MessageCommunity_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FormPendaftaranAffiliator" ADD CONSTRAINT "FormPendaftaranAffiliator_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Affiliator" ADD CONSTRAINT "Affiliator_idFormPendaftaranAffiliator_fkey" FOREIGN KEY ("idFormPendaftaranAffiliator") REFERENCES "FormPendaftaranAffiliator"("idFormPendaftaranAffiliator") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TautanAfiliasi" ADD CONSTRAINT "TautanAfiliasi_idAffiliator_fkey" FOREIGN KEY ("idAffiliator") REFERENCES "Affiliator"("idAffiliator") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TautanAfiliasi" ADD CONSTRAINT "TautanAfiliasi_idProduk_fkey" FOREIGN KEY ("idProduk") REFERENCES "ProdukAlatPancing"("idProduk") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityMember" ADD CONSTRAINT "CommunityMember_idCommunity_fkey" FOREIGN KEY ("idCommunity") REFERENCES "Community"("idCommunity") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommunityMember" ADD CONSTRAINT "CommunityMember_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostLike" ADD CONSTRAINT "PostLike_idPostingan_fkey" FOREIGN KEY ("idPostingan") REFERENCES "PostinganCommunity"("idPostingan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostLike" ADD CONSTRAINT "PostLike_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KeranjangItem" ADD CONSTRAINT "KeranjangItem_idPelanggan_fkey" FOREIGN KEY ("idPelanggan") REFERENCES "Pelanggan"("idPelanggan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KeranjangItem" ADD CONSTRAINT "KeranjangItem_idProduk_fkey" FOREIGN KEY ("idProduk") REFERENCES "ProdukAlatPancing"("idProduk") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateConversion" ADD CONSTRAINT "AffiliateConversion_idTautanAfiliasi_fkey" FOREIGN KEY ("idTautanAfiliasi") REFERENCES "TautanAfiliasi"("idTautanAfiliasi") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateConversion" ADD CONSTRAINT "AffiliateConversion_idFormOrder_fkey" FOREIGN KEY ("idFormOrder") REFERENCES "FormOrder"("idFormOrder") ON DELETE CASCADE ON UPDATE CASCADE;
