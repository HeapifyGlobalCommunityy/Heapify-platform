import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Every API route needs a signed-in user unless it is listed here. Routes still
// check for themselves what that user may do.
const PUBLIC_API = ["/api/captcha", "/api/forms/contact"];
const SIGNED_IN_PAGES = /^\/(admin|chapter|dashboard|profile)(\/|$)/;

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request: { headers: request.headers } });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    // If Supabase is not configured, proceed without auth checks
    return response;
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options as Record<string, string | number | boolean>)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (user) return response;

  const { pathname, search } = request.nextUrl;
  if (/^\/api(\/|$)/.test(pathname) && !PUBLIC_API.includes(pathname)) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (SIGNED_IN_PAGES.test(pathname)) {
    const login = new URL("/login", request.url);
    login.searchParams.set("redirectTo", pathname + search);
    return NextResponse.redirect(login);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
