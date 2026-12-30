export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="w-full border-b p-4 md:w-64 md:border-b-0 md:border-l">
        <h2 className="mb-4 text-xl font-bold text-primary">پنل ادمین</h2>
        <nav className="flex flex-wrap gap-2 text-sm md:flex-col">
          <a href="/admin" className="rounded px-3 py-2 hover:bg-primary/10">داشبورد</a>
          <a href="/admin/users" className="rounded px-3 py-2 hover:bg-primary/10">کاربران</a>
          <a href="/admin/plans" className="rounded px-3 py-2 hover:bg-primary/10">پلن‌ها</a>
          <a href="/admin/cards" className="rounded px-3 py-2 hover:bg-primary/10">کارت‌ها</a>
          <a href="/admin/store" className="rounded px-3 py-2 hover:bg-primary/10">فروشگاه</a>
          <a href="/admin/settings" className="rounded px-3 py-2 hover:bg-primary/10">تنظیمات</a>
          <a href="/admin/blog" className="rounded px-3 py-2 hover:bg-primary/10">بلاگ</a>
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-6">{children}</main>
    </div>
  );
}