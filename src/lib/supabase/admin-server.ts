import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const ADMIN_AUTH_COOKIE = "cravio-admin-auth-token";

/** Admin sessions use a dedicated cookie and auth storage key. */
export async function createAdminServerClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");

  const remember = cookieStore.get("cravio_remember_me")?.value === "1";
  return createServerClient(url, anonKey, {
    auth: { storageKey: ADMIN_AUTH_COOKIE },
    cookieOptions: {
      name: ADMIN_AUTH_COOKIE,
      maxAge: remember ? 30 * 24 * 60 * 60 : undefined,
    },
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies. The proxy refreshes the session.
        }
      },
    },
  });
}
