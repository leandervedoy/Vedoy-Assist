import { databaseConfigured, db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const checkedAt = new Date().toISOString();
  if (!databaseConfigured()) {
    return Response.json({ overall: "degraded", checkedAt, services: { website: "operational", database: "not_configured", chat: Boolean(process.env.OPENAI_API_KEY) ? "operational" : "not_configured", payments: Boolean(process.env.STRIPE_SECRET_KEY) ? "operational" : "demo" } }, { status: 503 });
  }
  try {
    await db()`select 1 as ok`;
    return Response.json({ overall: "operational", checkedAt, services: { website: "operational", database: "operational", chat: Boolean(process.env.OPENAI_API_KEY) ? "operational" : "not_configured", payments: Boolean(process.env.STRIPE_SECRET_KEY) ? "operational" : "demo" } });
  } catch (error) {
    console.error("Status database check failed", error);
    return Response.json({ overall: "degraded", checkedAt, services: { website: "operational", database: "unavailable", chat: Boolean(process.env.OPENAI_API_KEY) ? "operational" : "not_configured", payments: Boolean(process.env.STRIPE_SECRET_KEY) ? "operational" : "demo" } }, { status: 503 });
  }
}
