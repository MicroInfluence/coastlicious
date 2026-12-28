import { NextRequest, NextResponse } from "next/server";

const BLOCKED_PROBE_PATTERNS = [
  /^\/\.git/i,
  /^\/\.env/i,
  /^\/\.npmrc/i,
  /^\/\.bash_history/i,
  /^\/secrets\.json$/i,
  /^\/config\.php$/i,
  /^\/xmlrpc\.php$/i,
  /^\/wp-/i,
  /^\/phpmyadmin/i,
  /^\/actuator/i,
  /^\/storage\/logs/i,
  /\.(sql|bak|zip|tar\.gz|tgz|php|aspx?)$/i,
];

const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  for (const pattern of BLOCKED_PROBE_PATTERNS) {
    if (pattern.test(pathname)) {
      return new NextResponse("Not Found", {
        status: 404,
        headers: {
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "no-store",
        },
      });
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Content-Security-Policy", SITE_CSP);

  if (request.nextUrl.protocol === "https:") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  const isPrivateApiOrAdmin =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/auth");
  const isOrderApi = pathname.startsWith("/api/orders");

  if (isPrivateApiOrAdmin || isOrderApi) {
    response.headers.set("Cache-Control", "private, no-store");
  }
  if (isPrivateApiOrAdmin) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
