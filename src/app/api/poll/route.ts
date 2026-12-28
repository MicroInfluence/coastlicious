import { NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareEnv } from "@/lib/cloudflare";
import { getPollResults } from "@/lib/data";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { COASTLINE_POLL_META } from "@/lib/seed-data";

const ALLOWED_KEYS = new Set(COASTLINE_POLL_META.map((q) => q.question_key));

const VoteSchema = z.object({
  questionKey: z.string(),
  option: z.enum(["a", "b"]),
});

export async function GET() {
  const questions = await getPollResults();
  return NextResponse.json({ questions });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit(`poll:${ip}`, 20, 900);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Slow down a touch. Try voting again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = VoteSchema.safeParse(body);
  if (!parsed.success || !ALLOWED_KEYS.has(parsed.data.questionKey)) {
    return NextResponse.json({ error: "Invalid poll selection." }, { status: 400 });
  }

  const { db } = await getCloudflareEnv();
  if (db) {
    const col = parsed.data.option === "a" ? "option_a_count" : "option_b_count";
    await db
      .prepare(
        `INSERT INTO poll_votes (question_key, option_a_count, option_b_count)
         VALUES (?, ?, ?)
         ON CONFLICT(question_key) DO UPDATE SET ${col} = ${col} + 1`
      )
      .bind(
        parsed.data.questionKey,
        parsed.data.option === "a" ? 1 : 0,
        parsed.data.option === "b" ? 1 : 0
      )
      .run();
  }

  const questions = await getPollResults();
  return NextResponse.json({ questions });
}
