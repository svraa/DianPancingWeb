export const VOUCHER_SELECTION_STORAGE_KEY = "dps_selected_vouchers_v1";

export interface StoredVoucherSelection {
  ongkirVoucherId: string | null;
  diskonVoucherId: string | null;
}

export function readStoredVoucherSelection(): StoredVoucherSelection {
  if (typeof window === "undefined") {
    return { ongkirVoucherId: null, diskonVoucherId: null };
  }
  try {
    const raw = window.localStorage.getItem(VOUCHER_SELECTION_STORAGE_KEY);
    if (!raw) return { ongkirVoucherId: null, diskonVoucherId: null };
    const parsed = JSON.parse(raw) as Partial<StoredVoucherSelection>;
    return {
      ongkirVoucherId:
        typeof parsed.ongkirVoucherId === "string"
          ? parsed.ongkirVoucherId
          : null,
      diskonVoucherId:
        typeof parsed.diskonVoucherId === "string"
          ? parsed.diskonVoucherId
          : null,
    };
  } catch {
    return { ongkirVoucherId: null, diskonVoucherId: null };
  }
}

export function writeStoredVoucherSelection(
  selection: StoredVoucherSelection
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      VOUCHER_SELECTION_STORAGE_KEY,
      JSON.stringify(selection)
    );
  } catch {
    // Abaikan jika localStorage diblokir browser
  }
}

export function clearStoredVoucherSelection(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(VOUCHER_SELECTION_STORAGE_KEY);
  } catch {
    // Abaikan
  }
}
