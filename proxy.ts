import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPaths = ["/dashboard", "/accounts", "/inbox", "/responses", "/settings", "/onboarding", "/usage", "/admin"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();
  const sessionCookie = req.cookies.get("better-auth.session_token") || req.cookies.get("session_token");
  if (!sessionCookie) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/accounts/:path*", "/inbox/:path*", "/responses/:path*", "/settings/:path*", "/onboarding/:path*", "/usage/:path*", "/admin/:path*"],
};