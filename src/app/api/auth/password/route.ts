import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, updateAdminPassword } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const PasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200),
});

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request);
  const rate = await checkRateLimit(`auth:password:${session.email}:${ip}`, 5, 900);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many password change attempts. Please wait 15 minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = PasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "New password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const updated = await updateAdminPassword(
    session.email,
    parsed.data.currentPassword,
    parsed.data.newPassword
  );

  if (!updated.ok) {
    return NextResponse.json(
      { error: updated.error ?? "Unable to update password." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
