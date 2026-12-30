export default function AdminDashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">داشبورد ادمین</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border p-4"><p className="text-sm text-foreground/60">کاربران</p><p className="text-2xl font-bold">0</p></div>
        <div className="rounded-xl border p-4"><p className="text-sm text-foreground/60">اشتراک‌های فعال</p><p className="text-2xl font-bold">0</p></div>
        <div className="rounded-xl border p-4"><p className="text-sm text-foreground/60">پرداخت‌های در انتظار</p><p className="text-2xl font-bold">0</p></div>
        <div className="rounded-xl border p-4"><p className="text-sm text-foreground/60">درآمد ماهانه</p><p className="text-2xl font-bold">0</p></div>
      </div>
    </div>
  );
}