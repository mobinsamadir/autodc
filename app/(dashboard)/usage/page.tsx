export default function UsagePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">مصرف و آمار</h1>
      <p className="mt-2 text-foreground/60">پیام‌ها، AI token، سقف ماهانه</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border p-4"><p className="text-sm text-foreground/60">پیام‌های این ماه</p><p className="text-2xl font-bold">0</p></div>
        <div className="rounded-xl border p-4"><p className="text-sm text-foreground/60">AI token مصرف‌شده</p><p className="text-2xl font-bold">0</p></div>
        <div className="rounded-xl border p-4"><p className="text-sm text-foreground/60">سقف ماهانه</p><p className="text-2xl font-bold">500</p></div>
      </div>
    </div>
  );
}