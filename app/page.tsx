import { brand } from "@/lib/brand";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-4xl font-bold text-primary">{brand.name}</h1>
      <p className="text-lg text-foreground/80">{brand.tagline.fa}</p>
      <p className="text-sm text-foreground/60">{brand.tagline.en}</p>
      <div className="mt-6 flex gap-4">
        <a
          href="/login"
          className="rounded-lg bg-primary px-6 py-3 text-white transition hover:opacity-90"
        >
          ورود
        </a>
        <a
          href="/register"
          className="rounded-lg border border-primary px-6 py-3 text-primary transition hover:bg-primary/10"
        >
          ثبت‌نام
        </a>
      </div>
    </main>
  );
}