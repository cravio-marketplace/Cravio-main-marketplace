import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeInternalRedirect } from "@/lib/safe-redirect";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const requestedNext = searchParams.get("next") || "/explore";
  const next = safeInternalRedirect(requestedNext, "/explore");
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(`/email-confirmed?next=${encodeURIComponent(next)}`, origin));
    }
    console.error("[AUTH CALLBACK] Code exchange failed:", error.code || error.message);
  } else if (tokenHash && type === "signup") {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "signup" });
    if (!error) {
      return NextResponse.redirect(new URL(`/email-confirmed?next=${encodeURIComponent(next)}`, origin));
    }
    console.error("[AUTH CALLBACK] Signup token verification failed:", error.code || error.message);
  } else {
    console.error("[AUTH CALLBACK] Missing or unsupported confirmation parameters.");
  }

  return NextResponse.redirect(new URL("/email-confirmed?status=error", origin));
}
