import { cookies } from "next/headers";
import type { FormOrder } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { generateId, ID_PREFIX } from "@/lib/id-generator";
import {
  AFFILIATE_BUYER_DISCOUNT_PERCENT,
  AFFILIATE_COOKIE_NAME,
  getAffiliateTier,
  parseAffiliateCookie,
} from "@/lib/affiliate-config";

/**
 * Mencatat konversi afiliasi dan menambahkan komisi berjenjang ke Affiliator
 * saat pembayaran Virtual Account berhasil dikonfirmasi.
 */
export async function recordAffiliateConversion(
  order: Pick<FormOrder, "idFormOrder" | "idPelanggan" | "totalBayar">
): Promise<void> {
  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(AFFILIATE_COOKIE_NAME)?.value;
    const affiliateMap = parseAffiliateCookie(rawCookie);

    if (Object.keys(affiliateMap).length === 0) {
      return;
    }

    const fullOrder = await prisma.formOrder.findUnique({
      where: { idFormOrder: order.idFormOrder },
      include: { details: true },
    });

    if (!fullOrder) return;

    for (const detail of fullOrder.details) {
      const kode = affiliateMap[detail.idProduk];
      if (!kode) continue;

      const tautan = await prisma.tautanAfiliasi.findUnique({
        where: { urlTautan: kode },
        include: {
          affiliator: {
            include: {
              pendaftaran: { select: { idPelanggan: true } },
            },
          },
        },
      });

      if (!tautan || tautan.idProduk !== detail.idProduk) continue;
      if (tautan.affiliator.statusAffiliator !== "Aktif") continue;
      if (tautan.affiliator.pendaftaran.idPelanggan === fullOrder.idPelanggan) {
        continue;
      }

      await prisma.$transaction(async (tx) => {
        const already = await tx.affiliateConversion.findUnique({
          where: {
            idTautanAfiliasi_idFormOrder: {
              idTautanAfiliasi: tautan.idTautanAfiliasi,
              idFormOrder: fullOrder.idFormOrder,
            },
          },
        });
        if (already) return;

        const existingCount = await tx.affiliateConversion.count({
          where: {
            tautan: { idAffiliator: tautan.idAffiliator },
          },
        });

        const tier = getAffiliateTier(existingCount);
        const buyerDiscount = Math.floor(
          (detail.subtotal * AFFILIATE_BUYER_DISCOUNT_PERCENT) / 100
        );
        const netAmount = Math.max(0, detail.subtotal - buyerDiscount);
        const komisi = Math.round(netAmount * tier.rate);

        const idAffiliateConversion = await generateId(
          ID_PREFIX.AFFILIATE_CONVERSION,
          tx
        );

        await tx.affiliateConversion.create({
          data: {
            idAffiliateConversion,
            idTautanAfiliasi: tautan.idTautanAfiliasi,
            idFormOrder: fullOrder.idFormOrder,
            komisi,
            statusKomisi: "Tercatat",
          },
        });

        await tx.affiliator.update({
          where: { idAffiliator: tautan.idAffiliator },
          data: {
            totalKomisi: { increment: komisi },
          },
        });
      });
    }
  } catch (error) {
    console.error("recordAffiliateConversion error:", error);
  }
}
