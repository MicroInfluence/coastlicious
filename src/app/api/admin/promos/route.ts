import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { verifySameOrigin } from "@/lib/csrf";
import { normalizePromoCode } from "@/lib/promo";
import { PromoCodeRecord } from "@/lib/seed-data";

const CreatePromoSchema = z.object({
  code: z.string().min(2).max(32),
  discountType: z.enum(["percent", "fixed"]),
  discountValue: z.number().int().min(1).max(100000),
  minOrderNgn: z.number().int().min(0).max(500000).optional(),
  maxUses: z.number().int().min(1).max(100000).nullable().optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ promos: [] });
  }
  const res = await db
    .prepare("SELECT * FROM promo_codes ORDER BY id DESC")
    .all<PromoCodeRecord>();
  return NextResponse.json({ promos: res.results ?? [] });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = CreatePromoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid promo code details." }, { status: 400 });
  }

  const code = normalizePromoCode(parsed.data.code);
  if (code.length < 2) {
    return NextResponse.json({ error: "Promo code must be at least 2 characters." }, { status: 400 });
  }

  if (parsed.data.discountType === "percent" && parsed.data.discountValue > 90) {
    return NextResponse.json({ error: "Percentage discount cannot exceed 90%." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  try {
    const res = await db
      .prepare(
        `INSERT INTO promo_codes (
          code, discount_type, discount_value, min_order_ngn, max_uses, is_active
        ) VALUES (?, ?, ?, ?, ?, 1)`
      )
      .bind(
        code,
        parsed.data.discountType,
        parsed.data.discountValue,
        parsed.data.minOrderNgn ?? 0,
        parsed.data.maxUses ?? null
      )
      .run();

    const created = await db
      .prepare("SELECT * FROM promo_codes WHERE id = ?")
      .bind(Number(res.meta.last_row_id))
      .first<PromoCodeRecord>();

    return NextResponse.json({ promo: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "A promo code with that name already exists." },
      { status: 409 }
    );
  }
}
