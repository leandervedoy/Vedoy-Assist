import "server-only";
import { databaseConfigured, db } from "@/lib/db";

const fallback = new Map<string, { date: string; count: number }>();
export async function claimVediAnswer(visitorId: string) {
  const today = new Date().toISOString().slice(0, 10);
  if (!databaseConfigured()) {
    const current = fallback.get(visitorId);
    const count = current?.date === today ? current.count : 0;
    if (count >= 10) return false;
    fallback.set(visitorId, { date: today, count: count + 1 }); return true;
  }
  const sql = db();
  const free = await sql<{ answers_used: number }[]>`insert into vedi_chat_usage (visitor_id, usage_date, answers_used) values (${visitorId}, current_date, 1) on conflict (visitor_id, usage_date) do update set answers_used = vedi_chat_usage.answers_used + 1 where vedi_chat_usage.answers_used < 10 returning answers_used`;
  if (free.length) return true;
  const paid = await sql<{ credits: number }[]>`update vedi_credit_balances set credits = credits - 1, updated_at = now() where visitor_id = ${visitorId} and credits > 0 returning credits`;
  return paid.length > 0;
}

export async function getVediUsage(visitorId: string) {
  const today = new Date().toISOString().slice(0, 10);
  if (!databaseConfigured()) {
    const current = fallback.get(visitorId);
    const used = current?.date === today ? current.count : 0;
    return { freeRemaining: Math.max(0, 10 - used), credits: 0, persistent: false };
  }
  const sql = db();
  const [usage, balance] = await Promise.all([
    sql<{ answers_used: number }[]>`select answers_used from vedi_chat_usage where visitor_id = ${visitorId} and usage_date = current_date`,
    sql<{ credits: number }[]>`select credits from vedi_credit_balances where visitor_id = ${visitorId}`,
  ]);
  return { freeRemaining: Math.max(0, 10 - (usage[0]?.answers_used || 0)), credits: balance[0]?.credits || 0, persistent: true };
}
