import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { calculatePromoDiscount, normalizePromoCode } from "@/lib/promo";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { PromoCodeRecord } from "@/lib/seed-data";

const ValidatePromoSchema = z.object({
  code: z.string().min(2).max(40),
  subtotalNgn: z.number().int().min(0).max(5000000),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`promo:validate:${ip}`, 15, 300);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many promo attempts. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = ValidatePromoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid promo code." }, { status: 400 });
  }

  const code = normalizePromoCode(parsed.data.code);
  if (code.length < 2) {
    return NextResponse.json({ error: "Enter a valid promo code." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Promo codes are unavailable right now." }, { status: 503 });
  }

  const promo = await db
    .prepare("SELECT * FROM promo_codes WHERE upper(code) = ?")
    .bind(code)
    .first<PromoCodeRecord>();

  if (!promo) {
    return NextResponse.json({ error: "Promo code not found." }, { status: 404 });
  }

  const result = calculatePromoDiscount(promo, parsed.data.subtotalNgn);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    code: promo.code,
    discountNgn: result.discountNgn,
    label: result.label,
  });
}
