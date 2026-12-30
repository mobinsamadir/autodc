import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { twoFactor } from "better-auth/plugins";
import { getDb } from "@/lib/db";
import * as appSchema from "@/lib/db/schema";
import * as authSchema from "@/lib/db/auth-schema";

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
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    session: { expiresIn: 60 * 60 * 24 * 7 },
    secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-me",
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    trustedOrigins: [process.env.BETTER_AUTH_URL || "http://localhost:3000"],
    plugins: [twoFactor({ issuer: "AutoDC" })],
  });
}

export type Auth = ReturnType<typeof createAuth>;