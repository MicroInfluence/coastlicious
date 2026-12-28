export interface PromoLike {
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order_ngn: number;
  max_uses: number | null;
  used_count: number;
  is_active: number;
}

export function normalizePromoCode(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 32);
}

export function calculatePromoDiscount(
  promo: PromoLike,
  subtotalNgn: number
): { ok: true; discountNgn: number; label: string } | { ok: false; error: string } {
  if (promo.is_active !== 1) {
    return { ok: false, error: "This promo code is not active." };
  }
  if (promo.max_uses !== null && promo.used_count >= promo.max_uses) {
    return { ok: false, error: "This promo code has reached its usage limit." };
  }
  if (subtotalNgn < promo.min_order_ngn) {
    return {
      ok: false,
      error: `Minimum order of ₦${promo.min_order_ngn.toLocaleString("en-NG")} required for this code.`,
    };
  }

  let discountNgn = 0;
  let label = "";

  if (promo.discount_type === "percent") {
    const pct = Math.max(1, Math.min(90, Math.round(promo.discount_value)));
    discountNgn = Math.min(subtotalNgn, Math.round((subtotalNgn * pct) / 100));
    label = `${pct}% off`;
  } else {
    const fixed = Math.max(1, Math.round(promo.discount_value));
    discountNgn = Math.min(subtotalNgn, fixed);
    label = `₦${fixed.toLocaleString("en-NG")} off`;
  }

  return { ok: true, discountNgn, label };
}
