import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { cleanMultilineText, cleanText } from "@/lib/sanitize";

const ContactSchema = z.object({
  name: z.string().min(2).max(120),
  phoneOrEmail: z.string().min(5).max(160),
  message: z.string().min(5).max(2000),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`contact:${ip}`, 5, 900);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill in your name, contact info, and message." },
      { status: 400 }
    );
  }

  const name = cleanText(parsed.data.name, 120);
  const phoneOrEmail = cleanText(parsed.data.phoneOrEmail, 160);
  const message = cleanMultilineText(parsed.data.message, 2000);

  if (name.length < 2 || phoneOrEmail.length < 5 || message.length < 5) {
    return NextResponse.json(
      { error: "Please provide a complete message." },
      { status: 400 }
    );
  }

  const { db } = await getCloudflareEnv();
  if (!db) {
    return NextResponse.json(
      { error: "Message service temporarily unavailable." },
      { status: 503 }
    );
  }

  await db
    .prepare(
      "INSERT INTO contact_messages (name, phone_or_email, message, created_at) VALUES (?, ?, ?, ?)"
    )
    .bind(name, phoneOrEmail, message, new Date().toISOString())
    .run();

  return NextResponse.json({ ok: true }, { status: 201 });
}
