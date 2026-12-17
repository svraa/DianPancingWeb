import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

const PROTECTED_CUSTOMER_PREFIXES = [
  "/pesanan",
  "/keranjang",
  "/checkout",
  "/profil",
  "/affiliator",
];

const AUTH_PAGES = ["/masuk", "/daftar"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  // Proteksi API admin
  if (pathname.startsWith("/api/admin")) {
    if (!session) {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }
    if (session.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Akses ditolak. Endpoint ini khusus Admin." },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  // Proteksi halaman /admin
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!session) {
      const loginUrl = new URL("/masuk", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/akses-ditolak", request.url));
    }
    return NextResponse.next();
  }

  // Proteksi halaman pelanggan yang wajib login
  const requiresAuth = PROTECTED_CUSTOMER_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (requiresAuth && !session) {
    const loginUrl = new URL("/masuk", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Jika sudah login, arahkan dari halaman masuk/daftar sesuai role
  if (AUTH_PAGES.includes(pathname) && session) {
    const dest = session.role === "ADMIN" ? "/admin" : "/";
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/pesanan/:path*",
    "/keranjang/:path*",
    "/checkout/:path*",
    "/profil/:path*",
    "/affiliator/:path*",
    "/masuk",
    "/daftar",
  ],
};
