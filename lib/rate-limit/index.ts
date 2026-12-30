import { getDb } from "@/lib/db";
import { rateLimits } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import type { Db } from "@/lib/db";

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_PER_WINDOW = 30;

export async function checkRateLimit(db: Db, accountId: string): Promise<{ allowed: boolean; remaining: number }> {
  const now = new Date();
  const windowStart = new Date(Math.floor(now.getTime() / WINDOW_MS) * WINDOW_MS);
  const rows = await db.select().from(rateLimits).where(
    and(eq(rateLimits.accountId, accountId))
  );
  const current = rows.find((r) => r.windowStart.getTime() === windowStart.getTime());
  if (!current) {
    await db.insert(rateLimits).values({ id: crypto.randomUUID(), accountId, windowStart, count: 1 });
    return { allowed: true, remaining: MAX_PER_WINDOW - 1 };
  }
  if (current.count >= MAX_PER_WINDOW) {
    return { allowed: false, remaining: 0 };
  }
  await db.update(rateLimits).set({ count: current.count + 1, updatedAt: now }).where(eq(rateLimits.id, current.id));
  return { allowed: true, remaining: MAX_PER_WINDOW - current.count - 1 };
}