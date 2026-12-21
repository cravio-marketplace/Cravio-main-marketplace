import { createBrowserClient } from "@supabase/ssr";

const REMEMBER_COOKIE = "cravio_remember_me";
const REMEMBER_MAX_AGE = 30 * 24 * 60 * 60;
let browserClient: ReturnType<typeof createBrowserClient> | null = null;
let clientRememberSetting: boolean | null = null;
let clientScope: "admin" | "customer" | null = null;

function readRememberPreference() {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some((cookie) => cookie === REMEMBER_COOKIE + "=1");
}

export function setRememberPreference(remember: boolean) {
  if (typeof document === "undefined") return;
  document.cookie = remember
    ? REMEMBER_COOKIE + "=1; Path=/; Max-Age=" + REMEMBER_MAX_AGE + "; SameSite=Lax"
    : REMEMBER_COOKIE + "=0; Path=/; SameSite=Lax";
  browserClient = null;
  clientRememberSetting = remember;
}

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");

  const remember = readRememberPreference();
  const scope = typeof window !== "undefined" && window.location.pathname.startsWith("/admin") ? "admin" : "customer";
  if (!browserClient || clientRememberSetting !== remember || clientScope !== scope) {
    browserClient = createBrowserClient(url, anonKey, {
      isSingleton: false,
      cookieOptions: {
        name: scope === "admin" ? "cravio-admin-auth-token" : undefined,
        maxAge: remember ? REMEMBER_MAX_AGE : undefined,
      },
    });
    clientRememberSetting = remember;
    clientScope = scope;
  }
  return browserClient;
}
