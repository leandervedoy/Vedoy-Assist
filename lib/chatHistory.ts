export type StoredChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  image?: { dataUrl: string; name: string };
};

export function normalizeChatHistory(value: unknown): StoredChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is StoredChatMessage => Boolean(
    item && typeof item === "object"
    && typeof item.id === "string"
    && (item.role === "user" || item.role === "assistant")
    && typeof item.content === "string"
    && item.content.trim().length > 0,
  )).slice(-29).map(({ id, role, content }) => ({ id, role, content }));
}
