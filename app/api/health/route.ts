import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const env = (process.env as unknown) as { DB: D1Database };
    const db = getDb(env);
    await db.select().from((await import("@/lib/db/schema")).users).limit(1);
    return NextResponse.json({ status: "ok", app: "AutoDC", db: "ok", timestamp: new Date().toISOString() });
  } catch (e) {
    return NextResponse.json({ status: "degraded", app: "AutoDC", db: "error", error: String(e), timestamp: new Date().toISOString() }, { status: 503 });
  }
}