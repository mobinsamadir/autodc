import { getDb } from "@/lib/db";
import { payments, adminCards, plans, subscriptions, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import type { Db } from "@/lib/db";
import { randomUUID } from "crypto";

function genUniqueCode(): string {
  return String(Math.floor(Math.random() * 900) + 100);
}

export async function getActiveCard(db: Db): Promise<typeof adminCards.$inferSelect | null> {
  const cards = await db.select().from(adminCards).where(eq(adminCards.isActive, true));
  if (cards.length === 0) return null;
  return cards.sort((a, b) => (a.usedToday ?? 0) - (b.usedToday ?? 0))[0];
}

export async function createPayment(db: Db, userId: string, planId: string) {
  const planRows = await db.select().from(plans).where(eq(plans.id, planId));
  const plan = planRows[0];
  if (!plan) throw new Error("plan not found");
  const card = await getActiveCard(db);
  if (!card) throw new Error("no active card");
  const uniqueCode = genUniqueCode();
  const totalAmount = plan.price + parseInt(uniqueCode);
  const id = randomUUID();
  await db.insert(payments).values({
    id,
    userId,
    planId,
    amount: plan.price,
    uniqueCode,
    totalAmount,
    cardId: card.id,
    status: "pending",
  });
  return { id, card, uniqueCode, totalAmount, plan };
}

export async function approvePayment(db: Db, paymentId: string, reviewerId: string) {
  const rows = await db.select().from(payments).where(eq(payments.id, paymentId));
  const payment = rows[0];
  if (!payment) throw new Error("payment not found");
  await db.update(payments).set({ status: "approved", reviewedBy: reviewerId, reviewedAt: new Date() }).where(eq(payments.id, paymentId));
  // activate subscription
  const planRows = await db.select().from(plans).where(eq(plans.id, payment.planId));
  const plan = planRows[0];
  const now = new Date();
  const endsAt = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);
  await db.insert(subscriptions).values({
    id: randomUUID(),
    userId: payment.userId,
    planId: payment.planId,
    startsAt: now,
    endsAt,
    status: "active",
  });
  return { ok: true };
}

export async function rejectPayment(db: Db, paymentId: string, reviewerId: string, reason: string) {
  await db.update(payments).set({ status: "rejected", reviewedBy: reviewerId, reviewedAt: new Date(), reason }).where(eq(payments.id, paymentId));
  return { ok: true };
}

export async function listPendingPayments(db: Db) {
  return db.select().from(payments).where(eq(payments.status, "pending"));
}