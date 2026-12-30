// Platform adapter interface
// Implemented in Phase 1

export interface PlatformAdapter {
  platform: string;
  fetchNewMessages(account: unknown, since: Date): Promise<unknown[]>;
  sendMessage(account: unknown, to: string, text: string): Promise<void>;
  replyComment(account: unknown, commentId: string, text: string): Promise<void>;
  verifyWebhook(req: Request): boolean;
}