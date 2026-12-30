import { notFound } from "next/navigation";
import Link from "next/link";

const posts: Record<string, { title: string; content: string; date: string; readingTime: number }> = {
  "what-is-autodc": {
    title: "AutoDC چیست؟ راهنمای کامل اتوماسیون پاسخ‌های شبکه‌های اجتماعی",
    date: "2026-12-30",
    readingTime: 8,
    content: `AutoDC یک پلتفرم SaaS است که به شما امکان می‌دهد پاسخ به پیام‌های مستقیم (DM) و کامنت‌های شبکه‌های اجتماعی را خودکار کنید.

## چرا AutoDC؟

پاسخ‌دهی دستی به صدها پیام در روز زمان‌بر و خسته‌کننده است. AutoDC با استفاده از هوش مصنوعی، پاسخ‌های پیش‌فرض و پاسخ‌های چرخشی، این کار را برای شما انجام می‌دهد.

## پلتفرم‌های پشتیبانی‌شده

- اینستاگرام (DM + کامنت)
- یوتیوب (کامنت)
- تلگرام (DM + کامنت)
- و بیشتر...

## قیمت‌گذاری

پلن‌های ماهانه، ۳ ماهه، ۶ ماهه و سالانه با تخفیف progressive.

## شروع کنید

همین امروز ثبت‌نام کنید و ۷ روز آزمایشی رایگان دریافت کنید.
`,
  },
};

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts[slug];
  if (!post) notFound();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/blog" className="text-sm text-primary hover:underline">← بازگشت به بلاگ</Link>
      <h1 className="mt-4 text-3xl font-bold text-primary">{post.title}</h1>
      <div className="mt-2 flex gap-4 text-sm text-foreground/50">
        <span>{post.date}</span>
        <span>{post.readingTime} دقیقه مطالعه</span>
      </div>
      <article className="prose prose-lg mt-8 max-w-none whitespace-pre-wrap">
        {post.content}
      </article>
    </main>
  );
}