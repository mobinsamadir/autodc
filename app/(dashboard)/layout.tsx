export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 border-l p-4 md:block">
        <h2 className="mb-4 text-xl font-bold text-primary">AutoDC</h2>
        <nav className="flex flex-col gap-2 text-sm">
          <a href="/dashboard" className="rounded px-3 py-2 hover:bg-primary/10">داشبورد</a>
          <a href="/accounts" className="rounded px-3 py-2 hover:bg-primary/10">اکانت‌ها</a>
          <a href="/inbox" className="rounded px-3 py-2 hover:bg-primary/10">صندوق</a>
          <a href="/responses" className="rounded px-3 py-2 hover:bg-primary/10">پاسخ‌ها</a>
          <a href="/settings" className="rounded px-3 py-2 hover:bg-primary/10">تنظیمات</a>
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-6">{children}</main>
      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 flex justify-around border-t bg-white p-2 md:hidden">
        <a href="/dashboard" className="flex flex-col items-center text-xs">🏠<span>داشبورد</span></a>
        <a href="/accounts" className="flex flex-col items-center text-xs">👤<span>اکانت</span></a>
        <a href="/inbox" className="flex flex-col items-center text-xs">📥<span>صندوق</span></a>
        <a href="/responses" className="flex flex-col items-center text-xs">💬<span>پاسخ</span></a>
        <a href="/settings" className="flex flex-col items-center text-xs">⚙️<span>تنظیمات</span></a>
      </nav>
    </div>
  );
}