import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { users, plans, featureFlags } from "@/lib/db/schema";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  const env = (process.env as unknown) as { DB: D1Database };
  const db = getDb(env);
  const body = await request.json().catch(() => ({}));
  const secret = (body as { secret?: string }).secret;
  if (secret !== process.env.SEED_SECRET && process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const existingAdmin = await db.select().from(users).where(eq(users.role, "admin")).limit(1);
  if (existingAdmin.length === 0) {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@autodc.ir";
    const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
    const hashed = await hashPassword(adminPassword);
    await db.insert(users).values({
      id: crypto.randomUUID(),
      email: adminEmail,
      passwordHash: hashed,
      role: "admin",
    });
  }

  const existingPlans = await db.select().from(plans).limit(1);
  if (existingPlans.length === 0) {
    const now = new Date();
    await db.insert(plans).values([
      { id: crypto.randomUUID(), name: "Basic", price: 199000, durationDays: 30, maxAccounts: 1, maxMessagesPerMonth: 500, aiEnabled: false, aiTokenLimit: 0, createdAt: now },
      { id: crypto.randomUUID(), name: "Pro", price: 499000, durationDays: 30, maxAccounts: 3, maxMessagesPerMonth: 2000, aiEnabled: true, aiTokenLimit: 100000, createdAt: now },
      { id: crypto.randomUUID(), name: "Business", price: 999000, durationDays: 30, maxAccounts: 10, maxMessagesPerMonth: 10000, aiEnabled: true, aiTokenLimit: 500000, createdAt: now },
    ]);
  }

  const existingFlags = await db.select().from(featureFlags).limit(1);
  if (existingFlags.length === 0) {
    await db.insert(featureFlags).values([
      { id: crypto.randomUUID(), key: "ai_replies", enabled: true, description: "AI-powered replies" },
      { id: crypto.randomUUID(), key: "voice_to_text", enabled: true, description: "Persian voice-to-text" },
      { id: crypto.randomUUID(), key: "store", enabled: true, description: "Account store" },
    ]);
  }

  return NextResponse.json({ ok: true });
}