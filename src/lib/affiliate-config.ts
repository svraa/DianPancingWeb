export const AFFILIATE_COOKIE_NAME = "dps_aff";
export const AFFILIATE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 hari

/**
 * Diskon pembeli (dalam persen) untuk produk yang dibeli melalui tautan afiliasi.
 * Mudah diubah sesuai kebijakan promosi toko.
 */
export const AFFILIATE_BUYER_DISCOUNT_PERCENT = 2;

export interface AffiliateTier {
  minPurchases: number;
  maxPurchases: number | null;
  rate: number;
  percentLabel: string;
  tierName: string;
}

/**
 * Skema komisi berjenjang untuk affiliator berdasarkan jumlah pembelian tercatat.
 */
export const AFFILIATE_COMMISSION_TIERS: AffiliateTier[] = [
  {
    minPurchases: 0,
    maxPurchases: 9,
    rate: 0.05,
    percentLabel: "5%",
    tierName: "Pemula (0–9 pembelian)",
  },
  {
    minPurchases: 10,
    maxPurchases: 24,
    rate: 0.07,
    percentLabel: "7%",
    tierName: "Aktif (10–24 pembelian)",
  },
  {
    minPurchases: 25,
    maxPurchases: null,
    rate: 0.1,
    percentLabel: "10%",
    tierName: "Master (25+ pembelian)",
  },
];

export function getAffiliateTier(totalConversions: number): AffiliateTier {
  for (const tier of AFFILIATE_COMMISSION_TIERS) {
    if (
      totalConversions >= tier.minPurchases &&
      (tier.maxPurchases === null || totalConversions <= tier.maxPurchases)
    ) {
      return tier;
    }
  }
  return AFFILIATE_COMMISSION_TIERS[0];
}

export function parseAffiliateCookie(
  rawValue: string | undefined | null
): Record<string, string> {
  if (!rawValue) return {};
  try {
    const decoded = decodeURIComponent(rawValue);
    const parsed = JSON.parse(decoded);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof k === "string" && typeof v === "string" && k && v) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}
