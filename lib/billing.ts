import "server-only";
import Stripe from "stripe";

export const offers = {
  rescue10: { label: "10 ekstra Vedi-spørsmål", amount: 500, credits: 10, mode: "payment" as const },
  credits40: { label: "40 Vedi-spørsmål", amount: 4900, credits: 40, mode: "payment" as const },
  credits120: { label: "120 Vedi-spørsmål", amount: 11900, credits: 120, mode: "payment" as const },
  credits300: { label: "300 Vedi-spørsmål", amount: 24900, credits: 300, mode: "payment" as const },
  monthly: { label: "Vedi Pluss", amount: 9900, credits: 150, mode: "subscription" as const },
  pro: { label: "Vedi Pro", amount: 19900, credits: 400, mode: "subscription" as const },
} as const;

export const rescueOfferChancePercent = 35;

export type OfferId = keyof typeof offers;

export function billingConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}

export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured");
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}
