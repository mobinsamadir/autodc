import { NextResponse } from "next/server";
import { getDb, getAccount, softDeleteAccount } from "@/lib/accounts";

function getEnv() {
  return (process.env as unknown) as { DB: D1Database };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb(getEnv());
  const account = await getAccount(db, id);
  if (!account) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ account });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb(getEnv());
  await softDeleteAccount(db, id);
  return NextResponse.json({ ok: true });
}