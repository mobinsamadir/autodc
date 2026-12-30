import { getDb } from "@/lib/db";
import { responseTemplates, responseRotationStates, messages, accounts } from "@/lib/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import type { Db } from "@/lib/db";
import { createAIProvider } from "@/lib/ai";
import { decrypt } from "@/lib/crypto";

export type ReplyDecision = "default" | "rotation" | "ai" | "skip";

export interface ReplyResult {
  decision: ReplyDecision;
  text: string | null;
}

export async function decideReply(db: Db, accountId: string, incomingText: string): Promise<ReplyResult> {
  // 1. Check default/rotation templates
  const templates = await db.select().from(responseTemplates).where(eq(responseTemplates.accountId, accountId));
  if (templates.length > 0) {
    const group = templates[0].groupId || templates[0].id;
    const groupTemplates = templates.filter((t) => (t.groupId || t.id) === group);
    // rotation
    const stateRows = await db.select().from(responseRotationStates).where(eq(responseRotationStates.groupId, group));
    const state = stateRows[0];
    const idx = state ? (state.lastIndex + 1) % groupTemplates.length : 0;
    const chosen = groupTemplates[idx];
    // update state
    if (state) {
      await db.update(responseRotationStates).set({ lastIndex: idx, updatedAt: new Date() }).where(eq(responseRotationStates.groupId, group));
    } else {
      await db.insert(responseRotationStates).values({ id: crypto.randomUUID(), groupId: group, lastIndex: idx });
    }
    return { decision: "rotation", text: chosen.text };
  }

  // 2. AI fallback if enabled in settings
  const accountRows = await db.select().from(accounts).where(eq(accounts.id, accountId));
  const account = accountRows[0];
  if (!account) return { decision: "skip", text: null };
  // settings lookup
  const { settings } = await import("@/lib/db/schema");
  const settingsRows = await db.select().from(settings).where(eq(settings.userId, account.userId));
  const s = settingsRows[0];
  if (s?.aiEnabled && s.aiApiKeyEnc && s.aiBaseUrl && s.aiModel) {
    const apiKey = await decrypt(s.aiApiKeyEnc);
    const ai = createAIProvider({ baseURL: s.aiBaseUrl, apiKey, model: s.aiModel });
    const text = await ai.chat([
      { role: "system", content: "You are a helpful social media assistant. Reply concisely." },
      { role: "user", content: incomingText },
    ]);
    return { decision: "ai", text };
  }

  return { decision: "skip", text: null };
}