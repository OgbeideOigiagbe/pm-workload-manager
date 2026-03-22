import { NextResponse, type NextRequest } from "next/server";

import { errorResponse } from "@/lib/apiUtils";
import { sanitizeNextPath } from "@/lib/auth/constants";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";

const PUBLIC_PAGE_PATHS = new Set<string>(["/signin", "/unlock"]);
const PUBLIC_ROUTE_PATHS = new Set<string>([
  "/auth/signin",
  "/auth/signout",
  "/auth/unlock",
  "/auth/logout",
]);

function isStaticAsset(pathname: string): boolean {
  return (
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  );
}

function isJsonProtectedPath(pathname: string): boolean {
  return pathname.startsWith("/api/") || pathname.startsWith("/auth/");
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isStaticAsset(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = token ? await verifySessionToken(token) : false;

  if (isAuthenticated && PUBLIC_PAGE_PATHS.has(pathname)) {
    const nextTarget = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
    return NextResponse.redirect(new URL(nextTarget, request.url));
  }

  if (PUBLIC_PAGE_PATHS.has(pathname) || PUBLIC_ROUTE_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  if (!isAuthenticated) {
    if (isJsonProtectedPath(pathname)) {
      return errorResponse("Unauthorized", 401);
    }

    const signInUrl = new URL("/signin", request.url);
    signInUrl.searchParams.set("next", sanitizeNextPath(`${pathname}${search}`));
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
