export function verifySameOrigin(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");

  let candidateOrigin = originHeader;
  if (!candidateOrigin && refererHeader) {
    try {
      candidateOrigin = new URL(refererHeader).origin;
    } catch {
      return false;
    }
  }

  if (!candidateOrigin) {
    return secFetchSite !== "cross-site";
  }

  if (!host) {
    return false;
  }

  try {
    const parsedOrigin = new URL(candidateOrigin);
    return parsedOrigin.host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
