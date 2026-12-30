import { NextResponse } from "next/server";
import { parseTelegramUpdate } from "@/lib/platforms/telegram";

export async function POST(request: Request) {
  const update = await request.json().catch(() => ({}));
  const msg = parseTelegramUpdate(update);
  if (!msg) return NextResponse.json({ ok: true });
  // Store message + trigger reply (simplified: log)
  console.log("Telegram message:", msg);
  return NextResponse.json({ ok: true });
}