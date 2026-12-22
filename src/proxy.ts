import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const CUSTOMER_AUTH_COOKIE = "cravio-customer-auth-token";
const ADMIN_AUTH_COOKIE = "cravio-admin-auth-token";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return response;

  const remember = request.cookies.get("cravio_remember_me")?.value === "1";
  const isAdminPath = request.nextUrl.pathname === "/admin" || request.nextUrl.pathname.startsWith("/admin/");
  const authCookie = isAdminPath ? ADMIN_AUTH_COOKIE : CUSTOMER_AUTH_COOKIE;
  const supabase = createServerClient(url, anonKey, {
    auth: { storageKey: authCookie },
    cookieOptions: {
      name: authCookie,
      maxAge: remember ? 30 * 24 * 60 * 60 : undefined,
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const protectedPath = ["/profile", "/settings", "/orders", "/checkout"].some(
    (path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(path + "/")
  );

  if (!user && protectedPath) {
    const destination = request.nextUrl.clone();
    destination.pathname = "/login";
    destination.searchParams.set("redirectTo", request.nextUrl.pathname);
    return NextResponse.redirect(destination);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
