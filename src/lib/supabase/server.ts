import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const CUSTOMER_AUTH_COOKIE = "cravio-customer-auth-token";

export async function createClient() {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");

  const remember = cookieStore.get("cravio_remember_me")?.value === "1";
  return createServerClient(url, anonKey, {
    auth: { storageKey: CUSTOMER_AUTH_COOKIE },
    cookieOptions: {
      name: CUSTOMER_AUTH_COOKIE,
      maxAge: remember ? 30 * 24 * 60 * 60 : undefined,
    },
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot write cookies. Proxy refreshes the session.
        }
      },
    },
  });
}
