import { z } from "zod";
import { billingConfigured, offers, stripe } from "@/lib/billing";
import { grantDemoCredits } from "@/lib/usage";

const requestSchema = z.object({ offer: z.enum(["credits40", "credits120", "credits300", "monthly", "pro"]), visitorId: z.string().uuid() });

export async function POST(request: Request) {
  try {
    const { offer: offerId, visitorId } = requestSchema.parse(await request.json());
    const offer = offers[offerId];
    if (!billingConfigured()) {
      const balance = await grantDemoCredits(visitorId, offer.credits);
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
    });
    return Response.json({ url: session.url });
  } catch { return Response.json({ error: "Kunne ikke starte betaling." }, { status: 400 }); }
}
