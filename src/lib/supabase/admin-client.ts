import { createBrowserClient } from "@supabase/ssr";

const REMEMBER_COOKIE = "cravio_remember_me";
const REMEMBER_MAX_AGE = 30 * 24 * 60 * 60;
const ADMIN_AUTH_COOKIE = "cravio-admin-auth-token";

let adminBrowserClient: ReturnType<typeof createBrowserClient> | null = null;
let rememberSetting: boolean | null = null;

function readRememberPreference() {
  if (typeof document === "undefined") return false;
  return document.cookie.split("; ").some((cookie) => cookie === REMEMBER_COOKIE + "=1");
}

/**
 * Dedicated administrator session. Both its cookie and Supabase auth storage
 * key are isolated from the customer/vendor browser session.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY.");

  const remember = readRememberPreference();
  if (!adminBrowserClient || rememberSetting !== remember) {
    adminBrowserClient = createBrowserClient(url, anonKey, {
      isSingleton: false,
      auth: { storageKey: ADMIN_AUTH_COOKIE },
      cookieOptions: {
        name: ADMIN_AUTH_COOKIE,
        maxAge: remember ? REMEMBER_MAX_AGE : undefined,
      },
    });
    rememberSetting = remember;
  }
  return adminBrowserClient;
}
