import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { verifySameOrigin } from "@/lib/csrf";
import { getMenuItems } from "@/lib/data";
import { cleanMultilineText, cleanText, sanitizeSafeUrl, slugify } from "@/lib/sanitize";
import { MenuItem } from "@/lib/seed-data";

const CreateMenuItemSchema = z.object({
  name: z.string().min(2).max(120),
  category: z.enum(["shawarma", "smoothies", "juice", "fruit_salad"]),
  portionSize: z.string().max(80).optional(),
  description: z.string().min(4).max(500),
  priceNgn: z.number().int().min(100).max(500000),
  imageUrl: z.string().max(500).optional(),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await getMenuItems(true);
  return NextResponse.json({ items });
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

  const parsed = CreateMenuItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check menu item fields." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const name = cleanText(parsed.data.name, 120);
  const portionSize = cleanText(parsed.data.portionSize ?? "", 80);
  const description = cleanMultilineText(parsed.data.description, 500);
  const safeImageUrl =
    sanitizeSafeUrl(parsed.data.imageUrl ?? "") ?? "/images/hero-coast.jpg";

  const baseSlug = slugify(name) || `coast-item-${Date.now()}`;
  const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;
  const now = new Date().toISOString();

  const res = await db
    .prepare(
      `INSERT INTO menu_items (
        slug, name, category, portion_size, description, price_ngn, image_url,
        is_available, is_featured, sort_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      slug,
      name,
      parsed.data.category,
      portionSize,
      description,
      parsed.data.priceNgn,
      safeImageUrl,
      parsed.data.isAvailable === false ? 0 : 1,
      parsed.data.isFeatured ? 1 : 0,
      parsed.data.sortOrder ?? 110,
      now,
      now
    )
    .run();

  const created = await db
    .prepare("SELECT * FROM menu_items WHERE id = ?")
    .bind(Number(res.meta.last_row_id))
    .first<MenuItem>();

  return NextResponse.json({ item: created }, { status: 201 });
}
