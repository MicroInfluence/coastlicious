import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { verifySameOrigin } from "@/lib/csrf";
import { PromoCodeRecord } from "@/lib/seed-data";

const UpdatePromoSchema = z.object({
  isActive: z.boolean(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const promoId = Number.parseInt(id, 10);
  if (!Number.isFinite(promoId) || promoId <= 0) {
    return NextResponse.json({ error: "Invalid promo ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = UpdatePromoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  await db
    .prepare("UPDATE promo_codes SET is_active = ? WHERE id = ?")
    .bind(parsed.data.isActive ? 1 : 0, promoId)
    .run();

  const updated = await db
    .prepare("SELECT * FROM promo_codes WHERE id = ?")
    .bind(promoId)
    .first<PromoCodeRecord>();

  if (!updated) {
    return NextResponse.json({ error: "Promo code not found." }, { status: 404 });
  }

  return NextResponse.json({ promo: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const promoId = Number.parseInt(id, 10);
  if (!Number.isFinite(promoId) || promoId <= 0) {
    return NextResponse.json({ error: "Invalid promo ID." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  await db.prepare("DELETE FROM promo_codes WHERE id = ?").bind(promoId).run();
  return NextResponse.json({ ok: true });
}
