import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { loadMedia } from "@/lib/media-storage";
import { getServeMimeFromKey, isValidServingKey } from "@/lib/media-validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key: segments } = await context.params;
  const key = segments.join("/");

  if (!isValidServingKey(key)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const isReceipt = key.startsWith("receipts/");
  if (isReceipt) {
    const session = await requireAdmin();
    if (!session) {
      return new NextResponse("Unauthorized", {
        status: 401,
        headers: { "Cache-Control": "private, no-store" },
      });
    }
  }

  const mime = getServeMimeFromKey(key);
  if (!mime) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const bytes = await loadMedia(key);
  if (!bytes) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const headers = new Headers({
    "Content-Type": mime,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "no-referrer",
  });

  if (isReceipt) {
    headers.set("Cache-Control", "private, no-store");
    headers.set("X-Robots-Tag", "noindex, nofollow");
  } else {
    headers.set("Cache-Control", "public, max-age=31536000, immutable");
  }

  return new NextResponse(Buffer.from(bytes), { status: 200, headers });
}
