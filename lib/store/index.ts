import { getDb } from "@/lib/db";
import { storeAccounts, purchases } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import type { Db } from "@/lib/db";
import { randomUUID } from "crypto";

export async function listAvailableAccounts(db: Db) {
  return db.select().from(storeAccounts).where(eq(storeAccounts.status, "available"));
}

export async function purchaseAccount(db: Db, userId: string, storeAccountId: string) {
  const rows = await db.select().from(storeAccounts).where(eq(storeAccounts.id, storeAccountId));
  const acc = rows[0];
  if (!acc || acc.status !== "available") throw new Error("not available");
  const id = randomUUID();
  await db.insert(purchases).values({ id, userId, storeAccountId, status: "pending" });
  return id;
}