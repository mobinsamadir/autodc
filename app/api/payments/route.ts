import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createPayment, listPendingPayments } from "@/lib/payments";

function getEnv() {
  return (process.env as unknown) as { DB: D1Database };
}

export async function GET() {
  const db = getDb(getEnv());
  const data = await listPendingPayments(db);
  return NextResponse.json({ payments: data });
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.userId || !body.planId) return NextResponse.json({ error: "missing fields" }, { status: 400 });
  const db = getDb(getEnv());
  try {
    const result = await createPayment(db, body.userId, body.planId);
    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}