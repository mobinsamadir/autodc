export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-l p-4">
        <h2 className="mb-4 text-xl font-bold text-primary">AutoDC</h2>
        <nav className="flex flex-col gap-2 text-sm">
          <a href="/dashboard" className="rounded px-3 py-2 hover:bg-primary/10">داشبورد</a>
          <a href="/accounts" className="rounded px-3 py-2 hover:bg-primary/10">اکانت‌ها</a>
          <a href="/inbox" className="rounded px-3 py-2 hover:bg-primary/10">صندوق</a>
          <a href="/responses" className="rounded px-3 py-2 hover:bg-primary/10">پاسخ‌ها</a>
          <a href="/settings" className="rounded px-3 py-2 hover:bg-primary/10">تنظیمات</a>
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}