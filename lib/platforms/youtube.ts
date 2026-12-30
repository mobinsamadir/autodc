import type { PlatformAdapter } from "./types";

export const youtubeAdapter: PlatformAdapter = {
  platform: "youtube",
  async listNewMessages() {
    // Use YouTube Data API v3: commentThreads.list
    return [];
  },
  async sendReply(_accountId, recipientId, text) {
    // POST commentThreads with snippet
    const token = process.env.YOUTUBE_API_KEY;
    if (!token) throw new Error("YOUTUBE_API_KEY not set");
    await fetch(`https://www.googleapis.com/youtube/v3/comments?part=snippet&key=${token}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ snippet: { parentId: recipientId, textOriginal: text } }),
    });
  },
  async refreshToken() {},
};