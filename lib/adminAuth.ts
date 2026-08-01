import "server-only";

import type { User } from "@supabase/supabase-js";
import { databaseConfigured, db } from "@/lib/db";
import { supabaseServer } from "@/lib/supabase/server";

export async function currentUser(): Promise<User | null> {
  const supabase = await supabaseServer();
  return supabase ? (await supabase.auth.getUser()).data.user : null;
}

export async function currentAdmin(): Promise<User | null> {
  const user = await currentUser();
  if (!user) return null;
  const trustedEmail = (process.env.VEDOY_ADMIN_EMAIL || "leander@vedoy.store").toLowerCase();
  if (user.email?.toLowerCase() === trustedEmail) return user;
  if (!databaseConfigured()) return null;
  try {
    const result = await db()<{ role: string }[]>`select role from vedoy_profiles where id = ${user.id} limit 1`;
    return result[0]?.role === "admin" ? user : null;
  } catch { return null; }
}
