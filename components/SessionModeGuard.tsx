"use client";

import { useEffect } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export function SessionModeGuard() {
  useEffect(() => {
    if (localStorage.getItem("vedoy-session-mode") !== "session") return;
    if (sessionStorage.getItem("vedoy-session-active")) return;
    void supabaseBrowser()?.auth.signOut().finally(() => localStorage.removeItem("vedoy-session-mode"));
  }, []);
  return null;
}
