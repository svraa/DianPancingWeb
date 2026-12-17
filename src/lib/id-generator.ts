import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export const ID_PREFIX = {
  PELANGGAN: "PL",
  PRODUK: "PR",
  KATEGORI: "KT",
  ORDER: "ORD",
  ORDER_VOUCHER: "OVC",
  REVIEW: "REV",
  VOUCHER: "VCR",
  REDEEM: "RDM",
  PERSONALISASI: "PRS",
  POSTINGAN: "PST",
  REPLY: "RPL",
  COMMUNITY: "COM",
  CREATE_COMMUNITY: "FCC",
  MESSAGE: "MSG",
  PENDAFTARAN_AFFILIATOR: "FPA",
  AFFILIATOR: "AFF",
  TAUTAN_AFILIASI: "TAF",
  COMMUNITY_MEMBER: "CMB",
  POST_LIKE: "PLK",
  KERANJANG: "KRJ",
  AFFILIATE_CONVERSION: "ACV",
} as const;

export type IdPrefix = (typeof ID_PREFIX)[keyof typeof ID_PREFIX];

type DbClient = Prisma.TransactionClient | typeof prisma;

export function formatPrefixedId(prefix: string, num: number, pad = 3): string {
  return `${prefix}${String(num).padStart(pad, "0")}`;
}

/**
 * Generates an atomic sequential prefixed ID (e.g. PL001, PR001, ORD001)
 * backed by the IdCounter table in PostgreSQL.
 */
export async function generateId(
  prefix: IdPrefix | string,
  db: DbClient = prisma
): Promise<string> {
  const counter = await db.idCounter.upsert({
    where: { prefix },
    update: { lastNumber: { increment: 1 } },
    create: { prefix, lastNumber: 1 },
  });

  return formatPrefixedId(prefix, counter.lastNumber);
}

/**
 * Ensures the counter for a prefix is at least `minValue` (used after seeding).
 */
export async function syncIdCounter(
  prefix: IdPrefix | string,
  minValue: number,
  db: DbClient = prisma
): Promise<void> {
  const existing = await db.idCounter.findUnique({ where: { prefix } });
  if (!existing) {
    await db.idCounter.create({
      data: { prefix, lastNumber: minValue },
    });
    return;
  }

  if (existing.lastNumber < minValue) {
    await db.idCounter.update({
      where: { prefix },
      data: { lastNumber: minValue },
    });
  }
}
