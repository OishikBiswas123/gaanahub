import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const adminRoutes = ["/admin", "/api/admin"];
const authRoutes = ["/dashboard", "/api/tracks", "/api/albums", "/api/revenue", "/api/artist/profile", "/api/security-check"];
const publicApiRoutes = ["/api/tracks", "/api/albums", "/api/settings", "/api/register"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isLoggedIn = !!session?.user;
  const userRole = (session?.user as any)?.role;

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (!isLoggedIn) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (userRole !== "admin") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/dashboard")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return NextResponse.next();
  }

  const isApiRoute = pathname.startsWith("/api/");
  if (isApiRoute) {
    const isPublicApi = publicApiRoutes.some((route) => pathname === route || pathname.startsWith(route + "/"));
    if (isPublicApi) {
      return NextResponse.next();
    }

    if (pathname.startsWith("/api/auth")) {
      return NextResponse.next();
    }

    if (!isLoggedIn) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (pathname === "/api/settings" && req.method === "POST") {
      if (userRole !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/api/:path*",
  ],
};
