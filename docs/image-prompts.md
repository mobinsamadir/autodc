# Image Prompts — AutoDC

Use these prompts to generate the final images. During development, use temporary placeholders (e.g. `https://placehold.co/...` or picsum) and replace later.

**Style baseline for all images:** modern SaaS, clean, minimal, soft gradients, indigo/violet palette, light background, professional, no text except where noted. Format: PNG or WebP. Keep file names exactly as listed so code references stay valid.

## Brand

### logo-main
- **File:** `public/images/logo.png` (512x512, transparent)
- **Prompt:** "A modern minimalist SaaS logo for 'AutoDC', an automation tool for social media replies. Abstract mark combining a speech bubble and a small gear/circuit node, indigo to violet gradient, flat vector style, clean lines, white background, no text, scalable icon."

### logo-wordmark
- **File:** `public/images/logo-wordmark.png` (1200x400, transparent)
- **Prompt:** "Wordmark logo 'AutoDC' in a modern sans-serif typeface, indigo gradient, clean and professional, transparent background, suitable for navbar."

### favicon
- **File:** `public/app/favicon.ico` / `public/images/favicon.png` (64x64)
- **Prompt:** "Simple favicon: speech bubble with a small lightning bolt, indigo on white, flat, readable at 16px."

### og-image
- **File:** `public/images/og.png` (1200x630)
- **Prompt:** "Social share card for AutoDC: gradient background indigo to violet, headline 'Automate your social replies with AI', small dashboard mockup on the right, clean modern SaaS aesthetic, readable text."

## Landing Page

### hero-illustration
- **File:** `public/images/hero.png` (1200x900)
- **Prompt:** "Hero illustration for a SaaS landing page: a laptop showing a chat inbox with automated reply bubbles, floating social media icons (Instagram, YouTube, Telegram), soft indigo/violet gradient background, modern flat illustration, light and airy."

### feature-automation
- **File:** `public/images/feature-automation.png` (800x600)
- **Prompt:** "Illustration of an AI robot replying to messages automatically, chat bubbles, gears, indigo palette, flat modern style."

### feature-multiaccount
- **File:** `public/images/feature-multiaccount.png` (800x600)
- **Prompt:** "Illustration of multiple social accounts connected to one dashboard, account cards with platform logos, indigo/violet, flat modern."

### feature-analytics
- **File:** `public/images/feature-analytics.png` (800x600)
- **Prompt:** "Illustration of analytics dashboard with charts and KPI cards, indigo/violet, flat modern SaaS."

### pricing-badge
- **File:** `public/images/pricing-badge.png` (200x200, transparent)
- **Prompt:** "Small 'Popular' badge sticker, violet gradient, rounded, subtle shadow, transparent background."

## Auth Pages

### auth-side
- **File:** `public/images/auth-side.png` (900x1200)
- **Prompt:** "Side illustration for login/register page: abstract flowing chat bubbles and social icons on indigo/violet gradient, modern, calm, professional."

## Dashboard / Empty States

### empty-inbox
- **File:** `public/images/empty-inbox.png` (400x300, transparent)
- **Prompt:** "Empty state illustration: an empty inbox tray with a small magnifying glass, soft gray/indigo, friendly, minimal."

### empty-accounts
- **File:** `public/images/empty-accounts.png` (400x300, transparent)
- **Prompt:** "Empty state illustration: a plug/socket not connected, soft indigo, friendly, minimal."

### empty-payments
- **File:** `public/images/empty-payments.png` (400x300, transparent)
- **Prompt:** "Empty state illustration: an empty wallet with a small coin, soft indigo, friendly, minimal."

### empty-store
- **File:** `public/images/empty-store.png` (400x300, transparent)
- **Prompt:** "Empty state illustration: an empty shopping bag with a small tag, soft indigo, friendly, minimal."

### empty-notifications
- **File:** `public/images/empty-notifications.png` (400x300, transparent)
- **Prompt:** "Empty state illustration: a quiet bell with a small checkmark, soft indigo, friendly, minimal."

## Errors

### error-404
- **File:** `public/images/error-404.png` (600x400, transparent)
- **Prompt:** "404 illustration: a lost robot looking at a broken map, indigo/violet, friendly, minimal."

### error-500
- **File:** `public/images/error-500.png` (600x400, transparent)
- **Prompt:** "500 illustration: a small wrench and a warning sign, indigo/violet, friendly, minimal."

## Onboarding

### onboarding-welcome
- **File:** `public/images/onboarding-welcome.png` (800x600)
- **Prompt:** "Onboarding welcome illustration: a friendly rocket launching with chat bubbles, indigo/violet gradient, modern, encouraging."

## Temporary Placeholders

During development, reference images like:

```
<img src="https://placehold.co/800x600/4F46E5/FFFFFF?text=AutoDC" alt="placeholder" />
```

Or use `next/image` with a local placeholder file `public/images/placeholder.png`. Replace with final generated images before release. Keep file names stable.