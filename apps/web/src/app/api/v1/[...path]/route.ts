import { NextRequest, NextResponse } from "next/server";

type Context = { params: Promise<{ path: string[] }> };
const upstream = (process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");
const safeMethods = new Set(["GET", "HEAD"]);
const exchangePaths = new Set(["auth/login", "auth/register", "auth/refresh"]);

function error(status: number, message: string) {
  return NextResponse.json({ success: false, error: message, message }, { status, headers: { "Cache-Control": "no-store" } });
}

async function forward(request: NextRequest, { params }: Context) {
  const { path } = await params;
  if (!path.length || path.some((part) => !/^[\w-]+$/.test(part))) return error(404, "Not found");
  const resource = path.join("/");
  const host = request.headers.get("host");
  const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(host ?? "");
  const secure = !loopback || request.nextUrl.protocol === "https:";
  const origin = process.env.BROWSER_SESSION_ORIGIN || `${secure ? "https" : "http"}://${host}`;
  const mutation = !safeMethods.has(request.method);
  // A custom header requires a preflight on other origins (no CORS grant here).
  // Exact Origin validation also excludes other subdomains of our own site.
  if (mutation && (!host || request.headers.get("origin") !== origin || request.headers.get("x-lumi-browser") !== "1")) {
    return error(403, "Unexpected request origin");
  }
  if (!mutation && request.headers.get("sec-fetch-site") === "cross-site") return error(403, "Unexpected request origin");

  const prefix = secure ? "__Host-" : "";
  const accessName = `${prefix}lumi-access`;
  const refreshName = `${prefix}lumi-refresh`;
  const access = request.cookies.get(accessName)?.value;
  const saved = request.cookies.get(refreshName)?.value;
  const refresh = saved?.slice(2);
  const isRefresh = resource === "auth/refresh";
  const isLogout = resource === "auth/logout";
  const exchange = exchangePaths.has(resource) && request.method === "POST";
  let remember = resource === "auth/register" || (isRefresh && saved?.startsWith("p:"));
  const cookie = { httpOnly: true, secure, sameSite: "lax" as const, path: "/" };
  const clearCookies = (response: NextResponse) => {
    response.cookies.set(accessName, "", { ...cookie, maxAge: 0 });
    response.cookies.set(refreshName, "", { ...cookie, maxAge: 0 });
    return response;
  };

  let body: string | undefined;
  if (mutation) {
    if (isRefresh || isLogout) {
      if (isRefresh && !refresh) return clearCookies(error(401, "No session"));
      body = JSON.stringify(refresh ? { refreshToken: refresh } : {});
    } else {
      body = await request.text();
      if (resource === "auth/login") {
        try {
          const data = JSON.parse(body);
          remember = data.rememberMe === true;
        } catch {
          return error(400, "Invalid sign-in request");
        }
      }
    }
  }

  const headers = new Headers({ Accept: "application/json" });
  if (body) headers.set("Content-Type", "application/json");
  if (access) headers.set("Authorization", `Bearer ${access}`);
  // Next's proxy metadata is only useful for trusted infrastructure. Forward
  // it only when the operator explicitly pairs this setting with TRUST_PROXY.
  if (process.env.API_FORWARD_CLIENT_IP === "true") {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) headers.set("X-Forwarded-For", forwarded);
  }
  let result: Response;
  try {
    result = await fetch(`${upstream}/api/v1/${resource}${request.nextUrl.search}`, {
      method: request.method, body, headers, cache: "no-store", redirect: "manual",
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    return error(503, "API temporarily unavailable");
  }
  if (result.status >= 300 && result.status < 400) return error(502, "Unexpected API redirect");

  if (exchange && result.ok) {
    try {
      const envelope = await result.json();
      const tokens = isRefresh ? envelope.data : envelope.data?.tokens;
      const accessExpiry = new Date(tokens?.accessTokenExpiry);
      const refreshExpiry = new Date(tokens?.refreshTokenExpiry);
      if (!envelope.success || typeof tokens?.accessToken !== "string" || typeof tokens?.refreshToken !== "string" ||
          !Number.isFinite(+accessExpiry) || !Number.isFinite(+refreshExpiry)) return error(502, "Invalid session response");
      const response = NextResponse.json({
        success: true, message: envelope.message,
        data: isRefresh ? { refreshed: true } : { user: envelope.data.user },
      }, { headers: { "Cache-Control": "no-store" } });
      response.cookies.set(accessName, tokens.accessToken, { ...cookie, ...(remember ? { expires: accessExpiry } : {}) });
      response.cookies.set(refreshName, `${remember ? "p" : "s"}:${tokens.refreshToken}`, { ...cookie, ...(remember ? { expires: refreshExpiry } : {}) });
      return response;
    } catch {
      return error(502, "Invalid session response");
    }
  }
  const responseHeaders = new Headers({ "Cache-Control": "no-store", "Content-Type": result.headers.get("content-type") ?? "application/json" });
  for (const name of ["retry-after", "www-authenticate"]) {
    const value = result.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  const response = new NextResponse(result.body, { status: result.status, headers: responseHeaders });
  return (isRefresh && [401, 403].includes(result.status)) || (isLogout && result.ok) ? clearCookies(response) : response;
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE, forward as HEAD };
