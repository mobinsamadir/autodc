import { NextResponse } from "next/server";

const baseUrl = "https://autodc.ir";

export async function GET() {
  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>AutoDC Blog</title>
    <link>${baseUrl}/blog</link>
    <description>AutoDC blog articles</description>
    <language>fa</language>
    <item>
      <title>AutoDC چیست؟</title>
      <link>${baseUrl}/blog/what-is-autodc</link>
      <pubDate>${new Date().toUTCString()}</pubDate>
      <description>راهنمای کامل اتوماسیون پاسخ‌های شبکه‌های اجتماعی</description>
    </item>
  </channel>
</rss>`;
  return new NextResponse(rss, {
    headers: { "Content-Type": "application/xml" },
  });
}