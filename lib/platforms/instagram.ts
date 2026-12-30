import type { PlatformAdapter } from "./types";

export const instagramAdapter: PlatformAdapter = {
  platform: "instagram",
  async listNewMessages() {
    // Use Instagram Graph API: GET /{ig-user-id}/conversations
    return [];
  },
  async sendReply(_accountId, recipientId, text) {
    // POST /{ig-user-id}/messages { recipient: {id}, message: {text} }
    const token = process.env.INSTAGRAM_ACCESS_TOKEN;
    if (!token) throw new Error("INSTAGRAM_ACCESS_TOKEN not set");
    await fetch(`https://graph.instagram.com/v21.0/me/messages?access_token=${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipient: { id: recipientId }, message: { text } }),
    });
  },
  async refreshToken() {},
};