import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const requestedNext = searchParams.get("next") || "/explore";
  const next = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/explore";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(`/email-confirmed?next=${encodeURIComponent(next)}`, origin));
    }
  }

  return NextResponse.redirect(new URL("/email-confirmed?status=error", origin));
}
