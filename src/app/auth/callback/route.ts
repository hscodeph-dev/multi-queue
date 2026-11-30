import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Landing point for password-setup and reset links (Phases 6 and 14 send them).
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const supabase = await createClient();
  const type = q.get("type") as EmailOtpType | null;
  const tokenHash = q.get("token_hash");
  const code = q.get("code");

  let ok = false;
  if (tokenHash && type && ["invite", "recovery", "signup", "email"].includes(type))
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  else if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;

  // Fixed destinations only: never redirect to a caller-supplied address.
  const next = ["/set-password", "/account/dashboard", "/book-appointment"].includes(q.get("next") ?? "") ? q.get("next")! : "/set-password";
  return NextResponse.redirect(new URL(ok ? next : "/login?error=link", request.url));
}
