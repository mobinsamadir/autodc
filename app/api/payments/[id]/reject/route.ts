import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { rejectPayment } from "@/lib/payments";

function getEnv() {
  return (process.env as unknown) as { DB: D1Database };
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const db = getDb(getEnv());
  try {
    await rejectPayment(db, id, body.reviewerId || "admin", body.reason || "rejected");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 400 });
  }
}