import { NextResponse } from "next/server";
import { getDb, listAccounts, createAccount } from "@/lib/accounts";
import { randomUUID } from "crypto";

function getEnv() {
  return (process.env as unknown) as { DB: D1Database };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
  const db = getDb(getEnv());
  const data = await listAccounts(db, userId);
  return NextResponse.json({ accounts: data });
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.userId || !body.platform || !body.displayName || !body.credentials) {
    return NextResponse.json({ error: "missing fields" }, { status: 400 });
  }
  const db = getDb(getEnv());
  const id = await createAccount(db, {
    userId: body.userId,
    platform: body.platform,
    displayName: body.displayName,
    credentials: body.credentials,
    settings: body.settings,
  });
  return NextResponse.json({ id }, { status: 201 });
}