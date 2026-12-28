import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { verifySameOrigin } from "@/lib/csrf";
import { storeMedia } from "@/lib/media-storage";
import { generateMediaKey, validateUploadedFileBytes } from "@/lib/media-validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(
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

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`admin:menu-image:${session.email}:${ip}`, 20, 900);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit reached. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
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

  const existing = await db
    .prepare("SELECT id FROM menu_items WHERE id = ?")
    .bind(itemId)
    .first<{ id: number }>();

  if (!existing) {
    return NextResponse.json({ error: "Menu item not found." }, { status: 404 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 3.5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File exceeds maximum 3 MB upload limit." },
      { status: 413 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form request." }, { status: 400 });
  }

  const file = formData.get("image");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
  }
  if (file.size > 3 * 1024 * 1024) {
    return NextResponse.json(
      { error: "File exceeds maximum 3 MB upload limit." },
      { status: 413 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validation = validateUploadedFileBytes(bytes, false);
  if (!validation.ok || !validation.mime || !validation.ext) {
    return NextResponse.json(
      { error: validation.error ?? "Invalid image file." },
      { status: 400 }
    );
  }

  const key = generateMediaKey("menu", validation.ext);
  const saved = await storeMedia(key, validation.mime, bytes);
  if (!saved) {
    return NextResponse.json({ error: "Storage unavailable for menu photo." }, { status: 503 });
  }

  const imageUrl = `/api/media/${key}`;
  await db
    .prepare("UPDATE menu_items SET image_url = ?, updated_at = ? WHERE id = ?")
    .bind(imageUrl, new Date().toISOString(), itemId)
    .run();

  return NextResponse.json({ ok: true, imageUrl });
}
