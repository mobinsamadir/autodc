export default function FaqPage() {
  const faqs = [
    { q: "AutoDC چیست؟", a: "پلتفرم اتوماسیون پاسخ‌های DM و کامنت در شبکه‌های اجتماعی." },
    { q: "کدام پلتفرم‌ها پشتیبانی می‌شوند؟", a: "اینستاگرام، یوتیوب، تلگرام." },
    { q: "آیا آزمایشی رایگان دارد؟", a: "بله، 7 روز." },
  ];
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold text-primary">سوالات متداول</h1>
      <div className="mt-6 space-y-4">
        {faqs.map((f, i) => (
          <div key={i} className="rounded-xl border p-4">
            <h2 className="font-bold">{f.q}</h2>
            <p className="mt-2 text-sm text-foreground/70">{f.a}</p>
          </div>
        ))}
      </div>
    </main>
  );
}