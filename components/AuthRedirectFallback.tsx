"use client";

import { useEffect } from "react";

// Supabase may use the configured Site URL when a callback URL was omitted in
// the dashboard. Preserve a PKCE code that lands on the front page and send it
// through the real callback before it can be lost.
export function AuthRedirectFallback() {
  useEffect(() => {
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    if (!code || url.pathname === "/auth/callback") return;
    const callback = new URL("/auth/callback", url.origin);
    callback.searchParams.set("code", code);
    callback.searchParams.set("next", "/account");
    window.location.replace(callback.toString());
  }, []);
  return null;
}
