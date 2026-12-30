import { NextResponse } from "next/server";

// Better Auth route handler.
// Full implementation requires D1 binding (Cloudflare runtime).
// Configured in Phase 1 with @opennextjs/cloudflare.
export async function GET() {
  return NextResponse.json({ message: "Auth not configured yet" }, { status: 501 });
}

export async function POST() {
  return NextResponse.json({ message: "Auth not configured yet" }, { status: 501 });
}