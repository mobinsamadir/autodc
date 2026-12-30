import type { PlatformAdapter, PlatformMessage } from "./types";

export const telegramAdapter: PlatformAdapter = {
  platform: "telegram",
  async listNewMessages() {
    return [];
  },
  async sendReply(_accountId, recipientId, text) {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) throw new Error("TELEGRAM_BOT_TOKEN not set");
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: recipientId, text }),
    });
  },
  async refreshToken() {},
};

export function parseTelegramUpdate(update: any): PlatformMessage | null {
  const msg = update?.message;
  if (!msg) return null;
  return {
    externalId: String(msg.message_id),
    sender: String(msg.from?.id ?? msg.chat?.id),
    content: msg.text ?? "",
    type: "dm",
    receivedAt: new Date(msg.date * 1000),
  };
}