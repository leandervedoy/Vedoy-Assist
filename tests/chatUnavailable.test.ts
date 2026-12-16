import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/usage", () => ({
  claimVediAnswer: vi.fn().mockRejectedValue(new Error("database unavailable")),
  refundVediAnswer: vi.fn(),
}));

import { POST } from "@/app/api/chat/route";

const originalKey = process.env.OPENAI_API_KEY;
afterEach(() => {
  if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalKey;
});

describe("chat when the usage database is unavailable", () => {
  it.each(["nb", "en"] as const)("returns a readable %s error instead of an empty server response", async (locale) => {
    process.env.OPENAI_API_KEY = "test-key";
    const request = new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-vedi-visitor-id": "11111111-1111-4111-8111-111111111111" },
      body: JSON.stringify({ locale, messages: [{ role: "user", content: "Hei" }] }),
    });

    const response = await POST(request);

    expect(response.status).toBe(503);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect((await response.json()).error).toMatch(locale === "nb" ? /midlertidig utilgjengelig/ : /temporarily unavailable/);
  });
});
