# راهنمای راه‌اندازی AutoDC (ساده)

این سند فقط کارهایی است که **شما** باید دستی انجام دهید تا برنامه بالا بیاید. بقیه را Buffy انجام می‌دهد.

## ۱. پیش‌نیازها (یک‌بار)
- Node.js 20+ نصب باشد.
- Git نصب باشد.
- حساب Cloudflare (رایگان) داشته باشید: https://dash.cloudflare.com/sign-up

## ۲. دریافت پروژه
```bash
git clone https://github.com/mobinsamadir/autodc.git
cd autodc
```
(اگر پوشه هنوز `autidc` است، آن را به `autodc` تغییر نام دهید.)

## ۳. نصب وابستگی‌ها
```bash
npm install
```

## ۴. تنظیم متغیرهای محیطی
```bash
cp .env.example .env.local
```
فایل `.env.local` را باز کنید و این موارد را پر کنید:
- `BETTER_AUTH_SECRET` → یک رشتهٔ تصادفی ۳۲ کاراکتری
- `ENCRYPTION_KEY` → ۳۲ بایت hex (برای رمزنگاری توکن‌ها)
- `ADMIN_EMAIL` → ایمیل شما (برای ساخت ادمین اول)
- `CRON_SECRET` → یک رشتهٔ تصادفی

## ۵. ورود به Cloudflare
```bash
npx wrangler login
```
(یک پنجرهٔ مرورگر باز می‌شود؛ تأیید کنید.)

## ۶. ساخت دیتابیس D1
```bash
npx wrangler d1 create autodc-db
```
خروجی یک `database_id` می‌دهد. آن را در `wrangler.toml` و `.env.local` (متغیر `CF_D1_DATABASE_ID`) قرار دهید.

## ۷. اجرای مهاجرت‌ها (ساخت جداول)
```bash
npx wrangler d1 migrations apply autodc-db --local
```
(برای production: `--remote` به‌جای `--local`.)

## ۸. اجرای محلی
```bash
npm run dev
```
سپس http://localhost:3000 را باز کنید.

## ۹. استقرار (Deploy) به Cloudflare Pages
```bash
npm run build
npx wrangler pages deploy .next
```
یا از داشبورد Cloudflare Pages: پروژهٔ GitHub را متصل کنید و branch `main` را انتخاب کنید.

## ۱۰. تنظیم Cron (هر ۵ دقیقه)
در داشبورد Cloudflare → Workers & Pages → Cron Triggers، یک trigger با cron `*/5 * * * *` به endpoint `/api/cron/poll` اضافه کنید. (Buffy در کد این را آماده می‌کند.)

## نکات
- اگر خطایی دیدید، لاگ را به Buffy بفرستید.
- همهٔ هزینه‌ها رایگان است (Cloudflare free tier).
- نام محصول، رنگ‌ها و متن‌ها در `lib/brand.ts` قابل تغییرند (Buffy می‌سازد).