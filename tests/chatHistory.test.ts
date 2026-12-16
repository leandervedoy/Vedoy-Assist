import { describe, expect, it } from "vitest";
import { normalizeChatHistory } from "@/lib/chatHistory";

describe("normalizeChatHistory", () => {
  it("removes interrupted empty messages and invalid stored data", () => {
    expect(normalizeChatHistory([
      { id: "1", role: "user", content: "Hjelp" },
      { id: "2", role: "assistant", content: "" },
      { id: "3", role: "other", content: "invalid" },
    ])).toEqual([{ id: "1", role: "user", content: "Hjelp" }]);
  });

  it("keeps room for the next user message within the 30-message API limit", () => {
    const history = Array.from({ length: 35 }, (_, index) => ({ id: String(index), role: "assistant" as const, content: `Svar ${index}` }));
    const normalized = normalizeChatHistory(history);
    expect(normalized).toHaveLength(29);
    expect(normalized[0].id).toBe("6");
  });

  it("never persists attached screenshots or their filenames", () => {
    expect(normalizeChatHistory([{ id: "1", role: "user", content: "Se her", image: { dataUrl: "data:image/png;base64,abc", name: "privat.png" } }]))
      .toEqual([{ id: "1", role: "user", content: "Se her" }]);
  });
});
