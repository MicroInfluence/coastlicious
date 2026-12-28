import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminToken,
  getSessionCookieConfig,
  verifyAdminCredentials,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sanitizeEmail } from "@/lib/sanitize";

const LoginSchema = z.object({
  email: z.string().min(3).max(254),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = await checkRateLimit(`auth:login:ip:${ip}`, 10, 900);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const email = sanitizeEmail(parsed.data.email);
  if (!email) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const acctLimit = await checkRateLimit(`auth:login:acct:${ip}:${email}`, 5, 900);
  if (!acctLimit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts for this account. Please wait 15 minutes." },
      { status: 429, headers: { "Retry-After": String(acctLimit.retryAfterSeconds) } }
    );
  }

  const result = await verifyAdminCredentials(email, parsed.data.password);
  if (!result.ok || !result.email) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  try {
    const token = await createAdminToken(result.email, result.name ?? "COAST Staff");
    const response = NextResponse.json({
      ok: true,
      email: result.email,
      name: result.name ?? "COAST Staff",
    });
    response.cookies.set(getSessionCookieConfig(token));
    return response;
  } catch {
    return NextResponse.json(
      { error: "Server session secret is not configured." },
      { status: 500 }
    );
  }
}
