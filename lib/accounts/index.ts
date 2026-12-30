import { getDb } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { encrypt } from "@/lib/crypto";
import { randomUUID } from "crypto";
import type { Db } from "@/lib/db";

export interface CreateAccountInput {
  userId: string;
  platform: string;
  displayName: string;
  credentials: Record<string, string>;
  settings?: Record<string, unknown>;
}

export async function createAccount(db: Db, input: CreateAccountInput) {
  const id = randomUUID();
  const credentialsEnc = await encrypt(JSON.stringify(input.credentials));
  await db.insert(accounts).values({
    id,
    userId: input.userId,
    platform: input.platform,
    displayName: input.displayName,
    credentialsEnc,
    settings: input.settings ? JSON.stringify(input.settings) : null,
  });
  return id;
}

export async function listAccounts(db: Db, userId: string) {
  return db.select().from(accounts).where(eq(accounts.userId, userId));
}

export async function getAccount(db: Db, id: string) {
  const rows = await db.select().from(accounts).where(eq(accounts.id, id));
  return rows[0] ?? null;
}

export async function updateAccountStatus(db: Db, id: string, status: string) {
  await db.update(accounts).set({ status }).where(eq(accounts.id, id));
}

export async function softDeleteAccount(db: Db, id: string) {
  await db.update(accounts).set({ deletedAt: new Date() }).where(eq(accounts.id, id));
}

export async function listActiveAccounts(db: Db, userId: string) {
  const rows = await db.select().from(accounts).where(eq(accounts.userId, userId));
  return rows.filter((a) => !a.deletedAt && a.isActive);
}

export { getDb };