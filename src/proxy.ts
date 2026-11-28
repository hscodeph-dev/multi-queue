import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type CookieToSet = { name: string; value: string; options?: Parameters<NextResponse["cookies"]["set"]>[2] };

/** Refreshes the Supabase session and sends signed-out visitors away from protected areas.
 *  Real authorization (roles, business access) is enforced again on the server in requireRole(). */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list: CookieToSet[]) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        const sessionOnly = request.cookies.get("mq_session_only")?.value === "1";
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, sessionOnly ? { ...options, maxAge: undefined, expires: undefined } : options));
      },
    },
  });

  let signedIn = false;
  try { signedIn = !!(await supabase.auth.getUser()).data.user; } catch { signedIn = false; }

  const p = request.nextUrl.pathname;
  const isProtected = ["/admin", "/dashboard", "/employee"].some((x) => p === x || p.startsWith(`${x}/`));
  if (isProtected && !signedIn) return NextResponse.redirect(new URL("/login", request.url));
  const isPortal = p.startsWith("/account") && !["/account/login", "/account/register"].includes(p);
  if (isPortal && !signedIn) return NextResponse.redirect(new URL(`/account/login?next=${encodeURIComponent(p)}`, request.url));
  return response;
}

export const config = { matcher: ["/admin/:path*", "/dashboard/:path*", "/employee/:path*", "/account/:path*", "/login", "/set-password"] };
