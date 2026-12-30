import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb } from "@/lib/db";
import * as appSchema from "@/lib/db/schema";
import * as authSchema from "@/lib/db/auth-schema";

// Better Auth instance factory.
// On Cloudflare, pass the D1 binding from the request context (env.DB).
export function createAuth(db: D1Database) {
  return betterAuth({
    database: drizzleAdapter(getDb({ DB: db }), {
      provider: "sqlite",
      schema: {
        user: appSchema.users,
        session: authSchema.sessions,
        account: authSchema.authAccounts,
        verification: authSchema.verifications,
      },
    }),
    emailAndPassword: { enabled: true },
    session: { expiresIn: 60 * 60 * 24 * 7 },
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
  });
}

export type Auth = ReturnType<typeof createAuth>;