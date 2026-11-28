import { NextResponse, type NextRequest } from "next/server";
import { getQueueAccess } from "@/lib/account";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Verifies authorization on the server before sending anyone to the Queue Dashboard. The existing session is reused (same login).
export async function GET(request: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.redirect(new URL("/account/login?next=/account/queue-access", request.url));
  const qa = await getQueueAccess(await createClient(), s);
  return NextResponse.redirect(new URL(qa.state === "active" ? "/dashboard" : "/account/queue-access?denied=1", request.url));
}
