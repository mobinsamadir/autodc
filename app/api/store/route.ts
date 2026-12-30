import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { listAvailableAccounts } from "@/lib/store";

function getEnv() {
  return (process.env as unknown) as { DB: D1Database };
}

export async function GET() {
  const db = getDb(getEnv());
  const data = await listAvailableAccounts(db);
  return NextResponse.json({ accounts: data });
}
