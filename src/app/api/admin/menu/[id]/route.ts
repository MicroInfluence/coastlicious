import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { verifySameOrigin } from "@/lib/csrf";
import { cleanMultilineText, cleanText, sanitizeSafeUrl } from "@/lib/sanitize";
import { MenuItem } from "@/lib/seed-data";

const UpdateMenuSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  category: z.enum(["shawarma", "smoothies", "juice", "fruit_salad"]).optional(),
  portionSize: z.string().max(80).optional(),
  description: z.string().min(4).max(500).optional(),
  priceNgn: z.number().int().min(100).max(500000).optional(),
  imageUrl: z.string().max(500).optional(),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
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
  const itemId = Number.parseInt(id, 10);
  if (!Number.isFinite(itemId) || itemId <= 0) {
    return NextResponse.json({ error: "Invalid menu item ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = UpdateMenuSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid menu item fields." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const existing = await db
    .prepare("SELECT * FROM menu_items WHERE id = ?")
    .bind(itemId)
    .first<MenuItem>();

  if (!existing) {
    return NextResponse.json({ error: "Menu item not found." }, { status: 404 });
  }

  const nextName = parsed.data.name ? cleanText(parsed.data.name, 120) : existing.name;
  const nextCategory = parsed.data.category ?? existing.category;
  const nextPortionSize =
    parsed.data.portionSize !== undefined
      ? cleanText(parsed.data.portionSize, 80)
      : existing.portion_size;
  const nextDescription = parsed.data.description
    ? cleanMultilineText(parsed.data.description, 500)
    : existing.description;
  const nextPrice = parsed.data.priceNgn ?? existing.price_ngn;
  const nextImageUrl =
    parsed.data.imageUrl !== undefined
      ? sanitizeSafeUrl(parsed.data.imageUrl) ?? existing.image_url
      : existing.image_url;
  const nextAvailable =
    parsed.data.isAvailable !== undefined ? (parsed.data.isAvailable ? 1 : 0) : existing.is_available;
  const nextFeatured =
    parsed.data.isFeatured !== undefined ? (parsed.data.isFeatured ? 1 : 0) : existing.is_featured;
  const nextSort = parsed.data.sortOrder ?? existing.sort_order;
  const now = new Date().toISOString();

  await db
    .prepare(
      `UPDATE menu_items
       SET name = ?, category = ?, portion_size = ?, description = ?, price_ngn = ?, image_url = ?,
           is_available = ?, is_featured = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`
    )
    .bind(
      nextName,
      nextCategory,
      nextPortionSize,
      nextDescription,
      nextPrice,
      nextImageUrl,
      nextAvailable,
      nextFeatured,
      nextSort,
      now,
      itemId
    )
    .run();

  const updated = await db
    .prepare("SELECT * FROM menu_items WHERE id = ?")
    .bind(itemId)
    .first<MenuItem>();

  return NextResponse.json({ item: updated });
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
  const itemId = Number.parseInt(id, 10);
  if (!Number.isFinite(itemId) || itemId <= 0) {
    return NextResponse.json({ error: "Invalid menu item ID." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  await db.prepare("DELETE FROM menu_items WHERE id = ?").bind(itemId).run();
  return NextResponse.json({ ok: true });
}
