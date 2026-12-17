-- AlterTable: Add new columns to Voucher while preserving existing rows
ALTER TABLE "Voucher"
ADD COLUMN "tipeVoucher" TEXT NOT NULL DEFAULT 'DISKON',
ADD COLUMN "maksPotongan" INTEGER,
ADD COLUMN "perluRedeem" BOOLEAN NOT NULL DEFAULT true;

-- Normalize existing ONGKIR voucher type (e.g. ONGKIRSOLO)
UPDATE "Voucher"
SET "tipeVoucher" = 'ONGKIR',
    "jenisDiskon" = 'NOMINAL'
WHERE "jenisDiskon" = 'ONGKIR';

-- CreateTable: OrderVoucher (supports up to 2 vouchers per order: 1 ONGKIR + 1 DISKON)
CREATE TABLE "OrderVoucher" (
    "idOrderVoucher" TEXT NOT NULL,
    "idFormOrder" TEXT NOT NULL,
    "idVoucher" TEXT NOT NULL,
    "idFormRedeem" TEXT,
    "nilaiPotongan" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderVoucher_pkey" PRIMARY KEY ("idOrderVoucher")
);

-- CreateIndex
CREATE UNIQUE INDEX "OrderVoucher_idFormOrder_idVoucher_key" ON "OrderVoucher"("idFormOrder", "idVoucher");

-- AddForeignKey
ALTER TABLE "OrderVoucher" ADD CONSTRAINT "OrderVoucher_idFormOrder_fkey" FOREIGN KEY ("idFormOrder") REFERENCES "FormOrder"("idFormOrder") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderVoucher" ADD CONSTRAINT "OrderVoucher_idVoucher_fkey" FOREIGN KEY ("idVoucher") REFERENCES "Voucher"("idVoucher") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderVoucher" ADD CONSTRAINT "OrderVoucher_idFormRedeem_fkey" FOREIGN KEY ("idFormRedeem") REFERENCES "FormRedeemVoucher"("idFormRedeem") ON DELETE SET NULL ON UPDATE CASCADE;

-- Preserve existing single-voucher order links by backfilling into OrderVoucher
INSERT INTO "OrderVoucher" ("idOrderVoucher", "idFormOrder", "idVoucher", "idFormRedeem", "nilaiPotongan")
SELECT
    'OVC_MIG_' || fo."idFormOrder",
    fo."idFormOrder",
    frv."idVoucher",
    fo."idFormRedeem",
    COALESCE(v."nilaiDiskon", 0)
FROM "FormOrder" fo
JOIN "FormRedeemVoucher" frv ON frv."idFormRedeem" = fo."idFormRedeem"
JOIN "Voucher" v ON v."idVoucher" = frv."idVoucher"
WHERE fo."idFormRedeem" IS NOT NULL;

-- DropForeignKey
ALTER TABLE "FormOrder" DROP CONSTRAINT IF EXISTS "FormOrder_idFormRedeem_fkey";

-- AlterTable
ALTER TABLE "FormOrder" DROP COLUMN "idFormRedeem";
