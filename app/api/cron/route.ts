import { NextResponse } from "next/server";

export async function GET() {
  // Cloudflare Cron Trigger entry point.
  // Process pending jobs, rate limits cleanup, etc.
  return NextResponse.json({ ok: true, timestamp: new Date().toISOString() });
}