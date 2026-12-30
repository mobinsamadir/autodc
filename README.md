# AutoDC — Automated Social DM & Comment Replies

> **AutoDC** (Auto Direct Comments) is a SaaS that replies to direct messages (DM) and comments on Instagram, YouTube, Telegram and more — using AI, default replies, and rotating replies. Built for free hosting on Cloudflare (Pages + D1 + R2 + Cron) with commercial use allowed.

## Branding

- **Product name:** AutoDC
- **Tagline (EN):** Automate your social replies with AI.
- **Tagline (FA):** پاسخ‌های شبکه‌های اجتماعی را با هوش مصنوعی خودکار کنید.
- **Primary color:** Indigo 600 (`#4F46E5`)
- **Accent color:** Violet 500 (`#8B5CF6`)
- **Font (FA):** Vazirmatn
- **Font (EN):** Inter
- **Direction:** RTL by default (FA), LTR for EN
- **Logo prompt:** see `docs/image-prompts.md` → `logo-main`

The product name, colors and tagline are configurable in `lib/brand.ts` (to be added in Phase 0).

## Status

Planning complete. Implementation starts at Phase 0 (Bootstrap). No code yet. See `PLAN.md`.

## Tech Stack (final, canonical)

- **Framework:** Next.js (App Router) + TypeScript
- **Hosting:** Cloudflare Pages (free, commercial use allowed)
- **Database:** Cloudflare D1 (SQLite) via Drizzle ORM
- **Storage:** Cloudflare R2 (receipts, tinyasr WASM + model)
- **Cron:** Cloudflare Cron Triggers (every 5 min)
- **Auth:** Better Auth (D1 + Drizzle adapter, 2FA built-in)
- **UI:** Tailwind CSS + shadcn/ui + Tremor + TanStack Table/Query
- **Validation:** Zod
- **Encryption:** AES-256-GCM via Web Crypto API
- **AI:** OpenAI-compatible (configurable baseURL)
- **i18n:** next-intl (FA default + EN), RTL via logical properties
- **Voice-to-Text:** tinyasr (Persian, client-side WASM) on all plans

> Earlier references in `PLAN.md` to Vercel/Neon/NextAuth are superseded by this section. Section 32 of `PLAN.md` records the final canonical decisions.

## Quick Start (dev)

```bash
# 1. Install
npm install

# 2. Copy env
cp .env.example .env.local

# 3. Fill .env.local (see below)

# 4. Generate + apply D1 migrations (local)
npx wrangler d1 migrations apply autodc-db --local

# 5. Run
npm run dev
```

## Environment Variables

See `.env.example`. Required for first run: `BETTER_AUTH_SECRET`, `ENCRYPTION_KEY`, `CF_ACCOUNT_ID`, `CF_D1_DATABASE_ID`, `CRON_SECRET`, `ADMIN_EMAIL`.

## Image Assets

UI images use temporary placeholders during development. Final images are generated from prompts in `docs/image-prompts.md`. Drop generated images into `public/images/` keeping the file names listed there.

## Folder Rename Note

The project folder should be named `autodc`. If your local folder is still `autidc`, rename it manually (the running session may lock it): `mv autidc autodc` (or rename in Explorer).

## License

MIT (planned). Third-party assets keep their own licenses.