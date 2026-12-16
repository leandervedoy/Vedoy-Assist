import { z } from "zod";
import { billingConfigured, offers, stripe } from "@/lib/billing";
import { grantDemoCredits, redeemDemoRescueOffer, rescueOfferAvailable } from "@/lib/usage";

const requestSchema = z.object({ offer: z.enum(["rescue10", "credits40", "credits120", "credits300", "monthly", "pro"]), visitorId: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const { offer: offerId, visitorId } = requestSchema.parse(await request.json());
    const offer = offers[offerId];
    if (offerId === "rescue10" && !(await rescueOfferAvailable(visitorId))) {
      return Response.json({ error: "Dette tilbudet er ikke tilgjengelig eller er allerede brukt." }, { status: 409 });
    }
    if (!billingConfigured()) {
      const balance = offerId === "rescue10" ? await redeemDemoRescueOffer(visitorId) : await grantDemoCredits(visitorId, offer.credits);
      if (balance === null) return Response.json({ error: "Tilbudet er allerede brukt." }, { status: 409 });
      return Response.json({ demo: true, credits: offer.credits, balance });
    }
    const origin = new URL(request.url).origin;
    const session = await stripe().checkout.sessions.create({
      mode: offer.mode,
      line_items: [{ price_data: { currency: "nok", product_data: { name: offer.label }, unit_amount: offer.amount, ...(offer.mode === "subscription" ? { recurring: { interval: "month" as const } } : {}) }, quantity: 1 }],
      metadata: { offerId, visitorId, credits: String(offer.credits) },
      ...(offer.mode === "subscription" ? { subscription_data: { metadata: { offerId, visitorId, credits: String(offer.credits) } } } : {}),
      success_url: `${origin}/credits?success=1`,
      cancel_url: `${origin}/credits?cancelled=1`,
      automatic_tax: { enabled: true },
    }, offerId === "rescue10" ? { idempotencyKey: `rescue10:${visitorId}:${new Date().toISOString().slice(0, 10)}` } : undefined);
    return Response.json({ url: session.url });
  } catch { return Response.json({ error: "Kunne ikke starte betaling." }, { status: 400 }); }
}
