export default function PricingPage() {
  const plans = [
    { name: "Basic", price: "199,000", accounts: 1, messages: 500, ai: false },
    { name: "Pro", price: "499,000", accounts: 3, messages: 2000, ai: true },
    { name: "Business", price: "999,000", accounts: 10, messages: 10000, ai: true },
  ];
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold text-primary text-center">پلن‌ها</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {plans.map((p) => (
          <div key={p.name} className="rounded-xl border p-6 text-center">
            <h2 className="text-xl font-bold text-primary">{p.name}</h2>
            <p className="mt-2 text-3xl font-bold">{p.price} <span className="text-sm">تومان/ماه</span></p>
            <ul className="mt-4 space-y-2 text-sm text-foreground/70">
              <li>{p.accounts} اکانت</li>
              <li>{p.messages} پیام/ماه</li>
              <li>{p.ai ? "پاسخ AI ✅" : "بدون AI"}</li>
            </ul>
            <a href="/register" className="mt-6 inline-block rounded-lg bg-primary px-6 py-2 text-white">شروع کنید</a>
          </div>
        ))}
      </div>
    </main>
  );
}