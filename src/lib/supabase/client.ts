import { createBrowserClient } from "@supabase/ssr";

const REMEMBER_COOKIE = "cravio_remember_me";
const REMEMBER_MAX_AGE = 30 * 24 * 60 * 60;
const CUSTOMER_AUTH_COOKIE = "cravio-customer-auth-token";
let browserClient: ReturnType<typeof createBrowserClient> | null = null;
let clientRememberSetting: boolean | null = null;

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

/**
 * Customer browser session. It has its own cookie AND Supabase auth storage
 * key so auth events cannot sign an administrator session in or out.
 */
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");

  const remember = readRememberPreference();
  if (!browserClient || clientRememberSetting !== remember) {
    browserClient = createBrowserClient(url, anonKey, {
      isSingleton: false,
      auth: { storageKey: CUSTOMER_AUTH_COOKIE },
      cookieOptions: {
        name: CUSTOMER_AUTH_COOKIE,
        maxAge: remember ? REMEMBER_MAX_AGE : undefined,
      },
    });
    clientRememberSetting = remember;
  }
  return browserClient;
}
