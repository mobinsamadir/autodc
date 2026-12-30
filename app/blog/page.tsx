import Link from "next/link";
import { brand } from "@/lib/brand";

const posts = [
  {
    slug: "what-is-autodc",
    title: "AutoDC چیست؟ راهنمای کامل اتوماسیون پاسخ‌های شبکه‌های اجتماعی",
    excerpt: "با AutoDC پاسخ به DM و کامنت‌های اینستاگرام، یوتیوب و تلگرام را خودکار کنید.",
    date: "2026-12-30",
    readingTime: 8,
  },
];

export const metadata = {
  title: `بلاگ | ${brand.name}`,
  description: "مقالات و راهنماهای AutoDC برای اتوماسیون پاسخ‌های شبکه‌های اجتماعی.",
};

export default function BlogPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="mb-8 text-3xl font-bold text-primary">بلاگ AutoDC</h1>
      <div className="flex flex-col gap-6">
        {posts.map((p) => (
          <article key={p.slug} className="rounded-xl border p-6 transition hover:shadow-md">
            <Link href={`/blog/${p.slug}`}>
              <h2 className="text-xl font-bold text-primary">{p.title}</h2>
            </Link>
            <p className="mt-2 text-foreground/70">{p.excerpt}</p>
            <div className="mt-3 flex gap-4 text-sm text-foreground/50">
              <span>{p.date}</span>
              <span>{p.readingTime} دقیقه مطالعه</span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}