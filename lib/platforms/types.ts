export interface PlatformMessage {
  externalId: string;
  sender: string;
  content: string;
  type: "dm" | "comment";
  receivedAt: Date;
}

export interface PlatformAdapter {
  platform: string;
  listNewMessages(accountId: string, cursor?: string): Promise<PlatformMessage[]>;
  sendReply(accountId: string, recipientId: string, text: string, type: "dm" | "comment"): Promise<void>;
  refreshToken(accountId: string): Promise<void>;
}