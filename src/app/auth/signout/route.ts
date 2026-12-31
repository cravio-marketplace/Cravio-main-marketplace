import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  // Portal logout must not revoke refresh tokens used by another isolated portal.
  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    return NextResponse.json({ error: "We could not sign you out. Please try again." }, { status: 500 });
  }

  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
