import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-6xl font-bold text-primary">404</h1>
      <p className="text-foreground/60">صفحه مورد نظر یافت نشد.</p>
      <Link href="/" className="rounded-lg bg-primary px-6 py-3 text-white">
        بازگشت به خانه
      </Link>
    </div>
  );
}