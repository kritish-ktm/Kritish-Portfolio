import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
export async function proxy(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/images/")) {
    if (req.headers.get("sec-fetch-site") === "cross-site")
      return new NextResponse(null, { status: 404 });
    return NextResponse.next();
  }
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY;
  let res = NextResponse.next({ request: req });
  if (
    url &&
    key &&
    req.cookies.getAll().some((c) => c.name.startsWith("sb-"))
  ) {
    const client = createServerClient(url, key, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll(batch) {
          for (const c of batch) req.cookies.set(c.name, c.value);
          res = NextResponse.next({ request: req });
          for (const c of batch)
            res.cookies.set(c.name, c.value, {
              ...c.options,
              httpOnly: true,
              secure: process.env.VERCEL === "1" || c.options.secure,
              sameSite: "lax",
            });
        },
      },
    });
    await client.auth.getClaims();
  }
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
export const config = { matcher: ["/admin/:path*", "/images/:path*"] };
