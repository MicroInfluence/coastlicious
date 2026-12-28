import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare";

interface ContactMessageRow {
  id: number;
  name: string;
  phone_or_email: string;
  message: string;
  created_at: string;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json({ messages: [] });
  }

  const res = await db
    .prepare("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100")
    .all<ContactMessageRow>();

  return NextResponse.json({ messages: res.results ?? [] });
}
