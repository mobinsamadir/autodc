# طرح پروژه: ربات پاسخ‌دهی خودکار شبکه‌های اجتماعی (رایگان)

> این سند فقط **تصمیم و نقشه** است. کد هنوز نوشته نشده است.
> هدف: پاسخ خودکار به پیام‌های مستقیم (DM) و کامنت‌ها در اینستاگرام، یوتیوب و دیگر شبکه‌ها، با هوش مصنوعی + پاسخ پیش‌فرض + پاسخ چرخشی، مدیریت چند اکانت، و میزبانی رایگان.

---

## 1. تصمیم کلیدی (Key Decision)

- **یک اپلیکیشن وب کامل (full-stack) با Next.js** می‌سازیم. هم داشبورد مدیریت دارد، هم API داخلی.
- **یک زبان: TypeScript/Node.** همه چیز در یک پروژه تا میزبانی ساده بماند.
- **میزبانی: Cloudflare Pages (رایگان، استفادهٔ تجاری مجاز) + D1 (SQLite) + R2 (فایل).** (گزینهٔ جایگزین: Vercel + Neon برای توسعهٔ سریع‌تر، اما Vercel Hobby برای فروش مجاز نیست.)
- **بدون worker همیشه‌روشن.** کارهای پس‌زمینه با Cloudflare Cron Triggers + صف در D1 انجام می‌شوند.
- **هوش مصنوعی: رابط абстракت (abstraction) سازگار با OpenAI.** کاربر کلید API خود را وارد می‌کند (OpenAI, Groq, Gemini, OpenRouter, یا Ollama محلی).
- **پلتفرم‌ها: فقط API های رسمی.** کتابخانه‌های غیررسمی (مثل instagrapi) اختیاری و با هشدار ریسک مسدودی اکانت، به‌صورت افزونه (adapter) جداگانه.

---

## 2. پشته فناوری (Tech Stack)

| بخش | انتخاب | دلیل |
|---|---|---|
| فریم‌ورک | Next.js (App Router) + TypeScript | یک پروژه، میزبانی آسان روی Vercel |
| پایگاه داده | Cloudflare D1 (SQLite) | ردیف رایگان ۵GB، سازگار با Drizzle، استفادهٔ تجاری مجاز |
| میزبانی/فایل | Cloudflare Pages + R2 | ردیف رایگان، R2: ۱۰GB رایگان |
| Cron | Cloudflare Cron Triggers | رایگان، هر ۵ دقیقه |
| (جایگزین) | Vercel + Neon | برای توسعهٔ سریع‌تر، اما Vercel Hobby برای فروش مجاز نیست |
| ORM | Drizzle | تایپ امن، سازگار با Postgres و SQLite (D1) |
| احراز هویت | NextAuth (Auth.js) | رایگان، پشتیبانی از ایمیل/رمز و OAuth |
| UI | Tailwind CSS + shadcn/ui | سریع، بدون هزینه |
| اعتبارسنجی | Zod | تایپ امن |
| رمزنگاری توکن‌ها | AES-256 (crypto در Node) | نگهداری امن توکن پلتفرم‌ها |
| صف/زمان‌بندی | جدول `Job` در Postgres + Vercel Cron | بدون Redis، بدون worker |
| هوش مصنوعی | openai SDK (baseURL قابل تنظیم) | پشتیبانی از همه ارائه‌دهندگان سازگار |
| لاگ | pino (اختیاری) | سبک |
| ایمیل | Resend (ردیف رایگان) | اعلان‌ها، بازیابی رمز |
| فایل/رسید | Cloudinary (ردیف رایگان) | آپلود رسید |
| Cron خارجی | cron-job.org (رایگان) | نظرسنجی ۵ دقیقه‌ای (Vercel Hobby فقط روزانه) |

---

## 3. معماری (Architecture)

```
app/
  (auth)/login, register            # ورود/ثبت‌نام
  (dashboard)/
    accounts/                       # مدیریت اکانت‌های متصل
    inbox/                          # پیام‌ها و کامنت‌ها
    responses/                      # پاسخ پیش‌فرض و چرخشی
    settings/                       # کلید AI، اعتبارنامه پلتفرم‌ها
  api/
    webhooks/[platform]/route.ts    # دریافت رویداد (Instagram/Facebook)
    cron/poll/route.ts              # نظرسنجی دوره‌ای (Vercel Cron)
    ai/reply/route.ts               # تولید پاسخ با AI
lib/
  db/                               # کلاینت Drizzle
  platforms/                        # adapter هر پلتفرم
    instagram.ts
    youtube.ts
    telegram.ts
    twitter.ts
    ...
  ai/                               # انتزاع ارائه‌دهنده AI
  responses/                        # منطق چرخش پاسخ
  crypto/                           # رمزنگاری توکن
prisma/schema.prisma
```

**اصول کلیدی:**
- هر پلتفرم یک **adapter** با رابط مشترک: `fetchNewMessages`, `sendMessage`, `replyComment`.
- هسته (core) به پلتفرم خاص وابسته نیست.
- هوش مصنوعی و پاسخ پیش‌فرض در یک **موتور تصمیم‌گیری (decision engine)** ترکیب می‌شوند.

---

## 4. جریان کار (Workflow) — یک پیام چگونه پردازش می‌شود

1. **دریافت:** webhook پلتفرم یا Cron (نظرسنجی) پیام جدید را می‌یابد.
2. **ذخیره:** پیام در جدول `Message` ذخیره می‌شود (idempotent با شناسه خارجی).
3. **بررسی:** آیا قبلاً پاسخ داده شده؟ اگر بله، رد شود.
4. **تصمیم:** 
   - اگر قانون/کلمه کلیدی خاص → پاسخ پیش‌فرض مرتبط.
   - اگر حالت AI فعال → تولید پاسخ با AI (با محدودیت طول و فیلتر).
   - اگر هیچ‌کدام → پاسخ پیش‌فرض چرخشی.
5. **ارسال:** از طریق adapter پلتفرم.
6. **ثبت:** وضعیت پاسخ در DB + شمارنده چرخش به‌روز می‌شود.
7. **محدودیت نرخ (rate limit):** تاخیر بین پاسخ‌ها برای جلوگیری از مسدودی.

---

## 5. پاسخ‌ها: پیش‌فرض و چرخشی

### 5.1 پاسخ پیش‌فرض (Default Response)
- جدول `ResponseTemplate` با فیلدها: `accountId`, `platform`, `trigger` (اختیاری: کلمه کلیدی/نوع پیام), `text`, `priority`.
- اگر trigger خالی باشد → پاسخ عمومی پیش‌فرض.

### 5.2 پاسخ چرخشی (Rotating Response)
- جدول `ResponseRotationState`: `templateGroupId`, `lastIndex`, `updatedAt`.
- منطق: از لیست گروه، پاسخ بعدی (round-robin) انتخاب می‌شود؛ اگر همه استفاده شدند، از اول شروع می‌شود.
- گزینه‌های اضافی: انتخاب تصادفی با جلوگیری از تکرار آخرین N پاسخ؛ cooldown زمانی.

### 5.3 اولویت تصمیم‌گیری
1. قانون کلمه کلیدی (exact/contains)
2. پاسخ AI (اگر فعال و کلید موجود)
3. پاسخ چرخشی گروه مرتبط
4. پاسخ پیش‌فرض عمومی

---

## 6. مدیریت چند اکانت (Multi-Account)

- جدول `Account`: `id`, `userId`, `platform`, `displayName`, `credentials` (رمزنگاری شده), `isActive`, `settings` (JSON).
- هر کاربر می‌تواند چند اکانت در چند پلتفرم داشته باشد.
- اعتبارنامه‌ها (توکن‌ها) با کلید اصلی سرور رمزنگاری می‌شوند (AES-256-GCM).
- تنظیمات per-account: فعال/غیرفعال AI، گروه پاسخ، محدودیت نرخ، ساعات کاری.

---

## 7. مدل داده (Data Model) — جداول کلیدی

- **User**: id, email, passwordHash, role (user/admin), createdAt
- **Message**: id, accountId, platform, externalId, sender, content, type (dm/comment), receivedAt, repliedAt, replyText, status
- **ResponseTemplate**: id, accountId, platform, trigger, text, groupId, priority, createdAt
- **ResponseRotationState**: id, groupId, lastIndex, updatedAt
- **Job**: id, type, payload, status, runAt, attempts, createdAt
- **Settings**: id, userId, aiProvider, aiApiKeyEnc, aiModel, aiEnabled
- **Usage**: id, userId, periodStart, periodEnd, messagesCount, aiTokensUsed, updatedAt (شمارندهٔ ماهانه)
- **Account**: id, userId, platform, displayName, credentialsEnc, status (active/error/needs_reauth), isActive, settings, createdAt
- **Notification**: id, userId, type, title, body, isRead, createdAt
- **PasswordReset**: id, userId, tokenHash, expiresAt, usedAt, createdAt
- **RateLimit**: id, accountId, windowStart, count, updatedAt
- **Plan**: id, name, price, currency, durationDays, maxAccounts, maxMessagesPerMonth, aiEnabled, isActive, createdAt
- **Subscription**: id, userId, planId, startsAt, endsAt, status (active/expired/cancelled), createdAt
- **AdminCard**: id, cardNumber, cardHolder, bankName, dailyLimit, usedToday, resetAt, isActive, rotationOrder, createdAt
- **Payment**: id, userId, planId, amount, uniqueCode (3 digits), totalAmount, cardId, receiptUrl, status (pending/approved/rejected), reason (rejection), reviewedBy, reviewedAt, createdAt
- **StoreAccount**: id, platform, displayName, credentialsEnc, price, status (available/sold), soldToUserId, soldAt, createdAt
- **Purchase**: id, userId, storeAccountId, paymentId, status, createdAt

---

## 8. هوش مصنوعی (AI Integration)

- رابط `AIProvider` با متد `generateReply(context, message)`.
- پشتیبانی از هر API سازگار با OpenAI (baseURL + apiKey + model).
- ارائه‌دهندگان پیشنهادی رایگان/ارزان: Groq, Google Gemini (free tier), OpenRouter (مدل‌های رایگان), Ollama (محلی).
- محافظت: محدودیت طول پاسخ، فیلتر محتوا، fallback به پاسخ پیش‌فرض در صورت خطای API.
- پرامپت سیستم قابل تنظیم per-account.

---

## 9. میزبانی رایگان (Free Hosting)

| سرویس | استفاده | محدودیت |
|---|---|---|
| Cloudflare Pages | Next.js (Edge) + Cron | رایگان، استفادهٔ تجاری مجاز، Cron هر ۵ دقیقه |
| Cloudflare D1 | SQLite | ۵ GB رایگان |
| Cloudflare R2 | فایل/رسید | ۱۰ GB رایگان |
| (جایگزین) Vercel (Hobby) | Next.js | فقط استفادهٔ شخصی، cron روزانه |
| (جایگزین) Neon (Free) | Postgres | ۰.۵ GB، compute خواب‌آلود |

**استراتژی:**
- همه چیز روی Vercel + Neon. بدون worker همیشه‌روشن.
- **هشدار:** ردیف Hobby ورودسل برای استفادهٔ شخصی است؛ فروش SaaS روی آن ممکن است ناقض شرایط استفاده باشد. قبل از فروش بررسی کنید یا از Cloudflare Pages (ردیف رایگان، استفادهٔ تجاری مجاز) یا Vercel Pro استفاده کنید.
- **Cron:** Vercel Hobby فقط روزانه اجازه می‌دهد؛ برای نظرسنجی ۵ دقیقه‌ای از cron-job.org (رایگان) یا GitHub Actions (رایگان) استفاده می‌کنیم.
- Cron هر 5-15 دقیقه endpoint `/api/cron/poll` را صدا می‌زند.
- برای پلتفرم‌هایی که webhook دارند (Instagram/Facebook)، webhook endpoint برای پاسخ آنی.
- توجه: timeout 10 ثانیه Vercel Hobby محدودیت است؛ پردازش باید سریع یا به Job های کوچک تقسیم شود.

---

## 10. محدودیت‌های واقعی پلتفرم‌ها (مهم)

| پلتفرم | DM رسمی | کامنت رسمی | یادداشت |
|---|---|---|---|
| Instagram (Graph API) | بله، فقط اکانت Business/Creator متصل به Facebook Page | بله | نیاز به App Review برای production؛ در dev mode برای تست‌کاربران کار می‌کند |
| YouTube (Data API v3) | خیر (DM وجود ندارد) | بله | "مستقیم" برای یوتیوب = کامنت/پاسخ |
| Facebook Pages (Messenger) | بله | بله | رایگان، webhook پشتیبانی می‌شود |
| Telegram (Bot API) | بله | بله | عالی برای تست و استفاده واقعی، کاملاً رایگان |
| Twitter/X (API v2) | محدود/پولی | محدود | ردیف رایگان بسیار محدود |
| TikTok | خیر (رسمی) | محدود | بدون DM API رسمی |
| WhatsApp (Cloud API) | بله | خیر | نیاز به تأیید کسب‌وکار |

** تصمیم: هسته فقط API های رسمی. کتابخانه‌های غیررسمی (instagrapi و غیره) به‌عنوان adapter اختیاری با هشدار صریح ریسک مسدودی.**

---

## 11. پروژه‌های اوپن‌سورس پیشنهادی برای استفاده/الهام

- **Postiz / Mixpost** — مدیریت شبکه‌های اجتماعی اوپن‌سورس (برای الگوی adapter و UI).
- **n8n** — اتوماسیون گردش کار (برای الگوی webhook + node).
- **Botpress / Typebot** — چت‌بات (برای الگوی موتور پاسخ).
- **instagrapi** (Python) — فقط در صورت نیاز به DM غیررسمی اینستاگرام، با هشدار.

---

## 12. فازها (Phases)

1. **فاز 0 — پایه:** Next.js + Drizzle + Neon + NextAuth + ساختار پوشه‌ها + صفحه لاگین.
2. **فاز 1 — اکانت و پاسخ:** مدل Account, ResponseTemplate, rotation logic؛ CRUD در داشبورد.
3. **فاز 2 — یک پلتفرم کامل:** Telegram (ساده‌ترین) به‌عنوان proof-of-concept: webhook + AI + پاسخ پیش‌فرض/چرخشی.
4. **فاز 3 — Instagram + YouTube:** adapter های رسمی، webhook/cron، تست با اکانت تست.
5. **فاز 4 — سخت‌سازی:** محدودیت نرخ، retry، لاگ، رمزنگاری، مستندات.
6. **فاز 5 — اختیاری:** adapter های غیررسمی با هشدار.

---

## 13. تصمیمات نهایی (Final Decisions)

- زبان: **TypeScript** — یک زبان، میزبانی رایگان.
- میزبانی: **Cloudflare Pages + D1 + R2 + Cron** (استفادهٔ تجاری مجاز).
- AI: **OpenAI-compatible** با baseURL قابل تنظیم — پشتیبانی از همه.
- غیررسمی: **خاموش** — فقط با فعال‌سازی آگاهانه.
- پرداخت: **کارت‌به‌کارت**، تأیید دستی.
- هیچ تصمیم بازی باقی نمانده است.

---

## 14. قدم بعدی پیشنهادی

پس از تأیید این نقشه، فاز 0 (پایه) را پیاده‌سازی می‌کنیم:
- راه‌اندازی Next.js + Drizzle + Neon
- صفحه لاگین/ثبت‌نام
- ساختار پوشه‌ها و adapter های خالی

**فعلاً هیچ کدی نوشته نشده است.**
---

## 15. استراتژی استفاده از پروژه‌های اوپن‌سورس

**هدف:** از صفر کدنویسی نکنیم، باگ کمتر، قابلیت بیشتر.

### 15.1 پروژه‌های پیشنهادی برای fork/اقتباس

| پروژه | stack | کاربرد برای ما | تصمیم |
|---|---|---|---|
| **Postiz** (gitroomhq/postiz-app) | Next.js + NestJS + Prisma + Postgres + Redis | OAuth پلتفرم‌ها، UI، مدل DB، ادغام چند شبکه | **اقتباس گزینشی** (نه fork کامل) |
| **Mixpost** | Laravel/PHP | الگوی adapter و UI | فقط الگو، stack متفاوت |
| **n8n** | Node/TS | الگوی webhook + node برای هر پلتفرم | الگو |
| **Botpress** | TS | الگوی موتور پاسخ و کانال‌ها | الگو |
| **instagrapi** | Python | DM غیررسمی اینستاگرام | اختیاری، با هشدار |

### 15.2 تصمیم: fork کامل یا اقتباس گزینشی؟

- **fork کامل Postiz**: قابلیت‌های زیاد و UI آماده، اما NestJS + Redis + پیچیدگی بالا؛ برای یک ربات پاسخ‌دهی، بیش از حد سنگین.
- **اقتباس گزینشی** (پیشنهاد): پروژه خودمان را می‌سازیم، اما کد OAuth و adapter های Postiz/n8n را کپی و تطبیق می‌دهیم. کنترل بیشتر، باگ کمتر، حجم کمتر.

**نتیجه:** اقتباس گزینشی. اگر بعداً به قابلیت‌های Postiz (زمان‌بندی پست و غیره) نیاز شد، می‌توانیم بخش‌هایی را اضافه کنیم.


---

## 16. مقایسه میزبانی: Cloudflare در برابر Vercel + Neon

### 16.1 Cloudflare (Pages + D1 + Workers + Cron)

**مزایا:**
- پهنای باند و درخواست‌های بسیار سخاوتمندانه در ردیف رایگان.
- D1 (SQLite) رایگان تا 5 GB؛ Workers Cron Triggers رایگان.
- همه چیز در یک پلتفرم (بدون سرویس جدا).

**معایب / محدودیت‌ها:**
- Next.js روی Cloudflare Pages نیاز به `@cloudflare/next-on-pages` دارد و کد باید Edge-compatible باشد (بدون API های Node مثل `fs`, `crypto` کامل).
- Prisma روی D1 نیاز به adapter خاص دارد؛ Drizzle ORM برای D1 مناسب‌تر است.
- رمزنگاری توکن‌ها باید با Web Crypto API (نه Node crypto) انجام شود.
- توسعه و دیباگ سخت‌تر از Vercel.

### 16.2 Vercel + Neon

**مزایا:**
- Next.js به‌صورت native (Node runtime کامل)، Drizzle بدون مشکل.
- توسعه سریع، دیباگ آسان، مستندات عالی.
- Neon Postgres کامل (نه SQLite).

**معایب:**
- ردیف رایگان Vercel: timeout 10s برای serverless، محدودیت پهنای باند/ساخت.
- Neon compute در حالت رایگان خواب‌آلود می‌شود (cold start).

### 16.3 تصمیم

- **پیشنهاد: شروع با Vercel + Neon.** دلیل: سرعت توسعه، سازگاری کامل با Next.js/Drizzle، باگ کمتر.
- **Cloudflare به‌عنوان گزینه دوم/مهاجرت بعدی:** اگر پهنای باند یا هزینه مهم شد، می‌توان به Cloudflare Pages + D1 مهاجرت کرد — اما باید از ابتدا کد Edge-compatible نوشته شود (Drizzle + Web Crypto) تا مهاجرت آسان شود.
- **توصیه عملی:** کد را طوری بنویسیم که وابستگی به Node API های خاص (fs, child_process) نداشته باشد؛ از Web Crypto و ORM سازگار با هر دو (Drizzle) استفاده کنیم. این کار مهاجرت به Cloudflare را در آینده ارزان می‌کند.

**پاسخ به سؤال شما:** بله، همه چیز را می‌توان روی Cloudflare پیش برد، اما با محدودیت‌های بالا. ترکیب Vercel + Neon برای شروع راحت‌تر و کم‌باگ‌تر است. اگر اولویت شما "همه چیز رایگان و یک‌پارچه" است، Cloudflare گزینه خوبی است ولی نیاز به انضباط Edge-compatible دارد.

---

## 17. پروژه‌های اوپن‌سورس بیشتر برای DM خودکار

پروژه‌هایی که می‌توان از آن‌ها الگو یا کد گرفت (بررسی انجام شد):

| پروژه | نوع | کاربرد |
|---|---|---|
| **Chatwoot** | پلتفرم پشتیبانی چندکاناله (Rails/TS) | الگوی inbox چندکاناله، UI گفتگوها، webhook ها |
| **Botpress** | چت‌بات (TS) | الگوی موتور پاسخ، کانال‌ها، fallback |
| **Huginn** | اتوماسیون عامل‌محور (Ruby) | الگوی job/scheduler و trigger |
| **n8n** | اتوماسیون گردش کار | الگوی node برای هر پلتفرم |
| **Postiz** | زمان‌بندی شبکه‌های اجتماعی | OAuth، adapter، UI (قبلاً ذکر شد) |
| **instagrapi** | Instagram private API (Python) | DM غیررسمی (اختیاری) |
| **telegraf** | Telegram bot framework (Node) | پایه Telegram adapter |
| **tweepy** | Twitter API (Python) | الگوی Twitter adapter |

** تصمیم:** هسته خودمان (Next.js) + adapter های الهام‌گرفته از telegraf/n8n/Postiz. برای inbox UI از الگوی Chatwoot استفاده می‌کنیم.


---

## 18. بررسی چندوجهی (Multi-Angle Review)

### 18.1 امنیت (Security)
- توکن‌ها با AES-256-GCM در DB رمزنگاری می‌شوند؛ کلید در env (نه در کد).
- Webhook ها با امضای پلتفرم تأیید می‌شوند (Meta signature, Telegram secret token).
- ورودی‌ها با Zod اعتبارسنجی می‌شوند.
- Drizzle از پارامترسازی استفاده می‌کند (بدون SQL injection).
- React به‌صورت پیش‌فرض XSS را escape می‌کند؛ از dangerouslySetInnerHTML پرهیز.
- Secrets فقط در env Vercel (نه در repo).
- محدودیت نرخ (rate limit) per-account و per-IP برای API های داخلی.

### 18.2 انطباق (Compliance)
- فقط API های رسمی؛ unofficial adapter با هشدار صریح و opt-in.
- Instagram: نیاز به Business/Creator account + App Review برای production.
- GDPR: قابلیت حذف داده‌های کاربر (پیام‌ها) در صورت درخواست.
- نگهداری داده: حذف خودکار پیام‌های قدیمی‌تر از N روز (پیش‌فرض 90 روز).
- شرایط استفاده پلتفرم‌ها را در README ذکر می‌کنیم.

### 18.3 قابلیت اطمینان (Reliability)
- Idempotency: هر پیام با externalId ذخیره می‌شود؛ پردازش تکراری رد می‌شود.
- Retry با backoff نمایی (پیش‌فرض 3 تلاش).
- Dead-letter: Job های شکست‌خورده به وضعیت `failed` می‌روند و در داشبورد نمایش داده می‌شوند.
- Cron به‌عنوان fallback برای webhook های از دست رفته.
- قفل DB (advisory lock) برای جلوگیری از پردازش همزمان یک اکانت.

### 18.4 هزینه (Cost)
- Vercel Hobby: timeout 10s → توابع باید سریع باشند؛ پردازش بزرگ به Job های کوچک تقسیم می‌شود.
- Neon free: 0.5 GB → کافی برای شروع؛ حذف پیام‌های قدیمی.
- Cold start Neon → اولین درخواست کند؛ قابل قبول.
- AI: استفاده از ارائه‌دهندگان ارزان/رایگان (Groq, Gemini free tier).

### 18.5 تجربه کاربری (UX)
- wizard راه‌اندازی (onboarding) برای اتصال اولین اکانت.
- وضعیت هر اکانت: فعال/غیرفعال/خطا.
- حالت dry-run (پیش‌فرض در ابتدا) برای تست بدون ارسال واقعی.
- پیام‌های خطای واضح با راه‌حل.

### 18.6 تست (Testing)
- تست واحد برای منطق چرخش (rotation) و decision engine.
- Telegram به‌عنوان اولین پلتفرم (ساده‌ترین، کاملاً رایگان).
- حالت dry-run برای تست روی اکانت‌های واقعی.
- اکانت‌های تست جداگانه برای Instagram/YouTube.

### 18.7 مشاهده‌پذیری (Observability)
- لاگ ساختاریافته (pino) با شناسه اکانت/پیام.
- endpoint سلامت `/api/health`.
- Sentry (ردیف رایگان) اختیاری برای ردیابی خطا.
- داشبورد: تعداد پیام‌ها، پاسخ‌ها، خطاها.

### 18.8 پشتیبان‌گیری (Backup)
- Neon backup خودکار (محدود در free tier).
- اسکریپت export دوره‌ای (pg_dump) به‌صورت اختیاری.
- مهاجرت‌های Drizzle برای تغییرات schema.

### 18.9 همزمانی (Concurrency)
- Cron اکانت‌ها را یکی‌یکی پردازش می‌کند (جلوگیری از rate limit).
- advisory lock per account در Postgres.
- Job queue با وضعیت (pending/processing/done/failed).


---

## 19. برنامه اجرایی دقیق (Execution Plan)

> این بخش به‌گونه‌ای نوشته شده که بدون توقف و بدون پرسش از کاربر اجرا شود.
> تمام تصمیم‌ها در بخش‌های قبلی گرفته شده‌اند.

### فاز 0 — پایه (Bootstrap)

**هدف:** پروژه Next.js + Drizzle + Neon + NextAuth راه‌اندازی شود.

1. ایجاد پروژه:
   ```bash
   npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"
   ```
2. نصب وابستگی‌ها:
   ```bash
   npm i drizzle-orm zod next-auth@beta pino
   npm i -D drizzle-kit wrangler @cloudflare/next-on-pages
   npx shadcn@latest init
   ```
3. ساختار پوشه‌ها:
   ```
   app/(auth)/login/page.tsx, register/page.tsx
   app/(dashboard)/layout.tsx, page.tsx
   app/(dashboard)/accounts/page.tsx
   app/(dashboard)/inbox/page.tsx
   app/(dashboard)/responses/page.tsx
   app/(dashboard)/settings/page.tsx
   app/api/health/route.ts
   app/api/webhooks/[platform]/route.ts
   app/api/cron/poll/route.ts
   lib/db/index.ts, schema.ts
   lib/platforms/types.ts
   lib/crypto/index.ts
   lib/ai/index.ts
   lib/responses/index.ts
   drizzle.config.ts
   ```
4. فایل `.env.local`:
   ```
   # Cloudflare D1 binding via wrangler.toml (DATABASE not URL)
   NEXTAUTH_SECRET=<random 32 bytes>
   NEXTAUTH_URL=http://localhost:3000
   ENCRYPTION_KEY=<32 bytes hex>
   ```
5. `drizzle.config.ts` → schema path `./lib/db/schema.ts`, output `./drizzle`.
6. `lib/db/schema.ts` → جداول اولیه (User, Account) — بقیه در فاز 1.
7. `npm run db:push` (یا migrate).
8. NextAuth credentials provider (email+password) با bcrypt.
9. Vercel project + Neon DB ایجاد؛ env vars در Vercel تنظیم.
10. GitHub repo ایجاد و push.

**خروجی فاز 0:** لاگین/ثبت‌نام کار می‌کند، DB متصل است.

### فاز 1 — مدل داده کامل + اکانت

1. تکمیل `lib/db/schema.ts`: همه جداول (Message, ResponseTemplate, ResponseRotationState, Job, Settings).
2. مهاجرت: `npx drizzle-kit generate && npx drizzle-kit migrate`.
3. `lib/crypto/index.ts`: encrypt/decrypt با Web Crypto (AES-GCM) — کلید از env.
4. `lib/platforms/types.ts`: رابط `PlatformAdapter`:
   ```ts
   interface PlatformAdapter {
     platform: string;
     fetchNewMessages(account, since): Promise<IncomingMessage[]>;
     sendMessage(account, to, text): Promise<void>;
     replyComment(account, commentId, text): Promise<void>;
     verifyWebhook(req): boolean;
   }
   ```
5. API routes: `app/api/accounts/route.ts` (GET/POST), `app/api/accounts/[id]/route.ts` (GET/PATCH/DELETE).
6. صفحه `app/(dashboard)/accounts/page.tsx`: لیست + افزودن + حذف.
7. Middleware: محافظت routes داشبورد.

**خروجی فاز 1:** CRUD اکانت کار می‌کند، توکن‌ها رمزنگاری می‌شوند.

### فاز 2 — موتور پاسخ (Response Engine)

1. `lib/responses/rotation.ts`: round-robin + anti-repeat.
2. `lib/responses/decision.ts`: اولویت (keyword → AI → rotating → default).
3. API: `app/api/responses/route.ts` (templates CRUD).
4. صفحه `app/(dashboard)/responses/page.tsx`.
5. تست واحد برای rotation (vitest) — اختیاری اما توصیه می‌شود.

**خروجی فاز 2:** پاسخ پیش‌فرض و چرخشی کار می‌کند.

### فاز 3 — هوش مصنوعی

1. `lib/ai/provider.ts`: رابط `AIProvider` + پیاده‌سازی OpenAI-compatible (fetch).
2. `lib/ai/index.ts`: factory بر اساس settings.
3. API: `app/api/settings/ai/route.ts`.
4. صفحه settings: ورود baseURL, apiKey, model.
5. fallback: در صورت خطا → rotating default.

**خروجی فاز 3:** AI reply کار می‌کند با fallback.

### فاز 4 — Telegram (Proof of Concept)

1. `lib/platforms/telegram.ts`: پیاده‌سازی adapter.
2. `app/api/webhooks/telegram/route.ts`: دریافت update، ذخیره Message، decision, reply.
3. `app/api/cron/poll/route.ts`: نظرسنجی برای پلتفرم‌های بدون webhook.
4. `vercel.json`: cron هر 5 دقیقه.
5. تست end-to-end با یک bot Telegram.

**خروجی فاز 4:** Telegram auto-reply کامل کار می‌کند.

### فاز 5 — Instagram + YouTube

1. `lib/platforms/instagram.ts`: Graph API (conversations, send message, comment reply).
2. `lib/platforms/youtube.ts`: Data API (commentThreads, comments insert).
3. Webhook Meta: `app/api/webhooks/instagram/route.ts` (verify + process).
4. OAuth flows برای اتصال اکانت (Meta, Google).
5. تست با اکانت‌های تست.

**خروجی فاز 5:** Instagram + YouTube auto-reply کار می‌کند.

### فاز 6 — سخت‌سازی (Hardening)

1. Rate limiter (in-memory + DB counter).
2. Retry با backoff در adapter ها.
3. Dead-letter handling در Job.
4. Advisory lock در cron.
5. حذف پیام‌های قدیمی (cleanup job).
6. dry-run mode.
7. لاگ ساختاریافته + `/api/health`.

### فاز 7 — استقرار + مستندات

1. Deploy به Vercel.
2. README با راهنمای env و راه‌اندازی.
3. Sentry اختیاری.

### پیش‌فرض‌های تصمیم‌گیری (برای اجرای بدون پرسش)

- Auth: credentials اول؛ OAuth برای پلتفرم‌ها.
- dry-run: پیش‌فرض فعال در ابتدا.
- Rate limit: 10 پاسخ/ساعت/اکانت (قابل تغییر در settings).
- حذف پیام: 90 روز.
- Cron: هر 5 دقیقه.
- AI fallback: rotating default.
- Test platform: Telegram اول.

### فایل‌های کلیدی (خلاصه)

- `lib/db/schema.ts` — مدل داده
- `lib/platforms/types.ts` — رابط adapter
- `lib/platforms/*.ts` — پیاده‌سازی‌ها
- `lib/responses/*.ts` — موتور پاسخ
- `lib/ai/*.ts` — هوش مصنوعی
- `lib/crypto/*.ts` — رمزنگاری
- `app/api/*` — endpoints
- `app/(dashboard)/*` — UI


---

## 17.2 بررسی پروژه‌های معرفی‌شده توسط کاربر (نتایج جستجو)

بررسی با obscura (مرورگر stealth) روی GitHub انجام شد.

### نتایج

| پروژه | stack | قابلیت‌ها | مجوز | ستاره | تصمیم |
|---|---|---|---|---|---|
| **nudgra-oss** (MaikoCode) | TanStack Start + Hono + Drizzle + Postgres + pg-boss | ManyChat alternative: comment auto-reply, story-reply funnels, DM با tracked link buttons | MIT | ~ (19 commit) | **کاندیدای اصلی** |
| **FewChat** (jasonc00person) | Cloudflare Workers + D1 + TS | comment-to-DM, story replies, flow builder, inbox, metrics | MIT | 453 | **کاندیدای اصلی** |
| **Open-Dispatch** (Matthew-Selvam) | Python/FastAPI | dispatch به ۱۰ پلتفرم (X, IG, Threads, LinkedIn, Telegram, YT Shorts, TikTok, Discord, FB, Bluesky) | MIT | — | الگوی adapter |
| **OpenPost** (getopenpost) | نامشخص | زمان‌بندی و پیگیری پست‌های اجتماعی (نه DM) | — | — | نامرتبط (فقط scheduling) |
| **OpenPost** (clawnify) | Preact + Hono + D1 (Cloudflare) | scheduler (Buffer alternative) | — | — | نامرتبط |
| **Hermes Social** | — | در جستجوی GitHub بیشتر مربوط به "Hermes AI agent" (skills/plugins) بود، نه DM bot | — | — | نامرتبط/نامشخص |

### تحلیل

- **nudgra-oss** نزدیک‌ترین به پشته ما است: Drizzle + Postgres + Hono. می‌توان schema، job queue (pg-boss) و UI الگوها را اقتباس کرد. اما TanStack Start است (نه Next.js).
- **FewChat** بهترین مرجع برای Instagram Graph API (comment-to-DM, story replies, flow builder) است. اما روی Cloudflare Workers/D1 است (نه Vercel/Neon).
- **Open-Dispatch** بهترین مرجع برای multi-platform adapters (۱۰ پلتفرم) است، اما Python است.

### تصمیم به‌روزشده

1. **هسته: Next.js + Vercel + Neon** (تصمیم قبلی پابرجا).
2. **اقتباس گزینشی از nudgra-oss:** schema (Drizzle+Postgres)، pg-boss pattern (اقتباس به serverless cron)، comment/story automation logic، UI patterns (TanStack → Next.js).
3. **اقتباس گزینشی از FewChat:** Instagram Graph API adapter (comment-to-DM, story replies), flow builder concept.
4. **اقتباس گزینشی از Open-Dispatch:** multi-platform adapter patterns (TS port).
5. **Hermes Social / OpenPost (scheduler):** کنار گذاشته می‌شوند (نامرتبط با DM automation).

### نکته مهم درباره nudgra-oss vs FewChat

- nudgra-oss از **pg-boss** (worker process) استفاده می‌کند که روی Vercel serverless اجرا نمی‌شود. در پروژه ما از **Vercel Cron + Job table** استفاده می‌کنیم (سازگار با serverless) و الگوی job را از nudgra اقتباس می‌کنیم.
- FewChat روی Cloudflare Workers است ($5/ماه). کد Instagram آن را به Node/Next.js port می‌کنیم.

### اولویت فازها (به‌روزشده)

1. فاز 0 — Bootstrap (Next.js + Drizzle + Neon + NextAuth) — بدون تغییر.
2. فاز 1 — Schema اقتباس از nudgra-oss + accounts.
3. فاز 2 — Instagram adapter اقتباس از FewChat (comment-to-DM, story replies).
4. فاز 3 — Response engine + AI (nudgra ندارد؛ ما اضافه می‌کنیم).
5. فاز 4 — Telegram (proof-of-concept) + multi-account.
6. فاز 5 — YouTube + سایر پلتفرم‌ها (adapter از Open-Dispatch patterns).
7. فاز 6 — Hardening.
8. فاز 7 — Deploy.


---

## 20. تصمیمات نهایی (Resolved Decisions)

همهٔ موارد باز حل شدند. هیچ تصمیم بازی باقی نمانده است. هدف: راه‌اندازی رایگان بدون ضرر.

1. **محدودیت‌های هر پلن (feature gating):** 3 پلن:
   - **Starter (رایگان/آزمایشی):** 1 اکانت، 300 پیام/ماه، AI خاموش، فقط Telegram.
   - **Pro (ماهانه):** 10 اکانت، 5000 پیام/ماه، AI فعال با سقف 100k token/ماه، همهٔ پلتفرم‌ها.
   - **Business (سالانه):** 50 اکانت، نامحدود پیام، AI با سقف 1M token/ماه + priority support.
2. **هزینه AI:** پلتفرم کلید مرکزی نگه می‌دارد و هزینه را از کاربر می‌گیرد (AI یک منبع درآمد است). سقف token per plan (hard stop). گزینهٔ BYOK: کاربر می‌تواند کلید خود را وارد کند (بدون سقف platform، بدون درآمد AI برای ما). به این ترتیب operator هرگز هزینهٔ AI را نمی‌پردازد.
3. **تأیید رسید:** دستی توسط ادمین. Auto-expire بعد از ۴۸ ساعت.
4. **خرید اکانت:** بله. ادمین تأمین می‌کند، فروش через همان جریان پرداخت.
5. **سیاست بازگشت وجه:** بدون بازگشت (در ToS ذکر شود).
6. **میزبانی فایل رسید:** Cloudinary (ردیف رایگان، آپلود signed).
7. **مدت پلن:** ماهانه، ۳ ماهه (۵٪ تخفیف)، ۶ ماهه (۱۰٪)، سالانه (۲۰٪).
8. **پرداخت:** یک پلن = یک پرداخت. Idempotent.
9. **اطلاع‌رسانی رد:** داشبورد + Telegram bot (رایگان) + ایمیل فقط اگر دامنه موجود باشد.
10. **چرخش کارت:** round-robin بر اساس usedToday صعودی، skip کارت‌های پر، reset بر اساس تاریخ DB (نه cron).

### 20.1 حفاظت از ضرر (No-Loss Guardrails)
- **میزبانی:** Cloudflare Pages + D1 + R2 + Cron (همهٔ ردیف رایگان، استفادهٔ تجاری مجاز). Vercel Hobby فقط برای توسعهٔ شخصی.
- **AI:** سقف token per plan، hard stop، BYOK اختیاری. Operator هرگز هزینهٔ AI نمی‌پردازد.
- **پیام:** سقف ماهانه per plan، rate limit 10/ساعت/اکانت. Auto-reply متوقف می‌شود وقتی سقف رسید.
- **پرداخت:** کارت‌به‌کارت (بدون gateway fee)، تأیید دستی، بدون refund.
- **Free trial:** ۷ روزه، محدود (۱ اکانت، بدون AI) برای جلوگیری از abuse.
- **Anti-abuse:** rate limit ثبت‌نام/پرداخت per IP.
- **Domain/Email:** اختیاری. پیش‌فرض: بدون دامنه، اعلان‌ها через Telegram bot + in-app. ایمیل فقط اگر دامنه خریده شود (هزینهٔ کاربر).
- **Storage:** R2 free 10GB برای رسیدها (حجم کم).
- **DB:** D1 free 5GB.
- **هیچ هزینهٔ ثابتی برای operator وجود ندارد** (به جز دامنهٔ اختیاری).

---

## 21. مدل SaaS: ثبت‌نام، پلن‌ها، اشتراک

### 21.1 ثبت‌نام (Registration)
- ثبت‌نام با ایمیل + رمز (credentials) — پیش‌فرض.
- اختیاری: OAuth (Google) برای سهولت.
- پس از ثبت‌نام، کاربر به صفحه انتخاب پلن هدایت می‌شود.
- تأیید ایمیل (اختیاری در فاز اول؛ پیش‌فرض: خاموش برای سادگی).

### 21.2 پلن‌ها (Plans)
- جدول `Plan` با: نام، قیمت، ارز، مدت (روز)، حداکثر اکانت، حداکثر پیام/ماه، AI فعال؟، پلتفرم‌های مجاز.
- پلن‌های پیش‌فرض پیشنهادی:
  - **Starter:** ماهانه، 2 اکانت، 500 پیام، AI خاموش
  - **Pro:** ماهانه، 10 اکانت، 5000 پیام، AI فعال
  - **Business:** سالانه، 50 اکانت، نامحدود، AI فعال + priority support
- ادمین می‌تواند پلن ایجاد/ویرایش/غیرفعال کند.

### 21.3 اشتراک (Subscription)
- هر کاربر یک اشتراک فعال دارد.
- با پایان مدت، اشتراک منقضی می‌شود و دسترسی به پاسخ‌دهی متوقف می‌گردد (داشبورد همچنان قابل مشاهده).
- یادآوری: 7 روز قبل از انقضا، اعلان در داشبورد.
- تمدید: کاربر پرداخت جدید می‌کند → اشتراک جدید.

### 21.4 محدودیت اعمال (Enforcement)
- Middleware/API: قبل از هر عملیات پاسخ‌دهی، اشتراک فعال و زیر سقف پیام بررسی می‌شود.
- در صورت عبور از سقف: پاسخ‌دهی متوقف، پیام "سقف ماهانه رسید" به کاربر.

---

## 22. پرداخت کارت‌به‌کارت (Card-to-Card Payment)

### 22.1 جریان پرداخت
1. کاربر پلن را انتخاب می‌کند.
2. سیستم یک کارت از لیست کارت‌های فعال ادمین انتخاب می‌کند (چرخشی + زیر سقف روزانه).
3. مبلغ = قیمت پلن + کد 3 رقمی یکتا (مثلاً 120000 + 047 = 120047 تومان).
4. کاربر مبلغ را به کارت واریز می‌کند و رسید (شماره پیگیری یا تصویر) را آپلود می‌کند.
5. پرداخت در وضعیت `pending` ذخیره می‌شود.
6. ادمین در پنل، پرداخت‌ها را می‌بیند، رسید را بررسی می‌کند.
7. ادمین تأیید → اشتراک فعال می‌شود.
8. ادمین رد + دلیل → کاربر دلیل را می‌بیند و می‌تواند مجدداً پرداخت کند (رسید جدید).

### 22.2 کارت‌های ادمین (AdminCard)
- ادمین می‌تواند چند کارت اضافه کند.
- هر کارت: شماره کارت، نام دارنده، نام بانک، سقف روزانه، مبلغ استفاده‌شده امروز، زمان ریست (00:00).
- چرخش: کارت با کمترین استفاده امروز و زیر سقف انتخاب می‌شود؛ اگر همه پر شدند → پیام "در حال حاضر امکان پرداخت نیست، بعداً تلاش کنید".
- سقف روزانه به‌صورت خودکار در نیمه‌شب ریست می‌شود (cron).
- شماره کارت به‌صورت partially masked نمایش داده می‌شود (****1234) برای امنیت؛ کامل فقط به کاربر پرداخت‌کننده نمایش داده می‌شود.

### 22.3 کد 3 رقمی یکتا (Unique Code)
- برای هر پرداخت، یک کد 3 رقمی (000-999) تولید می‌شود.
- این کد به مبلغ اضافه می‌شود تا هر پرداخت مبلغ متفاوتی داشته باشد.
- ادمین با دیدن مبلغ واریزی در بانک، پرداخت را با رکورد تطبیق می‌دهد.
- کد فقط یک بار استفاده می‌شود (یکتا در پرداخت‌های pending).

### 22.4 آپلود رسید
- کاربر شماره پیگیری (اختیاری) و/یا تصویر رسید را آپلود می‌کند.
- تصویر در Cloudinary (free tier) ذخیره می‌شود.
- URL در رکورد Payment ذخیره می‌شود.

### 22.5 رد پرداخت (Rejection)
- ادمین دلیل رد را می‌نویسد (متن آزاد).
- کاربر دلیل را در داشبورد می‌بیند + (اختیاری) ایمیل.
- کاربر می‌تواند رسید جدید آپلود کند → پرداخت جدید (یا همان رکورد به pending برمی‌گردد — تصمیم: رکورد جدید برای حفظ تاریخچه).

---

## 23. پنل ادمین (Admin Panel)

### 23.1 دسترسی
- کاربران با `role = admin` به `/admin/*` دسترسی دارند.
- Middleware محافظت.

### 23.2 صفحات ادمین
- `/admin/dashboard`: آمار کلی (کاربران، اشتراک‌ها، پرداخت‌ها، درآمد).
- `/admin/users`: لیست کاربران، مشاهده/مسدود/حذف.
- `/admin/payments`: لیست پرداخت‌های pending/approved/rejected؛ تأیید/رد با دلیل.
- `/admin/cards`: مدیریت کارت‌ها (افزودن/ویرایش/غیرفعال/سقف).
- `/admin/plans`: مدیریت پلن‌ها.
- `/admin/store`: مدیریت اکانت‌های فروشی.
- `/admin/settings`: تنظیمات کلی (متن‌های اعلان، و غیره).

### 23.3 اعلان به ادمین
- پرداخت جدید → اعلان در داشبورد ادمین (badge count).
- اختیاری: ایمیل به ادمین.

---

## 24. خرید اکانت (Account Store / Marketplace)

### 24.1 مفهوم
- ادمین اکانت‌های شبکه‌های اجتماعی (مثلاً Instagram Business) را تأمین می‌کند و در فروشگاه می‌گذارد.
- کاربر می‌تواند اکانت بخرد و به داشبورد خود اضافه کند (اعتبارنامه به کاربر منتقل می‌شود).
- پرداخت از طریق همان سیستم کارت‌به‌کارت.

### 24.2 جریان خرید اکانت
1. کاربر در `/store` اکانت‌های موجود را می‌بیند (پلتفرم، نام نمایشی، قیمت).
2. انتخاب → پرداخت (کارت‌به‌کارت با کد 3 رقمی).
3. ادمین تأیید → اکانت به کاربر منتقل می‌شود (credentialsEnc به userId کاربر تغییر می‌کند، یا یک Account جدید برای کاربر ساخته می‌شود).
4. کاربر در داشبورد خود اکانت را می‌بیند و مدیریت می‌کند.

### 24.3 امنیت
- اعتبارنامه فقط پس از تأیید پرداخت منتقل می‌شود.
- اکانت‌های فروخته‌شده از فروشگاه حذف می‌شوند (status = sold).

---

## 25. ارزیابی سختی و نتیجه نهایی

### 25.1 سختی (Difficulty)
- **فاز 0-3 (هسته + AI + پاسخ):** متوسط. Next.js + Drizzle + Neon آشنا و مستندات خوب.
- **فاز 4-5 (پلتفرم‌ها):** متوسط-سخت. OAuth و webhook های Meta پیچیده‌اند؛ Instagram App Review زمان‌بر.
- **فاز SaaS (پلن/اشتراک/پرداخت/ادمین):** متوسط. کارت‌به‌کارت دستی است (بدون payment gateway) → ساده‌تر از Stripe، اما نیاز به UI ادمین.
- **فاز Store (خرید اکانت):** آسان-متوسط. روی زیرساخت پرداخت سوار می‌شود.
- **جمع:** پروژه متوسط تا نسبتاً بزرگ. تخمین: 8-12 فاز، هر فاز 1-3 روز کاری (با AI assistant). تنهایی: 4-8 هفته.

### 25.2 نتیجه نهایی (Final Product)
- یک اپلیکیشن وب (SaaS) که کاربران در آن ثبت‌نام می‌کنند، پلن می‌خرند (کارت‌به‌کارت)، اکانت‌های شبکه‌های اجتماعی خود را متصل می‌کنند، و پاسخ خودکار (DM + کامنت) با AI و/یا پاسخ پیش‌فرض/چرخشی دریافت می‌کنند.
- پنل ادمین برای مدیریت کاربران، پرداخت‌ها، کارت‌ها، پلن‌ها، و فروشگاه اکانت.
- میزبانی رایگان (Vercel + Neon + Cloudinary).
- قابل فروش به کاربران نهایی (B2C) یا به آژانس‌ها (B2B white-label اختیاری).

### 25.3 آیا می‌توان به بقیه فروخت؟
- **بله.** این یک SaaS کامل است. کاربران ثبت‌نام می‌کنند، پلن می‌خرند، از سرویس استفاده می‌کنند.
- **مزیت:** پرداخت کارت‌به‌کارت برای بازار ایران مناسب است (بدون نیاز به payment gateway خارجی).
- **چالش‌ها:**
  - پشتیبانی کاربران (support) — نیاز به کانال (Telegram/ایمیل).
  - Instagram App Review برای production (بدون آن، فقط کاربران تست).
  - محدودیت‌های Vercel/Neon free tier برای مقیاس (پس از رشد، نیاز به ارتقا).
  - امنیت: رمزنگاری توکن‌ها، حفاظت از داده‌های کاربر.
- **پیشنهاد:** شروع با چند کاربر تست (beta)، سپس عمومی.

---

## 26. چیزهای فراموش‌شده + پیشنهادات

### 26.1 چیزهایی که ممکن است فراموش شده باشند
- **احراز هویت دو مرحله‌ای (2FA)** برای حساب‌های کاربری (اختیاری، پیشنهاد برای ادمین).
- **لاگ فعالیت کاربر** (audit log) برای امنیت.
- **اعلان (notification)** به کاربر درباره پرداخت/رد/انقضا (ایمیل یا درون‌اپ).
- **صفحه وضعیت سرویس** (status page) برای کاربران.
- **پشتیبان‌گیری (backup)** از DB به‌صورت دوره‌ای (Neon backup محدود در free tier).
- **GDPR/حذف داده:** کاربر بتواند داده‌های خود را حذف کند.
- **محدودیت IP / anti-abuse** برای ثبت‌نام و پرداخت.
- **صفحه شرایط استفاده و حریم خصوصی** (Terms/Privacy) — لازم برای production.
- **favicon, SEO, Open Graph** برای صفحه فرود (landing page).
- **صفحه فرود (Landing Page)** برای معرفی و فروش.
- **سیستم تیکت/پشتیبانی** (اختیاری).

### 26.2 پیشنهادات برای برنامه
- **صفحه فرود (Landing Page)** با قیمت‌ها و ویژگی‌ها — برای فروش ضروری.
- **پنل ادمین ساده اما کامل** — اولویت بالا.
- **حالت dry-run** برای تست بدون ارسال واقعی — حفظ شود.
- **Telegram به‌عنوان اولین پلتفرم** برای تست — حفظ شود.
- **استفاده از nudgra-oss schema** برای صرفه‌جویی در زمان — حفظ شود.
- **FewChat برای Instagram adapter** — حفظ شود.
- **Cloudinary برای رسید** — free tier کافی.
- **Resend (free tier) برای ایمیل** — اعلان‌ها.
- **پیشنهاد: اضافه کردن "کد تخفیف" (discount code)** برای پلن‌ها — اختیاری.
- **پیشنهاد: "دوره آزمایشی رایگان" (free trial)** 7 روزه — برای جذب کاربر.
- **پیشنهاد: "معرفی دوستان" (referral)** — اختیاری برای رشد.

### 26.3 ترتیب پیشنهادی فازها (به‌روزشده با SaaS)
1. فاز 0 — Bootstrap (Next.js + Drizzle + Neon + NextAuth) + ثبت‌نام
2. فاز 1 — Schema کامل (شامل Plan, Subscription, Payment, AdminCard, StoreAccount)
3. فاز 2 — پنل ادمین (کاربران، پلن‌ها، کارت‌ها)
4. فاز 3 — پرداخت کارت‌به‌کارت (انتخاب کارت، کد 3 رقمی، آپلود رسید، تأیید/رد)
5. فاز 4 — پاسخ‌دهی هسته (Response engine + AI)
6. فاز 5 — Telegram (proof-of-concept)
7. فاز 6 — Instagram (FewChat adapter) + YouTube
8. فاز 7 — فروشگاه اکانت (Store)
9. فاز 8 — سخت‌سازی + صفحه فرود + استقرار

---

## 27. بررسی نقاط تریک و نقص‌ها (Review of Gaps & Tricky Points)

### 27.1 میزبانی و زیرساخت
1. **Vercel Hobby cron فقط روزانه است** → نظرسنجی ۵ دقیقه‌ای با cron-job.org (رایگان) یا GitHub Actions. Vercel cron فقط برای cleanup/reset روزانه.
2. **Vercel Hobby برای استفادهٔ شخصی است** → فروش SaaS روی آن ممکن است ناقض شرایط باشد. گزینه: Cloudflare Pages (ردیف رایگان، استفادهٔ تجاری مجاز) یا Vercel Pro.
3. **Vercel Hobby timeout 10s** → توابع باید سریع باشند؛ پردازش یک اکانت در هر اجرا.
4. **Neon cold start** → اولین درخواست کند؛ از @neondatabase/serverless استفاده کنید.
5. **Neon HTTP driver از transaction/advisory lock پشتیبانی نمی‌کند** → برای قفل/transaction از Pool (WebSocket) استفاده کنید یا SELECT ... FOR UPDATE SKIP LOCKED.
6. **Rate limiter در حافظه روی serverless کار نمی‌کند** → فقط شمارندهٔ DB (جدول RateLimit با windowStart).

### 27.2 پرداخت کارت‌به‌کارت
7. **کد ۳ رقمی فقط ۱۰۰۰ ترکیب دارد** → فقط در پرداخت‌های pending یکتا باشد؛ پرداخت‌های pending بعد از ۴۸ ساعت منقضی شوند تا کد آزاد شود.
8. **انتخاب کارت race condition** → transaction + SELECT FOR UPDATE یا advisory lock.
9. **شماره کارت باید رمزنگاری شود** (AES-256-GCM) و در UI mask شود (****1234).
10. **سقف روزانه باید بر اساس تاریخ DB reset شود** (نه cron) تا وابسته به cron نباشد.
11. **پرداخت تکراری (double-click)** → disable دکمه در فرانت + بررسی pending payment موجود در بک.
12. **رد پرداخت: شمارهٔ پیگیری تکراری** → admin بررسی کند که رسید قبلاً استفاده نشده باشد.
13. **تأیید پرداخت باید idempotent باشد** → transaction تا دو بار فعال نشود.
14. **آپلود رسید: اعتبارسنجی نوع/حجم** (فقط تصویر، حداکثر ۵MB) + آپلود signed به Cloudinary.
15. **پرداخت pending بدون اقدام** → auto-expire بعد از ۴۸ ساعت + اعلان به کاربر.

### 27.3 پلتفرم‌ها
16. **Instagram: پنجرهٔ ۲۴ ساعتهٔ پیام** → فقط در ۲۴ ساعت پس از آخرین پیام کاربر پاسخ دهید؛ در غیر این صورت skip.
17. **Instagram: App Review لازم است** → بدون آن فقط کاربران تست؛ برای فروش به عموم ضروری است (زمان‌بر).
18. **Instagram: webhook برای کل اپ است** → routing بر اساس page/account ID.
19. **YouTube: quota پروژه است، نه per-user** → ۱۰۰۰۰ واحد/روز برای همهٔ کاربران مشترک؛ SaaS multi-tenant محدودیت جدی. راه: درخواست افزایش quota از Google (رایگان، فرم) یا کاربران کلید خود را بدهند (پیچیده).
20. **YouTube: DM وجود ندارد** → فقط کامنت/پاسخ.
21. **Telegram: webhook per bot** → URL با secret token per account.
22. **Token refresh** → adapter باید refresh token را مدیریت کند و در صورت شکست account را needs_reauth کند.
23. **OAuth state parameter** → محافظت CSRF در جریان OAuth.

### 27.4 امنیت
24. **IDOR: هر query باید userId فیلتر داشته باشد** → helper requireOwnership.
25. **Admin routes باید role=admin بررسی کنند** → middleware.
26. **Privilege escalation: کاربر نباید role خود را تغییر دهد** → PATCH user فقط توسط admin.
27. **ENCRYPTION_KEY backup** → اگر گم شود، همهٔ توکن‌ها غیرقابل بازیابی. مستندسازی و backup امن.
28. **Prompt injection در DM** → system prompt سختگیرانه، فیلتر خروجی AI، هرگز secret در پرامپت.
29. **Resend: ارسال به ایمیل‌های دلخواه نیاز به دامنهٔ تأییدشده دارد** → دامنهٔ خود را verify کنید (رایگان با دامنه).
30. **Cloudinary upload باید signed باشد** → از server route.

### 27.5 SaaS و کسب‌وکار
31. **Instagram automation ممکن است ToS Meta را نقض کند** → disclaimer + رعایت 24h window + عدم spam.
32. **فروش اکانت‌های شبکهٔ اجتماعی ممکن است ToS پلتفرم را نقض کند** → disclaimer + ریسک.
33. **Vercel Hobby برای استفادهٔ شخصی است** → برای فروش، Cloudflare یا Vercel Pro.
34. **پشتیبانی کاربران** → کانال Telegram/ایمیل ضروری.
35. **پلن upgrade/downgrade policy** → جدید از تاریخ پرداخت شروع می‌شود یا تمدید؟ تصمیم: پرداخت جدید → اشتراک جدید از همان روز (ساده).
36. **Free trial 7 روزه** → subscription با status=trial، بدون پرداخت.
37. **First admin bootstrap** → env ADMIN_EMAIL، در ثبت‌نام اگر ایمیل مطابقت داشت role=admin.
38. **Forgot password flow** → لینک ایمیل با token.
39. **Session revocation** → tokenVersion در User، بررسی در routes محافظت‌شده.
40. **Monthly usage counter** → جدول Usage با periodStart/periodEnd.
41. **Account status: active/error/needs_reauth** → برای نمایش در داشبورد.
42. **Notification table** → اعلان درون‌اپ + ایمیل اختیاری.
43. **GDPR deletion** → حذف cascade همهٔ داده‌های کاربر.
44. **Terms/Privacy pages** → لازم برای production.
45. **Landing page** → ضروری برای فروش.

### 27.6 پیشنهادات اضافی پذیرفته‌شده (از بخش ۲۶)
همهٔ پیشنهادات بخش ۲۶.۱ و ۲۶.۲ پذیرفته شدند: 2FA برای ادمین، audit log، notification، status page، backup، GDPR، anti-abuse، Terms/Privacy، favicon/SEO/OG، landing page، تیکت پشتیبانی، discount code، free trial، referral، Cloudinary، Resend.
 
---
 
## 28. UI/UX و کامپوننت‌های آماده (Design & Components)
 
### 28.1 کتابخانهٔ پایه
- **shadcn/ui** (Radix + Tailwind) — Button, Input, Dialog, Table, Form, Toast, Dropdown, Tabs, Card, Badge, Avatar, Sheet, Command, Popover, Calendar, Select, Checkbox, Switch, Textarea, Label, Separator, Skeleton, Alert, Progress, Tooltip, Accordion.
- **lucide-react** — آیکون‌ها.
- **sonner** — toast notifications.
- **next-themes** — تم تاریک/روشن (پیش‌فرض: روشن + تاریک).
- **tailwindcss-animate** — انیمیشن‌ها.
 
### 28.2 کامپوننت‌های تکمیلی (Open-Source)
- **Tremor** (MIT) — نمودارها و کارت‌های داشبورد (AreaChart, BarChart, DonutChart, KpiCard).
- **Recharts** (MIT) — نمودارهای سفارشی (fallback).
- **@tanstack/react-table** (MIT) — جداول با sort/filter/pagination.
- **@tanstack/react-query** (MIT) — data fetching + cache + optimistic updates.
- **react-hook-form + zod** — فرم‌ها با اعتبارسنجی تایپ‌امن.
- **react-dropzone** (MIT) — آپلود رسید (drag & drop).
- **cmdk** (MIT) — پالت فرمان.
- **vaul** (MIT) — drawer برای موبایل.
- **embla-carousel** (MIT) — کاروسل (landing page).
- **nuqs** (MIT) — state در URL (فیلترها).
- **zustand** (MIT) — state سبک (اختیاری).
- **next-intl** (MIT) — i18n (فارسی/انگلیسی).
- **react-email** (MIT) — قالب ایمیل (اگر دامنه موجود باشد).
 
### 28.3 فونت و RTL
- **فونت فارسی:** Vazirmatn (رایگان، Google Fonts).
- **RTL:** logical properties در Tailwind (ms-, me-, ps-, pe-) + dir="rtl".
- **فونت انگلیسی:** Inter (پیش‌فرض shadcn).
 
### 28.4 صفحات (Page Inventory)
 
عمومی (Public):
- / — Landing page (Hero, Features, Pricing, FAQ, CTA).
- /login — ورود.
- /register — ثبت‌نام.
- /pricing — قیمت‌ها.
- /terms — شرایط استفاده.
- /privacy — حریم خصوصی.
 
داشبورد (Protected):
- /dashboard — خلاصه (آمار، وضعیت اکانت‌ها، اشتراک).
- /dashboard/accounts — لیست + افزودن + حذف اکانت.
- /dashboard/accounts/[id] — جزئیات اکانت، تنظیمات، dry-run.
- /dashboard/inbox — پیام‌ها و کامنت‌ها (فیلتر، جستجو، پاسخ دستی).
- /dashboard/responses — پاسخ پیش‌فرض + گروه چرخشی.
- /dashboard/settings — کلید AI، پرامپت سیستم، تنظیمات.
- /dashboard/subscription — وضعیت اشتراک، ارتقا، تاریخچهٔ پرداخت.
- /dashboard/store — فروشگاه اکانت‌ها.
- /dashboard/notifications — اعلان‌ها.
 
پرداخت:
- /dashboard/subscription/checkout — انتخاب پلن، نمایش کارت، کد ۳ رقمی، آپلود رسید.
- /dashboard/subscription/payment/[id] — وضعیت پرداخت + دلیل رد.
 
ادمین (Protected, role=admin):
- /admin — داشبورد آمار.
- /admin/users — کاربران.
- /admin/payments — پرداخت‌ها (تأیید/رد).
- /admin/cards — کارت‌ها.
- /admin/plans — پلن‌ها.
- /admin/store — اکانت‌های فروشی.
- /admin/settings — تنظیمات کلی.
 
### 28.5 حالت‌های UI (States)
- Loading: Skeleton برای هر صفحه.
- Empty: Empty state با آیکون + متن + CTA.
- Error: Alert با پیام واضح + دکمهٔ retry.
- Success: Toast (sonner).
- Optimistic updates: برای toggle فعال/غیرفعال، حذف.
 
### 28.6 Responsive
- Mobile-first. Breakpoints: sm (640), md (768), lg (1024), xl (1280).
- Sidebar به drawer در موبایل (vaul).
- جداول به card list در موبایل.
 
### 28.7 Accessibility
- کیبورد navigation (Tab, Enter, Esc).
- ARIA labels برای آیکون‌ها.
- Focus visible (shadcn default).
- Color contrast WCAG AA.
- Screen reader friendly.
 
### 28.8 Performance
- Server Components به‌صورت پیش‌فرض (Next.js App Router).
- Client Components فقط برای interactivity.
- Image optimization (next/image).
- Font optimization (next/font).
- Code splitting خودکار.
- Prefetch links.
- React Query cache برای data fetching.
 
### 28.9 Open-Source Templates (برای صرفه‌جویی)
- shadcn/ui blocks (free): dashboard layouts, login forms, pricing tables.
- Tremor templates (free): dashboard examples.
- next-saas-starter (ixartz) — الگوی SaaS (MIT).
- precedent (steven-tey) — Next.js SaaS template (MIT).
- taxonomy (shadcn) — Next.js 13 app example (MIT).
- اقتباس گزینشی برای layout و patterns، نه fork کامل.
 
---
 
## 29. موارد کمبود و پیشنهادات تکمیلی (Missing Items & Suggestions)
 
### 29.1 عملکردی (Functional)
- **جستجو در inbox** (full-text روی content/sender).
- **فیلتر پیام‌ها** (پلتفرم، نوع، وضعیت، تاریخ).
- **پاسخ دستی** از داشبورد (override خودکار).
- **پاسخ تأخیری** (schedule reply).
- **قالب پاسخ** با متغیرها ({name}, {username}).
- **Blacklist/Whitelist** کاربران (پاسخ نده به X).
- **Hours of operation** (فقط در ساعات کاری پاسخ بده).
- **Auto-translate** پاسخ (اختیاری).
- **Export داده** (CSV/JSON) برای کاربر.
- **Bulk actions** (حذف/پاسخ گروهی).
- **Account health check** (بررسی دوره‌ای validity توکن).
- **Graceful degradation** (اگر API پلتفرم down بود، retry بعداً).
- **Maintenance mode** (صفحهٔ "در حال بروزرسانی").
- **Feature flags** (فعال/غیرفعال قابلیت‌ها بدون deploy).
- **Onboarding wizard** (اتصال اولین اکانت گام به گام).
- **Help/Docs in-app** (tooltip + صفحهٔ راهنما).
- **Usage dashboard** (پیام‌ها، AI token، سقف ماهانه).
- **Rate limit display** ("X پاسخ باقی‌مانده این ماه").
 
### 29.2 فنی (Technical)
- **Testing:** Vitest (unit) + Playwright (e2e اختیاری). تست منطق چرخش و decision engine.
- **CI/CD:** GitHub Actions (lint + typecheck + build + test).
- **Lint/Format:** ESLint + Prettier + husky (pre-commit).
- **Error boundaries:** React error boundaries در layout.
- **Loading skeletons:** برای هر صفحه.
- **Caching:** React Query + staleTime.
- **DB indexing:** index روی (accountId, receivedAt), (userId, status), (payment.status).
- **DB migrations:** Drizzle generate + migrate در CI.
- **Env validation:** Zod schema برای env vars در startup.
- **Secret rotation:** مستندسازی.
- **Logging:** pino structured با accountId/messageId.
- **Monitoring:** Sentry (ردیف رایگان) برای errors.
- **Performance budget:** Lighthouse score > 90.
- **Bundle size:** تحلیل با @next/bundle-analyzer.
- **Image optimization:** next/image + Cloudinary transformations.
 
### 29.3 امنیت (Security)
- **CSP headers** (Content-Security-Policy).
- **HSTS** (Strict-Transport-Security).
- **X-Frame-Options** (DENY).
- **Rate limit auth endpoints** (login/register).
- **Password complexity** (min 8 chars, letter+number).
- **Session timeout** (30 روز inactive).
- **Concurrent session limit** (اختیاری).
- **2FA برای ادمین** (TOTP).
- **Audit log** (فعالیت کاربران).
 
### 29.4 کسب‌وکار (Business)
- **ToS و Privacy Policy** (لازم برای production).
- **Cookie consent** (اگر کاربران EU).
- **Pricing page** (با مقایسهٔ پلن‌ها).
- **FAQ** (سوالات متداول).
- **Contact/Support** (Telegram channel + email).
- **Changelog** (تغییرات نسخه).
- **Status page** (uptime).
- **Affiliate/Referral** (اختیاری).
- **Discount codes** (اختیاری).
- **Free trial** (7 روزه، محدود).
 
### 29.5 داده (Data)
- **Soft delete** (deletedAt) برای کاربران/اکانت‌ها.
- **Data retention** (90 روز پیام، قابل تنظیم).
- **Anonymization** on delete (GDPR).
- **Backup schedule** (هفتگی pg_dump به R2).
- **Data export** (GDPR right to portability).
 
### 29.6 ادغام (Integrations)
- **Telegram bot** برای اعلان‌ها به کاربر (پرداخت، رد، انقضا).
- **Email** (اختیاری، نیاز به دامنه).
- **Analytics** privacy-friendly (Umami/Plausible self-hosted رایگان).
- **Error tracking** (Sentry free tier).
 
### 29.7 چندزبانه (i18n)
- **فارسی (پیش‌فرض) + انگلیسی.**
- **RTL support** (Tailwind logical properties).
- **Date/number formatting** locale-aware (Intl).
 
### 29.8 پیشنهادات نهایی (Final Suggestions)
- **شروع با Cloudflare** (نه Vercel) برای فروش رایگان.
- **Telegram اول** (ساده‌ترین، کاملاً رایگان، بدون App Review).
- **Instagram بعد** (نیاز به App Review، زمان‌بر).
- **YouTube آخر** (quota محدود).
- **Landing page ضروری** برای فروش (با pricing و FAQ).
- **Free trial 7 روزه** برای جذب.
- **Referral program** برای رشد (اختیاری).
- **Admin seeding** via env ADMIN_EMAIL.
- **Forgot password** via security question یا Telegram (بدون دامنه).
- **Store accounts** با disclaimer (ToS risk).
- **No-loss guardrails** همیشه فعال.
 
---
 
## 30. استراتژی پیاده‌سازی دقیق (Implementation Strategy)
 
### 30.1 اصل: بدون پیاده‌سازی سطحی
- هر فاز باید **کامل و تست‌شده** باشد قبل از رفتن به فاز بعد.
- هر API route باید: اعتبارسنجی (Zod)، احراز هویت، مالکیت (ownership)، خطاسازی، لاگ.
- هر صفحه باید: loading state، empty state، error state، responsive.
- هر فرم باید: اعتبارسنجی client + server، پیام خطای واضح، disable در submit.
- هر mutation باید: optimistic update + rollback در خطا + toast.
 
### 30.2 ترتیب فازها (نهایی)
1. فاز 0 — Bootstrap (Cloudflare + Next.js + Drizzle + D1 + NextAuth) + ثبت‌نام + landing skeleton.
2. فاز 1 — Schema کامل (همهٔ جداول) + migrations + seed admin.
3. فاز 2 — Auth کامل (login/register/forgot/reset/2FA admin) + middleware.
4. فاز 3 — پنل ادمین (users, plans, cards, store, settings) + dashboard.
5. فاز 4 — پرداخت کارت‌به‌کارت (checkout, upload, approve/reject, subscription activation).
6. فاز 5 — هستهٔ پاسخ‌دهی (response engine + AI + rotation + decision).
7. فاز 6 — Telegram (proof-of-concept + webhook + cron).
8. فاز 7 — Instagram (FewChat adapter) + YouTube.
9. فاز 8 — فروشگاه اکانت (store) + transfer.
10. فاز 9 — UI polish (landing, pricing, FAQ, terms, privacy, empty/error states).
11. فاز 10 — سخت‌سازی (rate limit, retry, DLQ, cleanup, health, Sentry).
12. فاز 11 — i18n (فارسی/انگلیسی) + RTL.
13. فاز 12 — تست (unit + e2e) + CI/CD + deploy.
 
### 30.3 Definition of Done (هر فاز)
- کد compile می‌شود (typecheck بدون خطا).
- Build موفق (Cloudflare Pages).
- تست‌های واحد pass.
- Manual test روی dev environment.
- مستندات (README) به‌روز.
- لاگ و error handling کامل.
 
### 30.4 کنترل کیفیت
- Code review قبل از merge (self-review checklist).
- Security review (OWASP top 10) قبل از production.
- Performance audit (Lighthouse) برای landing + dashboard.
- Accessibility audit (axe) برای صفحات اصلی.
 
### 30.5 یادداشت نهایی
- هیچ تصمیم بازی باقی نمانده است.
- همهٔ موارد کمبود در بخش ۲۹ ثبت شدند.
- UI از open-source components (shadcn, Tremor, TanStack) اقتباس می‌شود.
- پیاده‌سازی باید کامل و دقیق باشد، نه سطحی.
- هدف: راه‌اندازی رایگان بدون ضرر، قابل فروش به کاربران.
 
---
 
## 31. مشخصات فنی دقیق (Technical Specifications)
 
### 31.1 Drizzle Schema (SQLite/D1) — lib/db/schema.ts
 
```ts
import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
 
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['user','admin'] }).notNull().default('user'),
  tokenVersion: integer('token_version').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
  deletedAt: integer('deleted_at', { mode: 'timestamp' }),
});
 
export const accounts = sqliteTable('accounts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  platform: text('platform', { enum: ['telegram','instagram','youtube','facebook','twitter','tiktok'] }).notNull(),
  displayName: text('display_name').notNull(),
  credentialsEnc: text('credentials_enc').notNull(), // AES-256-GCM JSON
  status: text('status', { enum: ['active','error','needs_reauth'] }).notNull().default('active'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  settings: text('settings'), // JSON
  dryRun: integer('dry_run', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const messages = sqliteTable('messages', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
  platform: text('platform').notNull(),
  externalId: text('external_id').notNull(),
  sender: text('sender').notNull(),
  senderName: text('sender_name'),
  content: text('content').notNull(),
  type: text('type', { enum: ['dm','comment'] }).notNull(),
  receivedAt: integer('received_at', { mode: 'timestamp' }).notNull(),
  repliedAt: integer('replied_at', { mode: 'timestamp' }),
  replyText: text('reply_text'),
  status: text('status', { enum: ['pending','replied','skipped','failed'] }).notNull().default('pending'),
}, (t) => ({
  uniq: uniqueIndex('messages_account_external').on(t.accountId, t.externalId),
  idxReceived: index('messages_received').on(t.accountId, t.receivedAt),
}));
 
export const responseTemplates = sqliteTable('response_templates', {
  id: text('id').primaryKey(),
  accountId: text('account_id').references(() => accounts.id, { onDelete: 'cascade' }), // null = global default
  platform: text('platform'),
  trigger: text('trigger'), // keyword or null for default
  triggerType: text('trigger_type', { enum: ['exact','contains','default'] }).notNull().default('default'),
  text: text('text').notNull(),
  groupId: text('group_id'),
  priority: integer('priority').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const responseRotationState = sqliteTable('response_rotation_state', {
  id: text('id').primaryKey(),
  groupId: text('group_id').notNull().unique(),
  lastIndex: integer('last_index').notNull().default(-1),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const jobs = sqliteTable('jobs', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  payload: text('payload').notNull(), // JSON
  status: text('status', { enum: ['pending','processing','done','failed'] }).notNull().default('pending'),
  runAt: integer('run_at', { mode: 'timestamp' }).notNull(),
  attempts: integer('attempts').notNull().default(0),
  maxAttempts: integer('max_attempts').notNull().default(3),
  lastError: text('last_error'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const settings = sqliteTable('settings', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  aiProvider: text('ai_provider').notNull().default('openai'),
  aiApiKeyEnc: text('ai_api_key_enc'),
  aiBaseUrl: text('ai_base_url'),
  aiModel: text('ai_model').notNull().default('gpt-4o-mini'),
  aiEnabled: integer('ai_enabled', { mode: 'boolean' }).notNull().default(false),
  aiSystemPrompt: text('ai_system_prompt'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const usage = sqliteTable('usage', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  periodStart: integer('period_start', { mode: 'timestamp' }).notNull(),
  periodEnd: integer('period_end', { mode: 'timestamp' }).notNull(),
  messagesCount: integer('messages_count').notNull().default(0),
  aiTokensUsed: integer('ai_tokens_used').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const plans = sqliteTable('plans', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  price: integer('price').notNull(), // in smallest unit (toman)
  currency: text('currency').notNull().default('IRR'),
  durationDays: integer('duration_days').notNull(),
  maxAccounts: integer('max_accounts').notNull(),
  maxMessagesPerMonth: integer('max_messages_per_month').notNull(), // -1 = unlimited
  maxAiTokensPerMonth: integer('max_ai_tokens_per_month').notNull(), // -1 = unlimited, 0 = no AI
  allowedPlatforms: text('allowed_platforms').notNull(), // JSON array
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const subscriptions = sqliteTable('subscriptions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  planId: text('plan_id').notNull().references(() => plans.id),
  startsAt: integer('starts_at', { mode: 'timestamp' }).notNull(),
  endsAt: integer('ends_at', { mode: 'timestamp' }).notNull(),
  status: text('status', { enum: ['trial','active','expired','cancelled'] }).notNull().default('active'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const adminCards = sqliteTable('admin_cards', {
  id: text('id').primaryKey(),
  cardNumberEnc: text('card_number_enc').notNull(), // AES-256-GCM
  cardHolder: text('card_holder').notNull(),
  bankName: text('bank_name').notNull(),
  dailyLimit: integer('daily_limit').notNull(), // in toman
  usedToday: integer('used_today').notNull().default(0),
  resetDate: text('reset_date').notNull(), // YYYY-MM-DD (Iran tz)
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  rotationOrder: integer('rotation_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const payments = sqliteTable('payments', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  planId: text('plan_id').references(() => plans.id),
  storeAccountId: text('store_account_id').references(() => storeAccounts.id),
  amount: integer('amount').notNull(), // base price
  uniqueCode: integer('unique_code').notNull(), // 0-999
  totalAmount: integer('total_amount').notNull(), // amount + uniqueCode
  cardId: text('card_id').references(() => adminCards.id),
  receiptUrl: text('receipt_url'),
  trackingNumber: text('tracking_number'),
  status: text('status', { enum: ['pending','approved','rejected','expired'] }).notNull().default('pending'),
  rejectionReason: text('rejection_reason'),
  reviewedBy: text('reviewed_by').references(() => users.id),
  reviewedAt: integer('reviewed_at', { mode: 'timestamp' }),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
}, (t) => ({ uniqueCode: uniqueIndex('payments_pending_code').on(t.uniqueCode, t.status) }));
 
export const storeAccounts = sqliteTable('store_accounts', {
  id: text('id').primaryKey(),
  platform: text('platform').notNull(),
  displayName: text('display_name').notNull(),
  credentialsEnc: text('credentials_enc').notNull(),
  price: integer('price').notNull(),
  status: text('status', { enum: ['available','sold','reserved'] }).notNull().default('available'),
  soldToUserId: text('sold_to_user_id').references(() => users.id),
  soldAt: integer('sold_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const purchases = sqliteTable('purchases', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  storeAccountId: text('store_account_id').notNull().references(() => storeAccounts.id),
  paymentId: text('payment_id').notNull().references(() => payments.id),
  status: text('status', { enum: ['pending','completed','failed'] }).notNull().default('pending'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
 
export const rateLimits = sqliteTable('rate_limits', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }),
  windowStart: integer('window_start', { mode: 'timestamp' }).notNull(),
  count: integer('count').notNull().default(0),
});
 
export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.id),
  action: text('action').notNull(),
  entity: text('entity'),
  entityId: text('entity_id'),
  metadata: text('metadata'),
  ip: text('ip'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(unixepoch())`),
});
```
 
### 31.2 PlatformAdapter Interface — lib/platforms/types.ts
 
```ts
export type Platform = 'telegram' | 'instagram' | 'youtube' | 'facebook' | 'twitter' | 'tiktok';
 
export interface IncomingMessage {
  externalId: string;
  sender: string;
  senderName?: string;
  content: string;
  type: 'dm' | 'comment';
  receivedAt: Date;
  meta?: Record<string, unknown>;
}
 
export interface PlatformAdapter {
  platform: Platform;
  fetchNewMessages(account: Account, since: Date): Promise<IncomingMessage[]>;
  sendMessage(account: Account, to: string, text: string): Promise<void>;
  replyComment(account: Account, commentId: string, text: string): Promise<void>;
  verifyWebhook(req: Request): boolean;
  parseWebhook(body: unknown): IncomingMessage[];
  refreshToken(account: Account): Promise<Record<string, unknown>>;
  healthCheck(account: Account): Promise<boolean>;
}
```
 
### 31.3 Decision Engine — lib/responses/decision.ts
 
```ts
// Priority: keyword -> AI -> rotating -> default
export async function decideReply(ctx: {
  account: Account; message: IncomingMessage;
  templates: ResponseTemplate[]; rotationState: Map<string, number>;
  aiEnabled: boolean; aiProvider: AIProvider | null;
  usage: { messagesCount: number; aiTokensUsed: number }; plan: Plan;
}): Promise<{ text: string; source: 'keyword'|'ai'|'rotating'|'default'|'none'; aiTokens?: number }> {
  // 0. Limits
  if (ctx.plan.maxMessagesPerMonth !== -1 && ctx.usage.messagesCount >= ctx.plan.maxMessagesPerMonth)
    return { text: '', source: 'none' };
  if (ctx.account.platform === 'instagram' && ctx.message.type === 'dm') {
    const hours = (Date.now() - ctx.message.receivedAt.getTime()) / 3600000;
    if (hours > 24) return { text: '', source: 'none' };
  }
  // 1. Keyword
  const kw = ctx.templates.filter(t => t.triggerType !== 'default' && t.accountId === ctx.account.id)
    .sort((a,b) => b.priority - a.priority)
    .find(t => matchTrigger(t, ctx.message.content));
  if (kw) return { text: kw.text, source: 'keyword' };
  // 2. AI
  if (ctx.aiEnabled && ctx.aiProvider && ctx.usage.aiTokensUsed < ctx.plan.maxAiTokensPerMonth) {
    try { const r = await ctx.aiProvider.generateReply(ctx.account, ctx.message);
      return { text: r.text, source: 'ai', aiTokens: r.tokens }; }
    catch (e) { log.warn('AI failed', { accountId: ctx.account.id, error: e }); }
  }
  // 3. Rotating
  const grp = ctx.templates.find(t => t.groupId && t.accountId === ctx.account.id);
  if (grp?.groupId) {
    const next = pickNextRotating(grp.groupId, ctx.templates.filter(t => t.groupId === grp.groupId), ctx.rotationState);
    if (next) return { text: next.text, source: 'rotating' };
  }
  // 4. Default
  const def = ctx.templates.find(t => t.triggerType === 'default' && (t.accountId === ctx.account.id || t.accountId === null));
  if (def) return { text: def.text, source: 'default' };
  return { text: '', source: 'none' };
}
```
 
### 31.4 Payment State Machine
 
```
pending --(admin approve)--> approved  (activate subscription / transfer account)
pending --(admin reject + reason)--> rejected  (user sees reason, can resubmit)
pending --(48h timeout)--> expired  (code freed, user notified)
rejected --(user resubmits)--> new pending (new payment record, new code)
```
 
Rules:
- Only one pending payment per (user, plan) at a time.
- Approve is idempotent (transaction; if already approved, no-op).
- Reject requires reason (non-empty).
- Expired payments free their uniqueCode.
- Store account transfer happens only on approved purchase payment.
 
### 31.5 Card Rotation Algorithm — lib/payments/cardRotation.ts
 
```ts
export async function pickCard(db, amount): Promise<AdminCard | null> {
  const today = iranToday(); // YYYY-MM-DD
  // reset usedToday for cards whose resetDate < today
  await db.update(adminCards).set({ usedToday: 0, resetDate: today })
    .where(lt(adminCards.resetDate, today));
  // find active cards with enough remaining limit
  const candidates = await db.select().from(adminCards)
    .where(and(eq(adminCards.isActive, true),
               sql`${adminCards.dailyLimit} - ${adminCards.usedToday} >= ${amount}`))
    .orderBy(asc(adminCards.usedToday), asc(adminCards.rotationOrder));
  if (candidates.length === 0) return null;
  // pick first, increment usedToday (transaction)
  const card = candidates[0];
  await db.update(adminCards).set({ usedToday: card.usedToday + amount })
    .where(eq(adminCards.id, card.id));
  return card;
}
```
 
### 31.6 Cron Task List (Cloudflare Cron Trigger, every 5 min)
 
Endpoint: `/api/cron/poll` (protected by secret header).
 
Tasks (run in order, each wrapped in try/catch):
1. **pollMessages**: for each active account, fetch new messages (polling platforms), store, decide, reply. Process 1 account per invocation to stay under 10s; use a cursor/queue.
2. **processJobs**: run up to 5 pending jobs with runAt <= now.
3. **expirePayments**: mark pending payments older than 48h as expired, free codes, notify users.
4. **expireSubscriptions**: mark subscriptions with endsAt < now as expired, notify users.
5. **resetUsage**: on 1st of month, reset usage counters (or create new period).
6. **cleanupMessages**: delete messages older than 90 days.
7. **healthCheckAccounts**: for each account, verify token; set status=needs_reauth if invalid.
8. **sendNotifications**: process notification queue (Telegram + in-app).
 
Daily-only tasks (separate cron, once per day):
- Backup reminder (log).
- Aggregate daily stats.
 
### 31.7 Env Variables (full list)
 
```
# Cloudflare
CF_ACCOUNT_ID=
CF_D1_DATABASE_ID=
CF_R2_BUCKET=
 
# Auth
NEXTAUTH_SECRET=  # 32 bytes random
NEXTAUTH_URL=     # https://yourdomain.pages.dev
 
# Encryption
ENCRYPTION_KEY=   # 32 bytes hex (AES-256-GCM)
 
# AI (platform central key)
AI_BASE_URL=https://api.openai.com/v1
AI_API_KEY=
AI_MODEL=gpt-4o-mini
 
# Cron
CRON_SECRET=      # secret header for /api/cron/poll
 
# Admin bootstrap
ADMIN_EMAIL=      # first admin
 
# Telegram bot (for notifications)
TELEGRAM_BOT_TOKEN=
TELEGRAM_ADMIN_CHAT_ID=
 
# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
 
# Sentry (optional)
SENTRY_DSN=
```
 
### 31.8 Error Handling Strategy
- **API routes:** try/catch, return JSON { error, code } with appropriate HTTP status. Log with pino (accountId, userId, requestId).
- **Adapters:** throw typed errors (TokenExpired, RateLimited, NetworkError). Caller decides retry.
- **Retry:** exponential backoff (1s, 2s, 4s), max 3 attempts. After max, job status=failed, dead-letter.
- **Global error boundary:** React error boundary in root layout shows friendly error + retry.
- **Webhook:** always return 200 quickly (process async via job). Never block on processing.
- **Idempotency:** all mutations idempotent where possible (externalId unique, payment approve idempotent).
 
### 31.9 Folder Structure (final)
 
```
app/
  (public)/
    page.tsx                 # landing
    pricing/page.tsx
    terms/page.tsx
    privacy/page.tsx
  (auth)/
    login/page.tsx
    register/page.tsx
  (dashboard)/
    layout.tsx
    page.tsx
    accounts/page.tsx
    accounts/[id]/page.tsx
    inbox/page.tsx
    responses/page.tsx
    settings/page.tsx
    subscription/page.tsx
    subscription/checkout/page.tsx
    subscription/payment/[id]/page.tsx
    store/page.tsx
    notifications/page.tsx
  (admin)/
    admin/page.tsx
    admin/users/page.tsx
    admin/payments/page.tsx
    admin/cards/page.tsx
    admin/plans/page.tsx
    admin/store/page.tsx
    admin/settings/page.tsx
  api/
    health/route.ts
    auth/[...nextauth]/route.ts
    accounts/route.ts
    accounts/[id]/route.ts
    messages/route.ts
    responses/route.ts
    settings/ai/route.ts
    subscription/checkout/route.ts
    subscription/payment/[id]/route.ts
    store/route.ts
    store/[id]/buy/route.ts
    admin/users/route.ts
    admin/payments/route.ts
    admin/payments/[id]/approve/route.ts
    admin/payments/[id]/reject/route.ts
    admin/cards/route.ts
    admin/plans/route.ts
    admin/store/route.ts
    webhooks/[platform]/route.ts
    cron/poll/route.ts
    upload/receipt/route.ts
lib/
  db/
    index.ts                 # D1 client
    schema.ts                # Drizzle schema
  platforms/
    types.ts
    telegram.ts
    instagram.ts
    youtube.ts
    ...
  responses/
    rotation.ts
    decision.ts
  ai/
    provider.ts
    index.ts
  crypto/
    index.ts                 # AES-256-GCM (Web Crypto)
  payments/
    cardRotation.ts
    checkout.ts
  auth/
    index.ts                 # NextAuth config
  utils/
    cn.ts
    iranDate.ts
drizzle/
  migrations/
wrangler.toml
```

---

## 32. پیش‌بررسی قبل از پیاده‌سازی (Pre-Implementation Review)

### 32.1 آیا برنامه برای شروع تا پایان کامل است؟
بله، اما با چند ناهماهنگی که باید قبل از کد نوشتن یک‌دست شوند (در 32.2). پس از اصلاح این موارد، فاز 0 قابل شروع است.

### 32.2 ناهماهنگی‌هایی که باید اصلاح شوند (Superseding earlier sections)
1. **میزبانی:** تصمیم نهایی = **Cloudflare Pages + D1 + R2 + Cron** (استفادهٔ تجاری مجاز). هر اشاره به Vercel/Neon در بخش‌های 1، 9، 16، 19، 27.1 superseded است. Vercel/Neon فقط به‌عنوان گزینهٔ توسعهٔ محلی/جایگزین می‌ماند.
2. **Auth:** **Better Auth** (D1 + Drizzle adapter، 2FA built-in) جایگزین NextAuth/Auth.js. مسیر API: `app/api/auth/[...all]/route.ts` (نه `[...nextauth]`).
3. **ORM:** Drizzle با `drizzle-orm/sqlite-core` (D1/SQLite)، نه Postgres.
4. **رمزنگاری:** Web Crypto API (AES-256-GCM) — سازگار با Edge.
5. **Cron:** Cloudflare Cron Triggers (هر 5 دقیقه) + جدول Job در D1. بدون Vercel cron.
6. **Storage رسید:** R2 (یا Cloudinary اختیاری). پیش‌فرض R2 برای no-loss.
7. **ایمیل:** اختیاری (نیاز به دامنه). پیش‌فرض: Telegram bot + in-app.

### 32.3 ماژول Voice-to-Text (tinyasr) — اضافه شود
- **Persian ASR** با tinyasr (Rust/WASM)، مدل `fa.tzf` (35.8 MB)، WER 5.5/1.9 روی FLEURS، Apache 2.0.
- **Client-side** در مرورگر (WASM). روی **همهٔ پلن‌ها**، opt-in، lazy-loaded.
- فایل‌های WASM + مدل در **Cloudflare R2** (با CORS).
- هدرهای **COOP/COEP** برای multi-threading (`Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`).
- **Fallback** به Web Speech API در صورت عدم پشتیبانی WASM.
- بدون هزینهٔ سرور (client-side). جزئیات در فاز 10 (UI polish) یا فاز جداگانه.
- **Prompt برای آیکون mic:** see `docs/image-prompts.md`.

### 32.4 ماژولاریتی (Modularity) — الزامی
- **Adapter Registry (plugin):** `lib/platforms/registry.ts` — هر پلتفرم یک adapter با رابط مشترک `PlatformAdapter`. ثبت/لغو ثبت در runtime.
- **Payment Method Abstraction:** `lib/payments/methods/*` — interface `PaymentMethod` با `initiate`, `verify`, `refund`. کارت‌به‌کارت اولین پیاده‌سازی.
- **Feature Flags per Plan:** `lib/features/flags.ts` — بررسی قابلیت بر اساس پلن (AI, platforms, voice-to-text).
- **Module Boundaries:** هر ماژول `index.ts` (public API) + تست‌های واحد. import فقط از public API.
- **Config-driven:** تنظیمات پلتفرم/پرداخت از DB/env، نه hardcoded.

### 32.5 تست و CI/CD — الزامی (نه اختیاری)
- **Vitest** برای unit (core modules: rotation, decision, cardRotation, payments) — هدف 100% coverage برای core.
- **Playwright** برای e2e (auth, checkout, account connect) — اختیاری اما توصیه.
- **GitHub Actions:** lint + typecheck + build + test بر هر PR.
- **Husky + lint-staged** برای pre-commit.
- **Definition of Done** هر فاز: build موفق روی Cloudflare Pages + typecheck بدون خطا + تست‌های واحد pass.

### 32.6 تصاویر UI
- هر تصویر UI باید prompt در `docs/image-prompts.md` داشته باشد (انجام شد).
- در توسعه از placeholder استفاده شود؛ قبل از release جایگزین شود.
- نام فایل‌ها ثابت بماند.

### 32.7 نام‌گذاری پروژه
- **نام محصول:** AutoDC
- **اسلاگ repo:** autodc
- **پوشه محلی:** autodc (در صورت قفل بودن session، کاربر دستی rename کند).
- قابل تغییر در `lib/brand.ts` (فاز 0).

### 32.8 پیشنهادات اضافی (پذیرفته‌شده)
1. **Health endpoint** `/api/health` با بررسی DB.
2. **Error boundaries** در layout ها.
3. **CSP/HSTS/X-Frame-Options** headers در `next.config` / `_headers`.
4. **Env validation** با Zod در startup.
5. **Soft delete** (deletedAt) برای User/Account.
6. **Audit log** برای ادمین actions.
7. **Feature flags** در DB برای rollout بدون deploy.
8. **Onboarding wizard** برای اتصال اولین اکانت.
9. **Usage dashboard** (پیام‌ها، AI token، سقف ماهانه).
10. **Landing page** با pricing + FAQ + OG image.

### 32.9 ترتیب فازها (نهایی، به‌روزشده)
1. فاز 0 — Bootstrap (Cloudflare + Next.js + Drizzle + D1 + Better Auth) + ثبت‌نام + landing skeleton + brand.
2. فاز 1 — Schema کامل (همهٔ جداول) + migrations + seed admin.
3. فاز 2 — Auth کامل (login/register/forgot/reset/2FA admin) + middleware.
4. فاز 3 — پنل ادمین (users, plans, cards, store, settings) + dashboard.
5. فاز 4 — پرداخت کارت‌به‌کارت (checkout, upload, approve/reject, subscription activation).
6. فاز 5 — هستهٔ پاسخ‌دهی (response engine + AI + rotation + decision).
7. فاز 6 — Telegram (proof-of-concept + webhook + cron).
8. فاز 7 — Instagram (FewChat adapter) + YouTube.
9. فاز 8 — فروشگاه اکانت (store) + transfer.
10. فاز 9 — UI polish (landing, pricing, FAQ, terms, privacy, empty/error states, voice-to-text UI).
11. فاز 10 — سخت‌سازی (rate limit, retry, DLQ, cleanup, health, Sentry, CSP).
12. فاز 11 — i18n (فارسی/انگلیسی) + RTL.
13. فاز 12 — تست (unit + e2e) + CI/CD + deploy.

### 32.10 آمادگی برای شروع
- PLAN.md کامل است (با superseding در 32.2).
- README.md، .env.example، .gitignore، docs/image-prompts.md آماده‌اند.
- مرحلهٔ بعد: فاز 0 (Bootstrap). منتظر تأیید کاربر برای شروع پیاده‌سازی.
---

## 33. بلاگ، SEO و آنالیتیکس (Blog, SEO & Analytics)

### 33.1 بلاگ (Blog)
- مسیر: `/blog` و `/blog/[slug]`.
- محتوا: MDX یا جدول `BlogPost` در D1 (title, slug, content, publishedAt, tags, readingTime, author).
- حداقل 1000 کلمه در هر مقاله.
- کامپوننت‌های قابل استفاده: BlogHero, TableOfContents, Callout, CodeBlock, Image, FAQ, CTA, RelatedPosts.
- Schema.org: Article + FAQPage JSON-LD.
- Open Graph + Twitter Card + canonical URL.
- sitemap.xml و robots.txt تولید می‌شوند.

### 33.2 SEO
- Title tag 50-60 کاراکتر، meta description 150-160 کاراکتر.
- H1 منحصر به فرد، H2/H3 سلسله‌مراتبی.
- internal links به /pricing, /features, مقالات مرتبط.
- hreflang برای fa/en.
- OG image پویا.

### 33.3 آنالیتیکس و گزارش رشد (Analytics)
- ثبت page views, unique IPs, sources (direct/search/social/referral/ai).
- ثبت crawler hits (Googlebot, Bingbot, GPTBot, OAI-SearchBot).
- SXO events: scroll_50, scroll_90, CTA clicks.
- Web Vitals: LCP, CLS, INP.
- پنل ادمین: داشبورد رشد با نمودارها (Tremor).
- گزارش هفتگی/روزانه قابل کپی برای AI (مثل فرمت GeoScan).
- شناسایی 404 ها و پیشنهاد محتوا.

### 33.4 قابلیت‌های پیشرفته ادمین (Advanced Admin)
- مدیریت کاربران (مسدود/فعال، تغییر پلن، refund دستی).
- مدیریت پلن‌ها (ایجاد/ویرایش/غیرفعال).
- مدیریت کارت‌های بانکی (چرخش، limit، reset).
- بررسی پرداخت‌ها (تأیید/رد با دلیل).
- فروشگاه اکانت (افزودن/ویرایش/فروش).
- داشبورد آنالیتیکس و رشد.
- مدیریت مقالات بلاگ (CRUD + preview + publish).
- Feature flags (فعال/غیرفعال قابلیت‌ها بدون deploy).
- Audit log (همهٔ اقدامات ادمین).
- تنظیمات سیستم (AI provider, cron, limits).
- اعلان‌ها (Telegram bot به ادمین).

### 33.5 پیشنهادات اضافی (پذیرفته‌شده)
1. **Blog module** با MDX + DB.
2. **Growth report generator** (فرمت قابل کپی برای AI).
3. **SEO automation** (sitemap, robots, JSON-LD).
4. **Admin analytics dashboard** (Tremor charts).
5. **Content calendar** (2 مقاله/هفته + 1 pillar/ماه).
6. **Refresh candidates** (به‌روزرسانی مقالات قدیمی بر اساس گزارش).
7. **Help center / docs** (راهنمای کاربر).
8. **Status page** (uptime).
9. **API keys** برای توسعه‌دهندگان (future).
10. **Webhook outbound** برای ادغام با سایر سرویس‌ها.---

### 33.6 پیشنهادات تأییدشده (Approved Additions)
1. `llms.txt` برای crawler های AI.
2. RSS feed برای بلاگ.
3. OG image پویا.
4. Error boundaries در layout ها.
5. Env validation با Zod در startup.
6. Soft delete (deletedAt) برای User/Account.
7. Audit log برای اقدامات ادمین.
8. Feature flags در DB.
9. Onboarding wizard برای اتصال اولین اکانت.
10. Usage dashboard (پیام‌ها، AI token، سقف ماهانه).
11. CSP/HSTS/X-Frame-Options headers.
12. Help center / docs + Status page.
13. Newsletter/email capture.
14. Cookie consent (GDPR).

### 33.7 موبایل و PWA (Mobile & PWA)
- **Mobile-first:** همهٔ صفحات responsive (Tailwind breakpoints).
- **داشبورد:** sidebar در موبایل به bottom nav تبدیل می‌شود.
- **PWA:** manifest.json + service worker + icons (192/512) + offline fallback.
- **APK (future):** امکان افزودن wrapper برای اندروید (Capacitor/TWA) بعداً.
- **Touch targets:** حداقل 44px.
- **Performance:** LCP < 2.5s، CLS < 0.1، INP < 200ms روی موبایل.
- **Install prompt:** A2HS (Add to Home Screen) پس از 2 بازدید.---

### 33.8 پیشنهادات بهبود تأییدشده (Approved Improvements)
1. **A2HS install prompt** (PWA) — Phase 9.
2. **Service worker** برای offline fallback — Phase 9.
3. **Lazy loading** تصاویر بلاگ — Phase 9.
4. **Skeleton loading states** — اضافه شد (app/loading.tsx).
5. **prefers-reduced-motion** برای انیمیشن‌ها — Phase 9.
6. **Dark mode** (اختیاری) — Phase 9 (کاربران موبایل تاریکی را ترجیح می‌دهند).
7. **Nonce-based CSP** در production — Phase 10.
8. **Image optimization** با next/image — Phase 9.
9. **Web Vitals reporting** به آنالیتیکس — Phase 10.