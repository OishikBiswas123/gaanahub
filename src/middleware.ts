import { NextResponse, NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const isLoggedIn = !!token;
  const userRole = token?.role as string | undefined;

  if (pathname === "/") {
    if (isLoggedIn) return NextResponse.redirect(new URL("/dashboard", req.url));
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/login", req.url));
    if (userRole !== "admin") return NextResponse.redirect(new URL("/dashboard", req.url));
    return NextResponse.next();
  }

  if (pathname.startsWith("/dashboard")) {
    if (!isLoggedIn) return NextResponse.redirect(new URL("/login", req.url));
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/admin")) {
    if (!isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (userRole !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.next();
  }

  if (pathname === "/api/tracks" && req.method === "POST") {
    if (!isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (pathname.startsWith("/api/tracks/upload") && req.method === "POST") {
    if (!isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (pathname.startsWith("/api/tracks/") && (req.method === "PATCH" || req.method === "DELETE")) {
    if (!isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (pathname === "/api/albums" && req.method === "POST") {
    if (!isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (pathname.startsWith("/api/albums/") && (req.method === "PATCH" || req.method === "DELETE")) {
    if (!isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (pathname === "/api/revenue" || pathname === "/api/artist/profile" || pathname === "/api/security-check") {
    if (!isLoggedIn) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (pathname === "/api/settings" && req.method === "POST") {
    if (!isLoggedIn || userRole !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/admin/:path*",
    "/dashboard/:path*",
    "/api/admin/:path*",
    "/api/tracks/:path*",
    "/api/albums/:path*",
    "/api/revenue",
    "/api/artist/profile",
    "/api/security-check",
    "/api/settings",
  ],
};
