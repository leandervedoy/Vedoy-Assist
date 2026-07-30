import { billingConfigured, stripe } from "@/lib/billing";
import { db, databaseConfigured } from "@/lib/db";

async function addCredits(visitorId: string, credits: number, reason: string, reference: string) {
  const sql = db();
  await sql.begin(async transaction => {
    const inserted = await transaction<{ id: string }[]>`insert into vedi_credit_ledger (visitor_id, credits, reason, stripe_checkout_session_id) values (${visitorId}, ${credits}, ${reason}, ${reference}) on conflict (stripe_checkout_session_id) do nothing returning id`;
    if (!inserted.length) return;
    await transaction`insert into vedi_credit_balances (visitor_id, credits) values (${visitorId}, ${credits}) on conflict (visitor_id) do update set credits = vedi_credit_balances.credits + excluded.credits, updated_at = now()`;
  });
}

export async function POST(request: Request) {
  if (!billingConfigured() || !databaseConfigured()) return Response.json({ error: "Billing is not configured." }, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return Response.json({ error: "Missing signature." }, { status: 400 });
  try {
    const event = stripe().webhooks.constructEvent(await request.text(), signature, process.env.STRIPE_WEBHOOK_SECRET!);
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      if (session.payment_status !== "unpaid") {
        const { visitorId, credits, offerId } = session.metadata || {};
        if (visitorId && credits) await addCredits(visitorId, Number(credits), `purchase:${offerId || "unknown"}`, session.id);
      }
    }
    return Response.json({ received: true });
  } catch {
    return Response.json({ error: "Invalid Stripe webhook." }, { status: 400 });
  }
}
