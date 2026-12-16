import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url); const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next");
  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : "/account";
  const response = NextResponse.redirect(new URL(code ? safeNext : "/login?error=auth", requestUrl.origin));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!code || !url || !key) return NextResponse.redirect(new URL("/login?error=auth", requestUrl.origin));
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() { return request.headers.get("cookie")?.split("; ").filter(Boolean).map(value => { const index = value.indexOf("="); return { name: value.slice(0, index), value: value.slice(index + 1) }; }) || []; },
      setAll(values) { values.forEach(({ name, value, options }) => response.cookies.set(name, value, options)); },
    },
  });
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return error ? NextResponse.redirect(new URL("/login?error=auth", requestUrl.origin)) : response;
}
