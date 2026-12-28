import { NextResponse } from "next/server";
import { getCloudflareEnv } from "@/lib/cloudflare";

export async function GET() {
  const { db } = await getCloudflareEnv();
  let dbStatus: "connected" | "fallback" = "fallback";

  if (db) {
    try {
      await db.prepare("SELECT 1 AS ok").first<{ ok: number }>();
      dbStatus = "connected";
    } catch {
      dbStatus = "fallback";
    }
  }

  return NextResponse.json({
    ok: true,
    db: dbStatus,
    timestamp: new Date().toISOString(),
  });
}
