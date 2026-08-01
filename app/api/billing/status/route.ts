import { z } from "zod";
import { getVediUsage } from "@/lib/usage";
import { billingConfigured } from "@/lib/billing";

const query = z.object({ visitorId: z.string().uuid() });
export async function GET(request: Request) {
  const result = query.safeParse({ visitorId: new URL(request.url).searchParams.get("visitorId") });
  if (!result.success) return Response.json({ error: "Invalid visitor." }, { status: 400 });
  try {
    return Response.json({ ...(await getVediUsage(result.data.visitorId)), paymentsLive: billingConfigured() });
  } catch (error) {
    console.error("Question balance unavailable", error);
    return Response.json({ error: "Spørsmålsstatusen er midlertidig utilgjengelig. Kontroller at sql/002_vedi_billing.sql er kjørt i Supabase." }, { status: 503 });
  }
}
