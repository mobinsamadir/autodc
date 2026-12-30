import { NextResponse } from "next/server";
import { createAuth } from "@/lib/auth";

function getEnv() {
  return (process.env as unknown) as { DB: D1Database };
}

async function handler(request: Request) {
  try {
    const auth = createAuth(getEnv().DB);
    return await auth.handler(request);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return handler(request);
}

export async function POST(request: Request) {
  return handler(request);
}