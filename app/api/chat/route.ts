import OpenAI from "openai";
import { chatSchema, checkRateLimit, systemPrompt } from "@/lib/chat";
import { claimVediAnswer } from "@/lib/usage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(ip);
  if (!rate.ok) return Response.json({ error: "For mange meldinger. Vent litt og prøv igjen." }, { status: 429, headers: { "Retry-After": "60" } });

  let parsed;
  try { parsed = chatSchema.parse(await request.json()); }
  catch { return Response.json({ error: "Meldingen eller bildet er ugyldig." }, { status: 400 }); }
  const visitorId = request.headers.get("x-vedi-visitor-id");
  if (!visitorId || !/^[0-9a-f-]{36}$/i.test(visitorId) || !(await claimVediAnswer(visitorId))) {
    return Response.json({ error: parsed.locale === "nb" ? "Du har brukt dagens 10 gratis spørsmål. Kjøp flere spørsmål for å fortsette." : "You have used today’s 10 free questions. Buy more questions to continue." }, { status: 402 });
  }
  if (!process.env.OPENAI_API_KEY) {
    return Response.json({
      error: parsed.locale === "nb"
        ? "AI-tjenesten er ikke konfigurert ennå."
        : "The AI service has not been configured yet.",
    }, { status: 503 });
  }

  const latest = parsed.messages[parsed.messages.length - 1];
  const input: OpenAI.Responses.ResponseInput = parsed.messages.slice(0, -1).map((m) => ({ role: m.role, content: m.content }));
  const finalContent: OpenAI.Responses.ResponseInputContent[] = [{ type: "input_text", text: latest.content }];
  if (parsed.image) finalContent.push({ type: "input_image", image_url: parsed.image.dataUrl, detail: "auto" });
  input.push({ role: "user", content: finalContent });

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  try {
    const stream = await openai.responses.create({ model: process.env.OPENAI_MODEL || "gpt-5.6-sol", instructions: systemPrompt(parsed.locale), input, stream: true, store: false });
    const encoder = new TextEncoder();
    const body = new ReadableStream({ async start(controller) {
      try {
        for await (const event of stream) if (event.type === "response.output_text.delta") controller.enqueue(encoder.encode(event.delta));
      } catch { controller.enqueue(encoder.encode(parsed.locale === "nb" ? "\nBeklager, forbindelsen ble avbrutt." : "\nSorry, the connection was interrupted.")); }
      finally { controller.close(); }
    }});
    return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    console.error("OpenAI request failed", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: parsed.locale === "nb" ? "Vedi kunne ikke svare akkurat nå." : "Vedi could not answer right now." }, { status: 502 });
  }
}
