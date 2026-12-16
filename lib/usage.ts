import "server-only";
import { databaseConfigured, db } from "@/lib/db";

const fallback = new Map<string, { date: string; count: number }>();
const demoCredits = new Map<string, number>();
const fallbackOffers = new Map<string, { eligible: boolean; redeemed: boolean }>();

export type RescueOffer = { eligible: boolean; priceNok: number; questions: number; expiresAt: string };

function offerExpiry() {
  const expires = new Date();
  expires.setUTCHours(23, 59, 59, 999);
  return expires.toISOString();
}

export async function getRescueOffer(visitorId: string, exhausted: boolean): Promise<RescueOffer | null> {
  if (!exhausted) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (!databaseConfigured()) {
    const key = `${visitorId}:${today}`;
    let decision = fallbackOffers.get(key);
    if (!decision) {
      decision = { eligible: Math.random() < 0.35, redeemed: false };
      fallbackOffers.set(key, decision);
    }
    return decision.eligible && !decision.redeemed ? { eligible: true, priceNok: 5, questions: 10, expiresAt: offerExpiry() } : null;
  }
  const sql = db();
  try {
    const result = await sql<{ eligible: boolean; redeemed_at: Date | null }[]>`
      insert into vedi_question_offers (visitor_id, offer_date, eligible)
      values (${visitorId}, current_date, random() < 0.35)
      on conflict (visitor_id, offer_date) do update set visitor_id = excluded.visitor_id
      returning eligible, redeemed_at`;
    return result[0]?.eligible && !result[0]?.redeemed_at ? { eligible: true, priceNok: 5, questions: 10, expiresAt: offerExpiry() } : null;
  } catch (error) {
    console.warn("Question offer table is not configured", error instanceof Error ? error.message : "unknown");
    return null;
  }
}

export async function rescueOfferAvailable(visitorId: string) {
  const usage = await getVediUsage(visitorId, false);
  return Boolean(usage.rescueOffer);
}

export async function redeemDemoRescueOffer(visitorId: string) {
  const today = new Date().toISOString().slice(0, 10);
  if (!databaseConfigured()) {
    const decision = fallbackOffers.get(`${visitorId}:${today}`);
    if (!decision?.eligible || decision.redeemed) return null;
    decision.redeemed = true;
    return grantDemoCredits(visitorId, 10);
  }
  const sql = db();
  return sql.begin(async transaction => {
    const redeemed = await transaction<{ visitor_id: string }[]>`
      update vedi_question_offers set redeemed_at = now()
      where visitor_id = ${visitorId} and offer_date = current_date and eligible = true and redeemed_at is null
      returning visitor_id`;
    if (!redeemed.length) return null;
    const balance = await transaction<{ credits: number }[]>`
      insert into vedi_credit_balances (visitor_id, credits) values (${visitorId}, 10)
      on conflict (visitor_id) do update set credits = vedi_credit_balances.credits + 10, updated_at = now()
      returning credits`;
    return balance[0]?.credits ?? null;
  });
}

export async function grantDemoCredits(visitorId: string, credits: number) {
  if (databaseConfigured()) {
    const sql = db();
    const result = await sql<{ credits: number }[]>`insert into vedi_credit_balances (visitor_id, credits) values (${visitorId}, ${credits}) on conflict (visitor_id) do update set credits = vedi_credit_balances.credits + excluded.credits, updated_at = now() returning credits`;
    return result[0]?.credits || credits;
  }
  demoCredits.set(visitorId, (demoCredits.get(visitorId) || 0) + credits);
  return demoCredits.get(visitorId) || 0;
}
export async function claimVediAnswer(visitorId: string): Promise<"free" | "paid" | false> {
  const today = new Date().toISOString().slice(0, 10);
  if (!databaseConfigured()) {
    const current = fallback.get(visitorId);
    const count = current?.date === today ? current.count : 0;
    if (count < 10) { fallback.set(visitorId, { date: today, count: count + 1 }); return "free" as const; }
    const demoBalance = demoCredits.get(visitorId) || 0;
    if (demoBalance > 0) { demoCredits.set(visitorId, demoBalance - 1); return "paid" as const; }
    return false;
  }
  const sql = db();
  const free = await sql<{ answers_used: number }[]>`insert into vedi_chat_usage (visitor_id, usage_date, answers_used) values (${visitorId}, current_date, 1) on conflict (visitor_id, usage_date) do update set answers_used = vedi_chat_usage.answers_used + 1 where vedi_chat_usage.answers_used < 10 returning answers_used`;
  if (free.length) return "free" as const;
  const paid = await sql<{ credits: number }[]>`update vedi_credit_balances set credits = credits - 1, updated_at = now() where visitor_id = ${visitorId} and credits > 0 returning credits`;
  if (paid.length) return "paid" as const;
  const demoBalance = demoCredits.get(visitorId) || 0;
  if (demoBalance > 0) { demoCredits.set(visitorId, demoBalance - 1); return "paid" as const; }
  return false;
}

export async function refundVediAnswer(visitorId: string, claim: "free" | "paid") {
  const today = new Date().toISOString().slice(0, 10);
  if (!databaseConfigured()) {
    if (claim === "free") {
      const current = fallback.get(visitorId);
      if (current?.date === today && current.count > 0) fallback.set(visitorId, { ...current, count: current.count - 1 });
    } else demoCredits.set(visitorId, (demoCredits.get(visitorId) || 0) + 1);
    return;
  }
  const sql = db();
  if (claim === "free") await sql`update vedi_chat_usage set answers_used = greatest(0, answers_used - 1) where visitor_id = ${visitorId} and usage_date = current_date`;
  else await sql`insert into vedi_credit_balances (visitor_id, credits) values (${visitorId}, 1) on conflict (visitor_id) do update set credits = vedi_credit_balances.credits + 1, updated_at = now()`;
}

export async function getVediUsage(visitorId: string, includeOffer = true) {
  const today = new Date().toISOString().slice(0, 10);
  if (!databaseConfigured()) {
    const current = fallback.get(visitorId);
    const used = current?.date === today ? current.count : 0;
    const status = { freeRemaining: Math.max(0, 10 - used), credits: demoCredits.get(visitorId) || 0, persistent: false };
    return { ...status, rescueOffer: includeOffer ? await getRescueOffer(visitorId, status.freeRemaining + status.credits === 0) : null };
  }
  const sql = db();
  const [usage, balance] = await Promise.all([
    sql<{ answers_used: number }[]>`select answers_used from vedi_chat_usage where visitor_id = ${visitorId} and usage_date = current_date`,
    sql<{ credits: number }[]>`select credits from vedi_credit_balances where visitor_id = ${visitorId}`,
  ]);
  const status = { freeRemaining: Math.max(0, 10 - (usage[0]?.answers_used || 0)), credits: (balance[0]?.credits || 0) + (demoCredits.get(visitorId) || 0), persistent: true };
  return { ...status, rescueOffer: includeOffer ? await getRescueOffer(visitorId, status.freeRemaining + status.credits === 0) : null };
}
