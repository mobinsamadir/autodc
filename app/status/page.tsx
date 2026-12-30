export default function StatusPage() {
  return (
    <main className="mx-auto max-w-2xl p-6 text-center">
      <h1 className="text-3xl font-bold text-primary">وضعیت سرویس</h1>
      <div className="mt-6 rounded-xl border p-6">
        <p className="text-green-600 font-bold">✅ همهٔ سرویس‌ها فعال</p>
        <p className="mt-2 text-sm text-foreground/60">آخرین بررسی: {new Date().toLocaleString("fa-IR")}</p>
      </div>
    </main>
  );
}